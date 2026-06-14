"use client";
import { ExecutionPlan } from "@/lib/types";

interface Props {
  plan: ExecutionPlan;
  onApprove: () => void;
  onReject: () => void;
  loading?: boolean;
}

const opIcons: Record<string, string> = {
  filter_rows: "🔍", drop_columns: "🗑️", rename_columns: "✏️",
  sort: "↕️", fill_missing: "🔧", add_column: "➕",
  change_dtype: "🔄", drop_duplicates: "🧹", apply_formula: "🔢",
  normalize: "📊", default: "⚙️",
};

export default function PlanCard({ plan, onApprove, onReject, loading }: Props) {
  return (
    <div style={{
      background: "var(--panel)", borderRadius: 14, border: "1px solid var(--border)",
      boxShadow: "var(--shadow-md)", overflow: "hidden",
      animation: "fadeIn 0.3s ease",
    }}>
      {/* Header */}
      <div style={{
        padding: "clamp(12px, 2.5vw, 16px) clamp(14px, 3vw, 20px)", borderBottom: "1px solid var(--border)",
        background: "linear-gradient(135deg, rgba(183,121,69,0.06) 0%, rgba(183,121,69,0.02) 100%)",
        display: "flex", alignItems: "flex-start", gap: "clamp(8px, 2vw, 12px)",
      }}>
        <div style={{
          width: "clamp(30px, 7vw, 36px)", height: "clamp(30px, 7vw, 36px)", borderRadius: 8, flexShrink: 0,
          background: "rgba(183,121,69,0.12)", display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M3 5h12M3 9h8M3 13h10" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3, flexWrap: "wrap" }}>
            <span style={{ fontSize: "clamp(9px, 2vw, 11px)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--accent)" }}>
              Execution Plan
            </span>
            <span style={{
              fontSize: "clamp(8px, 1.5vw, 10px)", fontWeight: 600, padding: "clamp(1px, 0.5vw, 2px) clamp(4px, 1vw, 7px)", borderRadius: 10,
              background: "rgba(77,124,91,0.1)", color: "var(--success)",
              border: "1px solid rgba(77,124,91,0.2)", whiteSpace: "nowrap",
            }}>
              {plan.steps.length} step{plan.steps.length !== 1 ? "s" : ""}
            </span>
          </div>
          <p style={{ fontSize: "clamp(12px, 2.5vw, 13px)", color: "var(--text-primary)", fontWeight: 500, lineHeight: 1.4 }}>
            {plan.summary}
          </p>
        </div>
      </div>

      {/* Steps */}
      <div style={{ padding: "clamp(8px, 2vw, 12px) clamp(14px, 3vw, 20px)" }}>
        {plan.steps.map((step, i) => (
          <div key={step.step_id} style={{
            display: "flex", alignItems: "flex-start", gap: "clamp(8px, 2vw, 12px)",
            padding: "clamp(6px, 1.5vw, 10px) 0",
            borderBottom: i < plan.steps.length - 1 ? "1px solid var(--border)" : undefined,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "clamp(4px, 1vw, 8px)", flexShrink: 0 }}>
              <div style={{
                width: "clamp(18px, 4vw, 22px)", height: "clamp(18px, 4vw, 22px)", borderRadius: "50%",
                background: "var(--bg-subtle)", border: "1px solid var(--border)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "clamp(8px, 2vw, 10px)", fontWeight: 700, color: "var(--text-muted)",
              }}>
                {i + 1}
              </div>
              <span style={{ fontSize: "clamp(13px, 3vw, 16px)" }}>{opIcons[step.operation] || opIcons.default}</span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <span style={{
                fontSize: "clamp(8px, 1.5vw, 10px)", fontWeight: 600, letterSpacing: "0.05em",
                textTransform: "uppercase", color: "var(--text-muted)",
              }}>
                {step.operation.replace(/_/g, " ")}
              </span>
              <p style={{ fontSize: "clamp(11px, 2.5vw, 13px)", color: "var(--text-primary)", marginTop: 2, lineHeight: 1.45 }}>
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Warnings */}
      {plan.warnings.length > 0 && (
        <div style={{
          margin: "0 clamp(14px, 3vw, 20px) clamp(8px, 2vw, 12px)", padding: "clamp(8px, 1.5vw, 10px) clamp(10px, 2vw, 14px)", borderRadius: 8,
          background: "rgba(217,119,6,0.06)", border: "1px solid rgba(217,119,6,0.15)",
        }}>
          {plan.warnings.map((w, i) => (
            <div key={i} style={{ display: "flex", gap: "clamp(4px, 1vw, 8px)", alignItems: "flex-start", marginBottom: i < plan.warnings.length - 1 ? "clamp(4px, 1vw, 6px)" : 0 }}>
              <span style={{ fontSize: "clamp(11px, 2.5vw, 13px)" }}>⚠️</span>
              <p style={{ fontSize: "clamp(10px, 2.5vw, 12px)", color: "var(--warning)", lineHeight: 1.4 }}>{w}</p>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div style={{
        display: "flex", gap: "clamp(6px, 1.5vw, 10px)", padding: "clamp(10px, 2vw, 14px) clamp(14px, 3vw, 20px)",
        borderTop: "1px solid var(--border)", background: "var(--bg-subtle)",
        flexWrap: "wrap",
      }}>
        <button onClick={onApprove} disabled={loading} style={{
          flex: 1, minWidth: "clamp(100px, 40%, 150px)", padding: "clamp(8px, 1.5vw, 11px) clamp(10px, 2vw, 16px)", borderRadius: 8, fontSize: "clamp(12px, 2.5vw, 14px)", fontWeight: 600,
          background: loading ? "rgba(183,121,69,0.5)" : "var(--accent)",
          color: "white", border: "none", cursor: loading ? "not-allowed" : "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
          transition: "all 0.15s",
        }}
          onMouseEnter={e => { if (!loading) (e.currentTarget as HTMLButtonElement).style.background = "var(--accent-hover)"; }}
          onMouseLeave={e => { if (!loading) (e.currentTarget as HTMLButtonElement).style.background = "var(--accent)"; }}
        >
          {loading ? (
            <>
              <div style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", animation: "spin 0.8s linear infinite" }} />
              <span>Applying…</span>
            </>
          ) : (
            <>
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                <path d="M2 7.5L6 11.5L13 3.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span>Apply Changes</span>
            </>
          )}
        </button>
        <button onClick={onReject} disabled={loading} style={{
          padding: "clamp(8px, 1.5vw, 11px) clamp(12px, 2.5vw, 20px)", borderRadius: 8, fontSize: "clamp(12px, 2.5vw, 14px)", fontWeight: 500,
          background: "var(--panel)", color: "var(--text-secondary)",
          border: "1px solid var(--border)", cursor: loading ? "not-allowed" : "pointer",
          transition: "all 0.15s", whiteSpace: "nowrap",
        }}>
          Revise
        </button>
      </div>
    </div>
  );
}
