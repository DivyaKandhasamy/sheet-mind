"use client";
import { useState, useRef, useEffect } from "react";
import { sendChat, executePlan } from "@/lib/api";
import { UploadResponse, ExecuteResponse, ExecutionPlan, ChatResponse } from "@/lib/types";
import PlanCard from "./PlanCard";
import DataTable from "./DataTable";

interface Message {
  role: "user" | "assistant";
  content: string;
  plan?: ExecutionPlan;
}

interface Props {
  uploadData: UploadResponse;
  onResult: (data: ExecuteResponse) => void;
}

const SUGGESTIONS = [
  "Remove all rows where the value is empty",
  "Sort by the first column descending",
  "Rename all column headers to lowercase",
  "Add a new column with row numbers",
  "Remove duplicate rows",
  "Fill missing values with 0",
];

export default function ChatPanel({ uploadData, onResult }: Props) {
  const [messages, setMessages] = useState<Message[]>([{
    role: "assistant",
    content: `Your file **${uploadData.filename}** is ready — ${uploadData.rows.toLocaleString()} rows, ${uploadData.columns.length} columns. What would you like to do with this data?`,
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: Message = { role: "user", content: text };
    const history = messages.map(m => ({ role: m.role, content: m.content }));
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res: ChatResponse = await sendChat(uploadData.file_id, text, history);
      const assistantMsg: Message = {
        role: "assistant",
        content: res.message,
        plan: res.plan || undefined,
      };
      if (res.plan) setActivePlanId(res.plan.plan_id);
      setMessages(prev => [...prev, assistantMsg]);
    } catch {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "Something went wrong reaching the AI. Please try again.",
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (plan: ExecutionPlan) => {
    setExecuting(true);
    try {
      const result = await executePlan(uploadData.file_id, plan);
      onResult(result);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Execution failed.";
      setMessages(prev => [...prev, { role: "assistant", content: `⚠️ ${msg}` }]);
    } finally {
      setExecuting(false);
      setActivePlanId(null);
    }
  };

  const handleReject = (planId: string) => {
    setActivePlanId(null);
    setMessages(prev => [...prev, {
      role: "assistant",
      content: "No problem — the plan has been discarded. Describe what you'd like differently and I'll create a new one.",
    }]);
  };

  const renderMarkdown = (text: string) => {
    return text
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "1fr",
      gap: "clamp(12px, 3vw, 20px)", maxWidth: 1100, margin: "0 auto", padding: "0 clamp(12px, 5vw, 24px)",
      height: "calc(100vh - clamp(100px, 20vw, 130px))",
      minHeight: "400px",
    }}>
      {/* Chat column */}
      <div style={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
        {/* Messages */}
        <div style={{
          flex: 1, overflowY: "auto", padding: "clamp(2px, 1vw, 4px) 0 clamp(12px, 3vw, 20px)",
          display: "flex", flexDirection: "column", gap: "clamp(8px, 2vw, 16px)",
          WebkitOverflowScrolling: "touch",
        }}>
          {messages.map((msg, i) => (
            <div key={i} style={{
              display: "flex",
              flexDirection: msg.role === "user" ? "row-reverse" : "row",
              gap: "clamp(6px, 1.5vw, 10px)", alignItems: "flex-start",
              animation: "fadeIn 0.3s ease",
            }}>
              {/* Avatar */}
              <div style={{
                width: "clamp(24px, 6vw, 30px)", height: "clamp(24px, 6vw, 30px)", borderRadius: "50%", flexShrink: 0,
                background: msg.role === "user" ? "var(--accent)" : "var(--bg-subtle)",
                border: "1.5px solid var(--border)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "clamp(11px, 2vw, 13px)", flexShrink: 0,
              }}>
                {msg.role === "user" ? "U" : "✦"}
              </div>

              <div style={{ maxWidth: "clamp(85%, 95vw, 80%)", display: "flex", flexDirection: "column", gap: "clamp(4px, 1.5vw, 8px)", minWidth: 0 }}>
                <div style={{
                  padding: "clamp(8px, 2vw, 11px) clamp(10px, 2.5vw, 15px)", borderRadius: msg.role === "user" ? "14px 4px 14px 14px" : "4px 14px 14px 14px",
                  background: msg.role === "user" ? "var(--accent)" : "var(--panel)",
                  color: msg.role === "user" ? "white" : "var(--text-primary)",
                  border: msg.role === "assistant" ? "1px solid var(--border)" : "none",
                  boxShadow: "var(--shadow-sm)",
                  fontSize: "clamp(12px, 2.5vw, 13px)", lineHeight: 1.55,
                  wordBreak: "break-word",
                }}>
                  <span dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }} />
                </div>
                {msg.plan && (
                  <PlanCard
                    plan={msg.plan}
                    onApprove={() => handleApprove(msg.plan!)}
                    onReject={() => handleReject(msg.plan!.plan_id)}
                    loading={executing && activePlanId === msg.plan.plan_id}
                  />
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: "flex", gap: "clamp(4px, 1.5vw, 10px)", alignItems: "flex-start", animation: "fadeIn 0.2s ease" }}>
              <div style={{
                width: "clamp(24px, 6vw, 30px)", height: "clamp(24px, 6vw, 30px)", borderRadius: "50%", flexShrink: 0,
                background: "var(--bg-subtle)", border: "1.5px solid var(--border)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: "clamp(11px, 2vw, 14px)",
              }}>✦</div>
              <div style={{
                padding: "clamp(8px, 2vw, 11px) clamp(10px, 2.5vw, 16px)", borderRadius: "4px 14px 14px 14px",
                background: "var(--panel)", border: "1px solid var(--border)",
                display: "flex", alignItems: "center", gap: "clamp(3px, 1vw, 5px)",
              }}>
                {[0, 1, 2].map(d => (
                  <div key={d} style={{
                    width: "clamp(4px, 1vw, 6px)", height: "clamp(4px, 1vw, 6px)", borderRadius: "50%",
                    background: "var(--accent-light)",
                    animation: "pulse-subtle 1.2s ease infinite",
                    animationDelay: `${d * 0.2}s`,
                  }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{
          background: "var(--panel)", borderRadius: 12,
          border: "1px solid var(--border)", boxShadow: "var(--shadow-md)",
          overflow: "hidden",
        }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder="Describe what to do with the data…"
            rows={2}
            style={{
              width: "100%", padding: "clamp(10px, 2vw, 14px) clamp(12px, 2.5vw, 16px)", fontSize: "clamp(13px, 2.5vw, 14px)",
              border: "none", outline: "none", background: "transparent",
              color: "var(--text-primary)", resize: "none",
              fontFamily: "inherit", lineHeight: 1.5,
            }}
          />
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            padding: "clamp(6px, 1.5vw, 8px) clamp(8px, 2vw, 12px) clamp(6px, 1.5vw, 10px)", borderTop: "1px solid var(--border)",
            flexWrap: "wrap", gap: "clamp(4px, 1vw, 8px)",
          }}>
            <span style={{ fontSize: "clamp(9px, 2vw, 11px)", color: "var(--text-muted)", order: 1 }}>Enter to send · Shift+Enter for new line</span>
            <button onClick={handleSend} disabled={!input.trim() || loading} style={{
              padding: "clamp(6px, 1.5vw, 8px) clamp(14px, 3vw, 20px)", borderRadius: 7, fontSize: "clamp(12px, 2.5vw, 13px)", fontWeight: 600,
              background: !input.trim() || loading ? "var(--bg-subtle)" : "var(--accent)",
              color: !input.trim() || loading ? "var(--text-muted)" : "white",
              border: "none", cursor: !input.trim() || loading ? "not-allowed" : "pointer",
              transition: "all 0.15s", display: "flex", alignItems: "center", gap: 6, order: 2, whiteSpace: "nowrap",
            }}>
              Send
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path d="M1 6.5h11M7.5 2.5l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Right sidebar - hidden on mobile, shown on larger screens */}
      <div className="chat-sidebar" style={{ flexDirection: "column", gap: "clamp(8px, 2vw, 16px)", overflowY: "auto" }}>
        {/* Quick actions */}
        <div style={{ background: "var(--panel)", borderRadius: 12, border: "1px solid var(--border)", overflow: "hidden" }}>
          <div style={{ padding: "clamp(10px, 2vw, 12px) clamp(12px, 2vw, 16px)", borderBottom: "1px solid var(--border)", background: "var(--bg-subtle)" }}>
            <h3 style={{ fontSize: "clamp(10px, 2vw, 12px)", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Quick Actions
            </h3>
          </div>
          <div style={{ padding: "clamp(4px, 1vw, 8px)" }}>
            {SUGGESTIONS.map((s, i) => (
              <button key={i} onClick={() => { setInput(s); inputRef.current?.focus(); }} style={{
                width: "100%", textAlign: "left", padding: "clamp(6px, 1.5vw, 8px) clamp(8px, 1.5vw, 10px)",
                borderRadius: 6, fontSize: "clamp(11px, 2vw, 12px)", color: "var(--text-secondary)",
                border: "none", background: "transparent", cursor: "pointer",
                lineHeight: 1.4, transition: "background 0.1s",
              }}
                onMouseEnter={e => (e.currentTarget.style.background = "var(--bg-subtle)")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Column reference */}
        <div style={{ background: "var(--panel)", borderRadius: 12, border: "1px solid var(--border)", overflow: "hidden" }}>
          <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", background: "var(--bg-subtle)" }}>
            <h3 style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Columns ({uploadData.columns.length})
            </h3>
          </div>
          <div style={{ padding: "8px", maxHeight: 200, overflowY: "auto" }}>
            {uploadData.columns.map(col => (
              <div key={col} style={{ padding: "5px 10px", fontSize: 12, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent-light)", flexShrink: 0 }} />
                {col}
              </div>
            ))}
          </div>
        </div>

        {/* Data mini preview */}
        <div style={{ background: "var(--panel)", borderRadius: 12, border: "1px solid var(--border)", overflow: "hidden" }}>
          <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", background: "var(--bg-subtle)" }}>
            <h3 style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Sample Data
            </h3>
          </div>
          <div style={{ padding: 12, overflowX: "auto" }}>
            <DataTable
              data={uploadData.preview.slice(0, 3)}
              columns={uploadData.columns.slice(0, 3)}
              compact
            />
          </div>
        </div>
      </div>
    </div>
  );
}
