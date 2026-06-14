"""In-memory file + token store. Replace with Redis/S3 for production."""
import io
import uuid
from typing import Optional
import pandas as pd

# file_id -> {"df": DataFrame, "filename": str}
_store: dict[str, dict] = {}

# download_token -> file_id (for transformed files)
_tokens: dict[str, str] = {}

# file_id -> DataFrame (transformed, ready for download)
_results: dict[str, pd.DataFrame] = {}


def save_upload(df: pd.DataFrame, filename: str) -> str:
    file_id = str(uuid.uuid4())
    _store[file_id] = {"df": df, "filename": filename}
    return file_id


def get_df(file_id: str) -> Optional[pd.DataFrame]:
    entry = _store.get(file_id)
    return entry["df"] if entry else None


def get_filename(file_id: str) -> Optional[str]:
    entry = _store.get(file_id)
    return entry["filename"] if entry else None


def save_result(file_id: str, df: pd.DataFrame) -> str:
    token = str(uuid.uuid4())
    _results[file_id] = df
    _tokens[token] = file_id
    return token


def get_result(file_id: str, token: str) -> Optional[pd.DataFrame]:
    stored_fid = _tokens.get(token)
    if stored_fid != file_id:
        return None
    return _results.get(file_id)
