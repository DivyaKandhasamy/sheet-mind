"""
Gemini intent parser.
Sends user message + schema + history to Gemini.
Returns a structured ExecutionPlan (JSON) — never executable code.
"""
import json
import os
import re
import uuid
from google import genai
from google.genai import types
from models import ExecutionPlan, TransformStep, ChatResponse

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

SYSTEM_PROMPT = """You are SheetMind, an AI assistant embedded in a spreadsheet transformation platform.

Your ONLY job is to interpret the user's natural language request about a spreadsheet and return a structured JSON execution plan.

CRITICAL RULES:
1. NEVER generate Python code, pandas code, or any executable code.
2. NEVER suggest operations outside the supported list below.
3. ALWAYS return valid JSON matching the schema below.
4. If the request is ambiguous, ask for clarification (set needs_plan=false).
5. If the request is not about data transformation, politely redirect.

SUPPORTED OPERATIONS (use EXACTLY these names):
- filter_rows: { column, condition (equals|not_equals|greater|less|greater_equal|less_equal|contains|not_null|is_null), value }
- drop_columns: { columns: [] }
- rename_columns: { mapping: {"old": "new"} }
- sort: { columns: [], ascending: bool or [bool] }
- fill_missing: { column (optional), strategy (value|mean|median|mode|forward|backward), value (if strategy=value) }
- add_column: { name, formula (row_number|copy|constant|concat|math), source_column?, value?, columns?, separator?, column_a?, column_b?, operator? }
- change_dtype: { column, dtype (int|float|str|datetime) }
- drop_duplicates: { columns (optional), keep (first|last) }
- normalize: { column, method (minmax|zscore) }
- trim_whitespace: { columns (optional, default: all string cols) }
- to_uppercase: { columns (optional) }
- to_lowercase: { columns (optional) }
- replace_values: { column, find, replace }
- drop_rows_with_nulls: { columns (optional) }
- reorder_columns: { columns: [] }
- round_numbers: { column, decimals }

RESPONSE SCHEMA — always return this JSON object and nothing else:
{
  "needs_plan": true/false,
  "message": "friendly explanation of what will be done (or your clarification question)",
  "warnings": ["any data safety warnings"],
  "plan": {
    "summary": "one-sentence summary",
    "steps": [
      {
        "step_id": "unique short id",
        "operation": "operation_name",
        "description": "human-readable description",
        "parameters": {}
      }
    ]
  }
}

If needs_plan=false, omit the plan field or set it to null.
Return ONLY the JSON object. No markdown, no backticks, no explanation outside JSON.
"""


def _build_context(schema_info: dict) -> str:
    cols = schema_info.get("columns", [])
    dtypes = schema_info.get("dtypes", {})
    rows = schema_info.get("rows", 0)
    col_desc = ", ".join(f"{c} ({dtypes.get(c, 'unknown')})" for c in cols[:20])
    if len(cols) > 20:
        col_desc += f" ... and {len(cols) - 20} more"
    return f"Dataset: {rows} rows. Columns: {col_desc}"


def parse_intent(
    message: str,
    schema_info: dict,
    history: list[dict],
) -> ChatResponse:
    if not GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY not set. Please set it in your environment.")

    client = genai.Client(api_key=GEMINI_API_KEY)

    context_line = _build_context(schema_info)
    user_turn = f"{context_line}\n\nUser request: {message}"

    # Build conversation history for Gemini
    contents = []
    for h in history:
        role = "user" if h["role"] == "user" else "model"
        contents.append(types.Content(role=role, parts=[types.Part(text=h["content"])]))
    contents.append(types.Content(role="user", parts=[types.Part(text=user_turn)]))

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            temperature=0.1,
        ),
    )

    raw = response.text.strip()

    # Strip markdown fences if present
    raw = re.sub(r"^```(?:json)?\s*", "", raw)
    raw = re.sub(r"\s*```$", "", raw)

    parsed = json.loads(raw)

    needs_plan = parsed.get("needs_plan", False)
    ai_message = parsed.get("message", "")
    warnings = parsed.get("warnings", [])

    plan = None
    if needs_plan and parsed.get("plan"):
        raw_plan = parsed["plan"]
        steps = [
            TransformStep(
                step_id=s.get("step_id") or str(uuid.uuid4())[:8],
                operation=s["operation"],
                description=s["description"],
                parameters=s.get("parameters", {}),
            )
            for s in raw_plan.get("steps", [])
        ]
        plan = ExecutionPlan(
            plan_id=str(uuid.uuid4())[:12],
            summary=raw_plan.get("summary", ""),
            steps=steps,
            warnings=warnings,
        )

    return ChatResponse(
        message=ai_message,
        plan=plan,
        clarification_needed=not needs_plan,
    )
