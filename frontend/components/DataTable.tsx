"use client";
import { useState, useMemo } from "react";

interface Props {
  data: Record<string, unknown>[];
  columns: string[];
  maxRows?: number;
  highlightColumns?: string[];
  compact?: boolean;
}

export default function DataTable({ data, columns, maxRows = 100, highlightColumns = [], compact = false }: Props) {
  const [page, setPage] = useState(0);
  const pageSize = compact ? 5 : 10;
  const totalPages = Math.ceil(Math.min(data.length, maxRows) / pageSize);
  const visibleData = useMemo(() => data.slice(page * pageSize, (page + 1) * pageSize), [data, page, pageSize]);

  const formatCell = (val: unknown): string => {
    if (val === null || val === undefined) return "—";
    if (typeof val === "number") return Number.isInteger(val) ? val.toString() : val.toFixed(4);
    return String(val);
  };

  return (
    <div>
      <div style={{ overflowX: "auto", borderRadius: compact ? 8 : 12, border: "1px solid var(--border)", boxShadow: "var(--shadow-sm)", WebkitOverflowScrolling: "touch" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "clamp(11px, 2vw, " + (compact ? "12" : "13") + "px)" }}>
          <thead>
            <tr style={{ background: "var(--bg-subtle)" }}>
              {columns.map(col => (
                <th key={col} style={{
                  padding: `clamp(${compact ? 6 : 9}px, 1.5vw, ${compact ? 8 : 11}px) clamp(${compact ? 8 : 12}px, 2vw, ${compact ? 12 : 16}px)`,
                  textAlign: "left",
                  fontWeight: 600,
                  color: highlightColumns.includes(col) ? "var(--accent)" : "var(--text-secondary)",
                  borderBottom: "1px solid var(--border)",
                  whiteSpace: "nowrap",
                  letterSpacing: "-0.01em",
                  background: highlightColumns.includes(col) ? "rgba(183,121,69,0.06)" : undefined,
                  fontSize: "clamp(10px, 2vw, " + (compact ? 12 : 13) + "px)",
                }}>
                  {col}
                  {highlightColumns.includes(col) && (
                    <span style={{
                      marginLeft: 5, fontSize: "clamp(7px, 1.5vw, 9px)", fontWeight: 700,
                      textTransform: "uppercase", letterSpacing: "0.06em",
                      color: "var(--accent)", opacity: 0.8,
                    }}>NEW</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleData.map((row, i) => (
              <tr key={i} style={{
                background: i % 2 === 0 ? "var(--panel)" : "var(--panel-alt)",
                transition: "background 0.1s",
              }}
                onMouseEnter={e => (e.currentTarget.style.background = "rgba(183,121,69,0.04)")}
                onMouseLeave={e => (e.currentTarget.style.background = i % 2 === 0 ? "var(--panel)" : "var(--panel-alt)")}
              >
                {columns.map(col => (
                  <td key={col} style={{
                    padding: `clamp(${compact ? 4 : 8}px, 1.5vw, ${compact ? 6 : 10}px) clamp(${compact ? 8 : 12}px, 2vw, ${compact ? 12 : 16}px)`,
                    color: "var(--text-primary)",
                    borderBottom: "1px solid var(--border)",
                    maxWidth: "clamp(100px, 30vw, 200px)",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    background: highlightColumns.includes(col) ? "rgba(183,121,69,0.03)" : undefined,
                    fontWeight: highlightColumns.includes(col) ? 500 : 400,
                  }}>
                    {formatCell(row[col])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "clamp(8px, 2vw, 12px)", padding: "0 clamp(2px, 1vw, 4px)", flexWrap: "wrap", gap: "clamp(4px, 1vw, 8px)" }}>
          <span style={{ fontSize: "clamp(10px, 2vw, 12px)", color: "var(--text-muted)" }}>
            Rows {page * pageSize + 1}–{Math.min((page + 1) * pageSize, data.length)} of {data.length}
          </span>
          <div style={{ display: "flex", gap: 4 }}>
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              style={{
                padding: "clamp(4px, 1vw, 5px) clamp(8px, 2vw, 12px)", borderRadius: 6, fontSize: "clamp(10px, 2vw, 12px)", fontWeight: 500,
                border: "1px solid var(--border)", background: "var(--panel)",
                color: page === 0 ? "var(--text-muted)" : "var(--text-primary)",
                cursor: page === 0 ? "not-allowed" : "pointer",
              }}
            >← Prev</button>
            <span style={{ padding: "clamp(4px, 1vw, 5px) clamp(6px, 1.5vw, 10px)", fontSize: "clamp(10px, 2vw, 12px)", color: "var(--text-muted)" }}>
              {page + 1} / {totalPages}
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              style={{
                padding: "clamp(4px, 1vw, 5px) clamp(8px, 2vw, 12px)", borderRadius: 6, fontSize: "clamp(10px, 2vw, 12px)", fontWeight: 500,
                border: "1px solid var(--border)", background: "var(--panel)",
                color: page >= totalPages - 1 ? "var(--text-muted)" : "var(--text-primary)",
                cursor: page >= totalPages - 1 ? "not-allowed" : "pointer",
              }}
            >Next →</button>
          </div>
        </div>
      )}
    </div>
  );
}
