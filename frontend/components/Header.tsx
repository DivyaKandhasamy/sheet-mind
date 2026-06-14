"use client";
import { AppStage } from "@/lib/types";

interface Props {
  stage: AppStage;
  filename?: string;
}

const stages: { key: AppStage; label: string }[] = [
  { key: "upload", label: "Upload" },
  { key: "preview", label: "Preview" },
  { key: "chat", label: "Transform" },
  { key: "result", label: "Download" },
];

const stageOrder: AppStage[] = ["upload", "preview", "chat", "result"];

export default function Header({ stage, filename }: Props) {
  const currentIndex = stageOrder.indexOf(stage);

  return (
    <header style={{
      background: "var(--panel)",
      borderBottom: "1px solid var(--border)",
      boxShadow: "var(--shadow-sm)",
      position: "sticky",
      top: 0,
      zIndex: 50,
    }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 clamp(12px, 5vw, 24px)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "clamp(56px, 12vw, 64px)", flexWrap: "wrap", gap: "clamp(8px, 3vw, 16px)" }}>
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: "clamp(6px, 2vw, 10px)" }}>
            <div style={{
              width: "clamp(28px, 6vw, 32px)", height: "clamp(28px, 6vw, 32px)", borderRadius: 8,
              background: "var(--accent)",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <rect x="1" y="1" width="7" height="7" rx="1.5" fill="white" fillOpacity="0.9"/>
                <rect x="10" y="1" width="7" height="7" rx="1.5" fill="white" fillOpacity="0.6"/>
                <rect x="1" y="10" width="7" height="7" rx="1.5" fill="white" fillOpacity="0.6"/>
                <rect x="10" y="10" width="7" height="7" rx="1.5" fill="white" fillOpacity="0.3"/>
              </svg>
            </div>
            <span style={{ fontWeight: 600, fontSize: "clamp(14px, 4vw, 16px)", color: "var(--text-primary)", letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>
              SheetMind
            </span>
          </div>

          {/* Stage progress - hidden on mobile */}
          <div style={{ 
            display: "flex", alignItems: "center", gap: 4,
            flex: 1,
            justifyContent: "center",
            margin: "0 clamp(8px, 3vw, 16px)",
            minWidth: 0,
            overflow: "auto",
            scrollBehavior: "smooth",
          }}>
            {stages.map((s, i) => {
              const isPast = i < currentIndex;
              const isCurrent = i === currentIndex;
              return (
                <div key={s.key} style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "clamp(4px, 1vw, 6px)" }}>
                    <div style={{
                      width: "clamp(18px, 4vw, 22px)", height: "clamp(18px, 4vw, 22px)", borderRadius: "50%",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "clamp(9px, 2vw, 11px)", fontWeight: 600,
                      background: isCurrent ? "var(--accent)" : isPast ? "var(--success)" : "var(--bg-subtle)",
                      color: (isCurrent || isPast) ? "white" : "var(--text-muted)",
                      border: `1.5px solid ${isCurrent ? "var(--accent)" : isPast ? "var(--success)" : "var(--border)"}`,
                      transition: "all 0.2s",
                      flexShrink: 0,
                    }}>
                      {isPast ? (
                        <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                          <path d="M2 5.5L4.5 8L9 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      ) : i + 1}
                    </div>
                    <span style={{
                      fontSize: "clamp(10px, 2.5vw, 12px)", fontWeight: isCurrent ? 600 : 400,
                      color: isCurrent ? "var(--text-primary)" : isPast ? "var(--text-secondary)" : "var(--text-muted)",
                      whiteSpace: "nowrap",
                    }}>
                      {s.label}
                    </span>
                  </div>
                  {i < stages.length - 1 && (
                    <div style={{
                      width: "clamp(12px, 3vw, 24px)", height: 1, margin: "0 clamp(3px, 1vw, 6px)",
                      background: isPast ? "var(--success)" : "var(--border)",
                      transition: "background 0.3s",
                      flexShrink: 0,
                    }} />
                  )}
                </div>
              );
            })}
          </div>

          {/* File badge */}
          <div style={{ display: "flex", justifyContent: "flex-end", flexShrink: 0 }}>
            {filename && (
              <div style={{
                display: "flex", alignItems: "center", gap: "clamp(4px, 1vw, 6px)",
                background: "var(--bg-subtle)", borderRadius: 6,
                padding: "clamp(3px, 1vw, 5px) clamp(6px, 2vw, 10px)", border: "1px solid var(--border)",
                minWidth: 0,
              }}>
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                  <path d="M2 1.5h6l3 3v7a.5.5 0 01-.5.5H2a.5.5 0 01-.5-.5v-10A.5.5 0 012 1.5z" stroke="var(--accent)" strokeWidth="1.2"/>
                  <path d="M8 1.5V5h3" stroke="var(--accent)" strokeWidth="1.2"/>
                </svg>
                <span style={{ fontSize: "clamp(9px, 2vw, 11px)", color: "var(--text-secondary)", fontWeight: 500, maxWidth: "clamp(80px, 30vw, 120px)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {filename}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
