"use client";
import { useState, useCallback, useRef } from "react";
import { uploadFile } from "@/lib/api";
import { UploadResponse } from "@/lib/types";

interface Props {
  onUpload: (data: UploadResponse) => void;
}

export default function UploadZone({ onUpload }: Props) {
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!["csv", "xlsx", "xls"].includes(ext || "")) {
      setError("Only CSV, XLSX, and XLS files are supported.");
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setError("File size must be under 50MB.");
      return;
    }
    setError(null);
    setLoading(true);
    setProgress(10);

    // Simulate progress ticks
    const tick = setInterval(() => setProgress(p => Math.min(p + 12, 85)), 400);
    try {
      const data = await uploadFile(file);
      clearInterval(tick);
      setProgress(100);
      setTimeout(() => onUpload(data), 300);
    } catch (e: unknown) {
      clearInterval(tick);
      setLoading(false);
      setProgress(0);
      const msg = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Upload failed. Please try again.";
      setError(msg);
    }
  }, [onUpload]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "0 clamp(12px, 5vw, 24px)" }}>
      {/* Hero text */}
      <div style={{ textAlign: "center", marginBottom: "clamp(24px, 8vw, 48px)" }}>
        <div style={{ marginBottom: "clamp(8px, 3vw, 16px)" }}>
          <span style={{
            fontSize: "clamp(9px, 2vw, 11px)", fontWeight: 600, letterSpacing: "0.1em",
            textTransform: "uppercase", color: "var(--accent)",
          }}>
            AI-Powered Spreadsheet Assistant
          </span>
        </div>
        <h1 style={{
          fontFamily: "var(--font-serif, 'DM Serif Display', serif)",
          fontSize: "clamp(24px, 6vw, 46px)",
          fontWeight: 400, lineHeight: 1.15,
          color: "var(--text-primary)", marginBottom: "clamp(8px, 3vw, 16px)",
          letterSpacing: "-0.02em",
        }}>
          Transform your data<br />
          <span style={{ color: "var(--accent)", fontStyle: "italic" }}>without writing code</span>
        </h1>
        <p style={{ fontSize: "clamp(14px, 3vw, 16px)", color: "var(--text-secondary)", lineHeight: 1.6, maxWidth: 440, margin: "0 auto" }}>
          Upload a spreadsheet, describe what you want in plain English, and review a clear plan before anything changes.
        </p>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !loading && inputRef.current?.click()}
        style={{
          border: `2px dashed ${dragging ? "var(--accent)" : "var(--border-strong)"}`,
          borderRadius: 16,
          padding: "clamp(32px, 8vw, 56px) clamp(24px, 6vw, 40px)",
          textAlign: "center",
          cursor: loading ? "default" : "pointer",
          background: dragging ? "rgba(183,121,69,0.04)" : "var(--panel)",
          boxShadow: "var(--shadow-md)",
          transition: "all 0.2s",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <input ref={inputRef} type="file" accept=".csv,.xlsx,.xls" style={{ display: "none" }} onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />

        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <div style={{
              width: 48, height: 48, borderRadius: "50%",
              border: "3px solid var(--border)", borderTopColor: "var(--accent)",
              animation: "spin 0.8s linear infinite",
            }} />
            <div>
              <p style={{ fontSize: "clamp(13px, 3vw, 15px)", fontWeight: 500, color: "var(--text-primary)", marginBottom: 12 }}>
                Analysing your file…
              </p>
              <div style={{ width: "clamp(150px, 80vw, 200px)", height: 4, background: "var(--bg-subtle)", borderRadius: 2, overflow: "hidden" }}>
                <div style={{
                  height: "100%", borderRadius: 2,
                  background: "var(--accent)",
                  width: `${progress}%`,
                  transition: "width 0.3s ease",
                }} />
              </div>
            </div>
          </div>
        ) : (
          <>
            <div style={{
              width: "clamp(40px, 12vw, 56px)", height: "clamp(40px, 12vw, 56px)", borderRadius: 14,
              background: "var(--bg-subtle)",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto clamp(12px, 3vw, 20px)",
              border: "1px solid var(--border)",
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <p style={{ fontSize: "clamp(14px, 4vw, 16px)", fontWeight: 600, color: "var(--text-primary)", marginBottom: 6 }}>
              Drop your spreadsheet here
            </p>
            <p style={{ fontSize: "clamp(12px, 3vw, 13px)", color: "var(--text-muted)", marginBottom: "clamp(12px, 3vw, 20px)" }}>
              or click to browse files
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
              {["CSV", "XLSX", "XLS"].map(ext => (
                <span key={ext} style={{
                  fontSize: "clamp(9px, 2vw, 11px)", fontWeight: 600, letterSpacing: "0.05em",
                  padding: "clamp(2px, 1vw, 3px) clamp(6px, 1.5vw, 8px)", borderRadius: 4,
                  background: "var(--bg-subtle)", border: "1px solid var(--border)",
                  color: "var(--text-muted)",
                }}>
                  {ext}
                </span>
              ))}
            </div>
            <p style={{ fontSize: "clamp(9px, 2vw, 11px)", color: "var(--text-muted)", marginTop: "clamp(8px, 2vw, 16px)" }}>Maximum file size: 50 MB</p>
          </>
        )}
      </div>

      {error && (
        <div style={{
          marginTop: "clamp(8px, 2vw, 16px)", padding: "clamp(8px, 2vw, 12px) clamp(12px, 3vw, 16px)", borderRadius: 8,
          background: "rgba(217,119,6,0.08)", border: "1px solid rgba(217,119,6,0.2)",
          display: "flex", alignItems: "flex-start", gap: 10,
        }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
            <circle cx="8" cy="8" r="7" stroke="var(--warning)" strokeWidth="1.5"/>
            <path d="M8 5v3.5M8 10.5v.5" stroke="var(--warning)" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <p style={{ fontSize: "clamp(11px, 2.5vw, 13px)", color: "var(--warning)", fontWeight: 500 }}>{error}</p>
        </div>
      )}

      {/* Trust badges */}
      <div style={{ display: "flex", justifyContent: "center", gap: 24, marginTop: 40 }}>
        {[
          { icon: "🔒", label: "Files deleted after session" },
          { icon: "👁️", label: "Preview before any changes" },
          { icon: "↩️", label: "You approve every step" },
        ].map(b => (
          <div key={b.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 14 }}>{b.icon}</span>
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{b.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
