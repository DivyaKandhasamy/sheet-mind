"use client";
import { ExecuteResponse, UploadResponse } from "@/lib/types";
import { getDownloadUrl } from "@/lib/api";
import DataTable from "./DataTable";

interface Props {
  result: ExecuteResponse;
  original: UploadResponse;
  onTransformMore: () => void;
  onStartOver: () => void;
}

export default function ResultPanel({ result, original, onTransformMore, onStartOver }: Props) {
  const newCols = result.columns.filter(c => !original.columns.includes(c));
  const removedCols = original.columns.filter(c => !result.columns.includes(c));

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 clamp(12px, 5vw, 24px)", animation: "fadeIn 0.35s ease" }}>
      {/* Success banner */}
      <div style={{
        background: "linear-gradient(135deg, rgba(77,124,91,0.08) 0%, rgba(77,124,91,0.04) 100%)",
        border: "1px solid rgba(77,124,91,0.2)",
        borderRadius: 12, padding: "clamp(12px, 3vw, 20px) clamp(16px, 4vw, 24px)",
        display: "flex", alignItems: "flex-start", justifyContent: "space-between",
        gap: "clamp(8px, 3vw, 20px)", marginBottom: "clamp(16px, 4vw, 24px)",
        flexWrap: "wrap",
      }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: "clamp(8px, 2vw, 14px)", minWidth: 0 }}>
          <div style={{
            width: "clamp(36px, 8vw, 42px)", height: "clamp(36px, 8vw, 42px)", borderRadius: 10, flexShrink: 0,
            background: "rgba(77,124,91,0.15)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M3 10L8 15L17 5" stroke="var(--success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div style={{ minWidth: 0 }}>
            <h2 style={{ fontSize: "clamp(15px, 3vw, 17px)", fontWeight: 600, color: "var(--text-primary)", marginBottom: 4 }}>
              Transformation complete
            </h2>
            <p style={{ fontSize: "clamp(12px, 2.5vw, 13px)", color: "var(--text-secondary)", lineHeight: 1.5 }}>
              {result.changes_summary}
            </p>
          </div>
        </div>

        {/* Download */}
        <a
          href={getDownloadUrl(result.file_id, result.download_token)}
          download
          style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "clamp(8px, 2vw, 11px) clamp(16px, 4vw, 24px)", borderRadius: 9, fontSize: "clamp(12px, 2.5vw, 14px)", fontWeight: 600,
            background: "var(--success)", color: "white",
            textDecoration: "none", whiteSpace: "nowrap", flexShrink: 0,
            boxShadow: "0 2px 8px rgba(77,124,91,0.3)",
            transition: "all 0.15s",
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.background = "#3d6449"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.background = "var(--success)"; }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 2v8M4.5 6.5L8 10l3.5-3.5M2 13h12" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Download File
        </a>
      </div>

      {/* Stats diff */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "clamp(8px, 2vw, 12px)", marginBottom: "clamp(16px, 4vw, 24px)" }}>
        {[
          {
            label: "Rows", before: original.rows, after: result.rows,
            delta: result.rows - original.rows,
          },
          {
            label: "Columns", before: original.columns.length, after: result.columns.length,
            delta: result.columns.length - original.columns.length,
          },
        ].map(s => (
          <div key={s.label} style={{
            background: "var(--panel)", borderRadius: 10, padding: "clamp(12px, 3vw, 16px) clamp(14px, 3vw, 20px)",
            border: "1px solid var(--border)",
          }}>
            <div style={{ fontSize: "clamp(9px, 2vw, 11px)", color: "var(--text-muted)", fontWeight: 500, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              {s.label}
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontSize: "clamp(18px, 4vw, 22px)", fontWeight: 700, color: "var(--text-primary)" }}>
                {s.after.toLocaleString()}
              </span>
              {s.delta !== 0 && (
                <span style={{
                  fontSize: "clamp(10px, 2.5vw, 12px)", fontWeight: 600,
                  color: s.delta > 0 ? "var(--success)" : "var(--warning)",
                }}>
                  {s.delta > 0 ? `+${s.delta}` : s.delta}
                </span>
              )}
            </div>
            <div style={{ fontSize: "clamp(9px, 2vw, 11px)", color: "var(--text-muted)", marginTop: 2 }}>
              was {s.before.toLocaleString()}
            </div>
          </div>
        ))}

        {newCols.length > 0 && (
          <div style={{ background: "rgba(77,124,91,0.06)", borderRadius: 10, padding: "clamp(12px, 3vw, 16px) clamp(14px, 3vw, 20px)", border: "1px solid rgba(77,124,91,0.15)" }}>
            <div style={{ fontSize: "clamp(9px, 2vw, 11px)", color: "var(--success)", fontWeight: 600, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              New Columns
            </div>
            {newCols.map(c => <div key={c} style={{ fontSize: "clamp(11px, 2.5vw, 12px)", color: "var(--text-primary)", fontWeight: 500 }}>{c}</div>)}
          </div>
        )}

        {removedCols.length > 0 && (
          <div style={{ background: "rgba(217,119,6,0.05)", borderRadius: 10, padding: "clamp(12px, 3vw, 16px) clamp(14px, 3vw, 20px)", border: "1px solid rgba(217,119,6,0.12)" }}>
            <div style={{ fontSize: "clamp(9px, 2vw, 11px)", color: "var(--warning)", fontWeight: 600, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Removed Columns
            </div>
            {removedCols.map(c => <div key={c} style={{ fontSize: "clamp(11px, 2.5vw, 12px)", color: "var(--text-secondary)", fontWeight: 500 }}>{c}</div>)}
          </div>
        )}
      </div>

      {/* Result preview */}
      <div style={{ marginBottom: "clamp(16px, 4vw, 28px)" }}>
        <h3 style={{ fontSize: "clamp(13px, 3vw, 15px)", fontWeight: 600, color: "var(--text-primary)", marginBottom: "clamp(8px, 2vw, 12px)" }}>
          Result Preview
        </h3>
        <DataTable
          data={result.preview}
          columns={result.columns}
          highlightColumns={newCols}
        />
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: "clamp(8px, 2vw, 12px)", justifyContent: "flex-end", flexWrap: "wrap" }}>
        <button onClick={onStartOver} style={{
          padding: "clamp(8px, 2vw, 11px) clamp(14px, 3vw, 22px)", borderRadius: 9, fontSize: "clamp(12px, 2.5vw, 14px)", fontWeight: 500,
          background: "var(--panel)", color: "var(--text-secondary)",
          border: "1px solid var(--border)", cursor: "pointer",
        }}>
          Upload New File
        </button>
        <button onClick={onTransformMore} style={{
          padding: "clamp(8px, 2vw, 11px) clamp(14px, 3vw, 22px)", borderRadius: 9, fontSize: "clamp(12px, 2.5vw, 14px)", fontWeight: 600,
          background: "var(--accent)", color: "white",
          border: "none", cursor: "pointer",
          boxShadow: "0 2px 8px rgba(183,121,69,0.25)",
        }}>
          Transform Again
        </button>
      </div>
    </div>
  );
}
