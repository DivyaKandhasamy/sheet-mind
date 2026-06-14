import os
from dotenv import load_dotenv

# Load environment variables from .env file FIRST, before any other imports
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '.env'))

import io
import json
import re
from typing import Any

import pandas as pd
from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from models import (
    UploadResponse, ChatRequest, ChatResponse,
    ExecuteRequest, ExecuteResponse,
)
import storage
import executor
from gemini_parser import parse_intent

app = FastAPI(title="SheetMind API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB
PREVIEW_ROWS = 50


def df_to_preview(df: pd.DataFrame, n: int = PREVIEW_ROWS) -> list[dict[str, Any]]:
    """Convert DataFrame slice to JSON-safe list of dicts."""
    preview_df = df.head(n).copy()
    # Convert non-serializable types
    for col in preview_df.columns:
        if preview_df[col].dtype == "object":
            preview_df[col] = preview_df[col].astype(str).replace("nan", None)
        elif str(preview_df[col].dtype).startswith("datetime"):
            preview_df[col] = preview_df[col].astype(str)
    return json.loads(preview_df.to_json(orient="records", date_format="iso"))


def get_dtypes(df: pd.DataFrame) -> dict[str, str]:
    return {col: str(dtype) for col, dtype in df.dtypes.items()}


@app.get("/health")
def health():
    return {"status": "ok", "service": "SheetMind API"}


@app.post("/upload", response_model=UploadResponse)
async def upload_file(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(400, "No filename provided")

    ext = file.filename.rsplit(".", 1)[-1].lower()
    if ext not in ("csv", "xlsx", "xls"):
        raise HTTPException(400, f"Unsupported file type: .{ext}. Use CSV, XLSX, or XLS.")

    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(413, "File exceeds 50MB limit")

    try:
        if ext == "csv":
            df = pd.read_csv(io.BytesIO(contents))
        else:
            df = pd.read_excel(io.BytesIO(contents))
    except Exception as e:
        raise HTTPException(422, f"Could not parse file: {e}")

    if df.empty:
        raise HTTPException(422, "File has no data rows")

    # Sanitise column names
    df.columns = [str(c).strip() for c in df.columns]

    file_id = storage.save_upload(df, file.filename)

    return UploadResponse(
        file_id=file_id,
        filename=file.filename,
        rows=len(df),
        columns=df.columns.tolist(),
        preview=df_to_preview(df, 20),
        dtypes=get_dtypes(df),
    )


@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    df = storage.get_df(req.file_id)
    if df is None:
        raise HTTPException(404, "File not found. Please re-upload.")

    schema_info = {
        "columns": df.columns.tolist(),
        "dtypes": get_dtypes(df),
        "rows": len(df),
    }

    history = [{"role": m.role, "content": m.content} for m in req.history]

    try:
        result = parse_intent(req.message, schema_info, history)
    except RuntimeError as e:
        raise HTTPException(503, str(e))
    except Exception as e:
        raise HTTPException(500, f"AI parsing error: {e}")

    return result


@app.post("/execute", response_model=ExecuteResponse)
async def execute(req: ExecuteRequest):
    df = storage.get_df(req.file_id)
    if df is None:
        raise HTTPException(404, "File not found. Please re-upload.")

    original_rows = len(df)

    try:
        result_df = executor.execute_plan(df, req.plan)
    except ValueError as e:
        raise HTTPException(422, str(e))
    except Exception as e:
        raise HTTPException(500, f"Execution error: {e}")

    token = storage.save_result(req.file_id, result_df)

    row_delta = len(result_df) - original_rows
    delta_str = f" ({abs(row_delta)} rows {'added' if row_delta > 0 else 'removed'})" if row_delta != 0 else ""
    changes_summary = f"{req.plan.summary} — {len(result_df):,} rows, {len(result_df.columns)} columns{delta_str}."

    return ExecuteResponse(
        file_id=req.file_id,
        download_token=token,
        preview=df_to_preview(result_df, 20),
        rows=len(result_df),
        columns=result_df.columns.tolist(),
        changes_summary=changes_summary,
    )


@app.get("/download/{file_id}")
async def download(file_id: str, token: str = Query(...)):
    df = storage.get_result(file_id, token)
    if df is None:
        raise HTTPException(404, "Result not found or token invalid")

    filename = storage.get_filename(file_id) or "transformed"
    base = filename.rsplit(".", 1)[0]
    out_name = f"{base}_transformed.xlsx"

    buf = io.BytesIO()
    df.to_excel(buf, index=False, engine="openpyxl")
    buf.seek(0)

    return StreamingResponse(
        buf,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{out_name}"'},
    )
