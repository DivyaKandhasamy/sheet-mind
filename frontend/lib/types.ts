export interface UploadResponse {
  file_id: string;
  filename: string;
  rows: number;
  columns: string[];
  preview: Record<string, unknown>[];
  dtypes: Record<string, string>;
}

export interface TransformStep {
  step_id: string;
  operation: string;
  description: string;
  parameters: Record<string, unknown>;
}

export interface ExecutionPlan {
  plan_id: string;
  summary: string;
  steps: TransformStep[];
  estimated_rows_affected: number | null;
  warnings: string[];
}

export interface ChatResponse {
  message: string;
  plan: ExecutionPlan | null;
  clarification_needed: boolean;
}

export interface ExecuteResponse {
  file_id: string;
  download_token: string;
  preview: Record<string, unknown>[];
  rows: number;
  columns: string[];
  changes_summary: string;
}

export type AppStage = "upload" | "preview" | "chat" | "result";

export interface AppState {
  stage: AppStage;
  uploadData: UploadResponse | null;
  executeData: ExecuteResponse | null;
  currentPlan: ExecutionPlan | null;
}
