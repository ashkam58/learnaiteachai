"use client";

import { useMemo, useState } from "react";
import { AUDIENCE_LABEL, RESOURCES, TYPE_LABEL, type Audience, type ResType } from "@/content/resources";

/** Client-side filters over a list that is also fully rendered on the server (good for SEO). */
export function ResourceBrowser() {
  const [aud, setAud] = useState<Audience | "all">("all");
  const [type, setType] = useState<ResType | "all">("all");
  const [freeOnly, setFreeOnly] = useState(false);
  const [q, setQ] = useState("");

  const list = useMemo(
    () =>
      RESOURCES.filter(
        (r) =>
          (aud === "all" || r.audience.includes(aud)) &&
          (type === "all" || r.type === type) &&
          (!freeOnly || r.free) &&
          (!q || `${r.title} ${r.by} ${r.note}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [aud, type, freeOnly, q],
  );

  return (
    <>
      <div className="filter-bar" role="group" aria-label="Who is it for">
        {(["all", "kids", "teens", "adults"] as const).map((a) => (
          <button key={a} type="button" className="btn btn-sm" aria-pressed={aud === a} onClick={() => setAud(a)}>
            {a === "all" ? "Everyone" : AUDIENCE_LABEL[a]}
          </button>
        ))}
      </div>
      <div className="filter-bar" role="group" aria-label="Type">
        {(["all", "course", "book", "tool", "video"] as const).map((t) => (
          <button key={t} type="button" className="btn btn-sm" aria-pressed={type === t} onClick={() => setType(t)}>
            {t === "all" ? "All types" : TYPE_LABEL[t]}
          </button>
        ))}
        <label className="toggle-row" style={{ gap: 10, marginLeft: 8 }}>
          <input type="checkbox" className="switch" checked={freeOnly} onChange={(e) => setFreeOnly(e.target.checked)} /> Free only
        </label>
        <input
          type="search"
          placeholder="Search…"
          aria-label="Search resources"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ minHeight: 48, font: "inherit", padding: "0 14px", border: "var(--border)", borderRadius: 14, flex: "1 1 200px" }}
        />
      </div>
      <p className="muted" aria-live="polite">{list.length} resource{list.length === 1 ? "" : "s"}</p>
      <div className="grid grid-3">
        {list.map((r) => (
          <a key={r.url} className="link-card" href={r.url} target="_blank" rel="noopener noreferrer">
            <span className="row" style={{ gap: 6 }}>
              <span className="chip">{TYPE_LABEL[r.type]}</span>
              <span className={`chip ${r.free ? "chip-mint" : "chip-yellow"}`}>{r.free ? "Free" : "Paid"}</span>
              <span className="chip">{r.level}</span>
            </span>
            <span className="t">{r.title}</span>
            <span className="muted" style={{ fontSize: "0.92rem" }}>{r.by}</span>
            <span className="d">{r.note}</span>
            <span className="muted" style={{ fontSize: "0.85rem" }}>For: {r.audience.map((a) => AUDIENCE_LABEL[a]).join(", ")}</span>
            <span className="arrow">Open ↗</span>
          </a>
        ))}
      </div>
    </>
  );
}
