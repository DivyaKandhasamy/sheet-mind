import axios from "axios";
import type { UploadResponse, ChatResponse, ExecuteResponse, ExecutionPlan } from "./types";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
  timeout: 60000,
});

export async function uploadFile(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post<UploadResponse>("/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function sendChat(
  fileId: string,
  message: string,
  history: { role: "user" | "assistant"; content: string }[]
): Promise<ChatResponse> {
  const { data } = await api.post<ChatResponse>("/chat", {
    file_id: fileId,
    message,
    history,
  });
  return data;
}

export async function executePlan(
  fileId: string,
  plan: ExecutionPlan
): Promise<ExecuteResponse> {
  const { data } = await api.post<ExecuteResponse>("/execute", {
    file_id: fileId,
    plan,
  });
  return data;
}

export function getDownloadUrl(fileId: string, token: string): string {
  const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  return `${base}/download/${fileId}?token=${token}`;
}
