"use client";
import { UploadResponse } from "@/lib/types";
import DataTable from "./DataTable";

interface Props {
  data: UploadResponse;
  onProceed: () => void;
}

const dtypeColor: Record<string, string> = {
  int64: "#4D7C5B", float64: "#4D7C5B", object: "#B77945",
  bool: "#7C5D9E", datetime64: "#2E6B9E",
};

export default function PreviewPanel({ data, onProceed }: Props) {
  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 clamp(12px, 5vw, 24px)", animation: "fadeIn 0.35s ease" }}>
      {/* Stats bar */}
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "clamp(8px, 2vw, 12px)",
        marginBottom: "clamp(16px, 4vw, 28px)",
      }}>
        {[
          { label: "Total Rows", value: data.rows.toLocaleString() },
          { label: "Columns", value: data.columns.length },
          { label: "File", value: data.filename, truncate: true },
        ].map(s => (
          <div key={s.label} style={{
            background: "var(--panel)", borderRadius: 10, padding: "clamp(12px, 3vw, 16px) clamp(14px, 3vw, 20px)",
            border: "1px solid var(--border)", boxShadow: "var(--shadow-sm)",
          }}>
            <div style={{ fontSize: "clamp(9px, 2vw, 11px)", color: "var(--text-muted)", fontWeight: 500, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              {s.label}
            </div>
            <div style={{
              fontSize: "clamp(16px, 4vw, 20px)", fontWeight: 700, color: "var(--text-primary)",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "clamp(12px, 3vw, 20px)", alignItems: "start" }}>
        {/* Table - full width on mobile, side-by-side on larger screens */}
        <div style={{ gridColumn: "1 / -1", minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "clamp(8px, 2vw, 12px)", flexWrap: "wrap", gap: 8 }}>
            <h2 style={{ fontSize: "clamp(13px, 3vw, 15px)", fontWeight: 600, color: "var(--text-primary)" }}>
              Data Preview
              <span style={{ fontSize: "clamp(10px, 2vw, 12px)", fontWeight: 400, color: "var(--text-muted)", marginLeft: 8 }}>
                (first {Math.min(data.preview.length, 10)} rows)
              </span>
            </h2>
          </div>
          <DataTable data={data.preview} columns={data.columns} compact />
        </div>

        {/* Column schema */}
        <div style={{ background: "var(--panel)", borderRadius: 12, border: "1px solid var(--border)", overflow: "hidden", boxShadow: "var(--shadow-sm)", gridColumn: "1 / -1", maxHeight: "clamp(250px, 50vh, 400px)" }}>
          <div style={{ padding: "clamp(10px, 2vw, 14px) clamp(12px, 2vw, 16px)", borderBottom: "1px solid var(--border)", background: "var(--bg-subtle)" }}>
            <h3 style={{ fontSize: "clamp(12px, 2.5vw, 13px)", fontWeight: 600, color: "var(--text-primary)" }}>Column Types</h3>
          </div>
          <div style={{ padding: "clamp(4px, 1vw, 8px) 0", maxHeight: "calc(100% - 50px)", overflowY: "auto" }}>
            {data.columns.map(col => {
              const dtype = data.dtypes[col] || "object";
              const color = dtypeColor[dtype.split("[")[0]] || "var(--text-muted)";
              return (
                <div key={col} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "clamp(5px, 1.5vw, 7px) clamp(12px, 2vw, 16px)", borderBottom: "1px solid var(--border)",
                }}>
                  <span style={{ fontSize: "clamp(11px, 2.5vw, 12px)", color: "var(--text-primary)", fontWeight: 500, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginRight: 8 }}>
                    {col}
                  </span>
                  <span style={{
                    fontSize: "clamp(8px, 2vw, 10px)", fontWeight: 600, letterSpacing: "0.04em",
                    padding: "clamp(1px, 0.5vw, 2px) clamp(4px, 1vw, 6px)", borderRadius: 4,
                    background: `${color}18`, color, border: `1px solid ${color}30`,
                    flexShrink: 0,
                  }}>
                    {dtype.split("[")[0].replace("64", "").replace("32", "")}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div style={{ marginTop: "clamp(16px, 4vw, 32px)", display: "flex", justifyContent: "flex-end" }}>
        <button onClick={onProceed} style={{
          padding: "clamp(10px, 2.5vw, 13px) clamp(20px, 5vw, 32px)", borderRadius: 10, fontSize: "clamp(13px, 2.5vw, 15px)", fontWeight: 600,
          background: "var(--accent)", color: "white", border: "none", cursor: "pointer",
          boxShadow: "0 2px 8px rgba(183,121,69,0.3)",
          transition: "all 0.15s",
          display: "flex", alignItems: "center", gap: 8,
        }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "var(--accent-hover)"; (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "var(--accent)"; (e.currentTarget as HTMLButtonElement).style.transform = "none"; }}
        >
          Start Transforming
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 8h10M9 4l4 4-4 4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  );
}
