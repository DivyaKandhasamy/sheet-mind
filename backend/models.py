from pydantic import BaseModel, Field
from typing import Any, Optional
import uuid


class UploadResponse(BaseModel):
    file_id: str
    filename: str
    rows: int
    columns: list[str]
    preview: list[dict[str, Any]]
    dtypes: dict[str, str]


class ChatMessage(BaseModel):
    role: str  # "user" | "assistant"
    content: str


class ChatRequest(BaseModel):
    file_id: str
    message: str
    history: list[ChatMessage] = []


class TransformStep(BaseModel):
    step_id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    operation: str
    description: str
    parameters: dict[str, Any] = {}


class ExecutionPlan(BaseModel):
    plan_id: str = Field(default_factory=lambda: str(uuid.uuid4())[:12])
    summary: str
    steps: list[TransformStep]
    estimated_rows_affected: Optional[int] = None
    warnings: list[str] = []


class ChatResponse(BaseModel):
    message: str
    plan: Optional[ExecutionPlan] = None
    clarification_needed: bool = False


class ExecuteRequest(BaseModel):
    file_id: str
    plan: ExecutionPlan


class ExecuteResponse(BaseModel):
    file_id: str
    download_token: str
    preview: list[dict[str, Any]]
    rows: int
    columns: list[str]
    changes_summary: str
