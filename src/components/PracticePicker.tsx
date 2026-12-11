"use client";

import { useEffect, useState } from "react";
import { TypePractice } from "./TypePractice";

export interface PickItem {
  id: string;
  title: string;
  group: string;
  note: string;
  code: string;
  output?: string;
}

export function PracticePicker({ items }: { items: PickItem[] }) {
  const groups = [...new Set(items.map((i) => i.group))];
  const [group, setGroup] = useState(groups[0]);
  const [id, setId] = useState(items[0].id);
  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get("snippet");
    const found = items.find((i) => i.id === want);
    if (found) {
      setGroup(found.group);
      setId(found.id);
    }
  }, [items]);
  const current = items.find((i) => i.id === id) ?? items[0];
  const pick = (next: string) => {
    setId(next);
    const url = new URL(window.location.href);
    url.searchParams.set("snippet", next);
    window.history.replaceState(null, "", url);
  };
  return (
    <div className="stack">
      <div className="filter-bar" role="group" aria-label="Snippet group" style={{ marginBottom: 0 }}>
        {groups.map((g) => (
          <button key={g} type="button" className="btn btn-sm" aria-pressed={g === group} onClick={() => { setGroup(g); pick(items.find((i) => i.group === g)!.id); }}>
            {g}
          </button>
        ))}
      </div>
      <div className="row" style={{ gap: 6 }}>
        {items.filter((i) => i.group === group).map((i) => (
          <button key={i.id} type="button" className={`chip${i.id === id ? " chip-yellow" : ""}`} style={{ minHeight: 40, cursor: "pointer" }} onClick={() => pick(i.id)} title={i.note}>
            {i.title}
          </button>
        ))}
      </div>
      <p className="muted" style={{ margin: 0 }}>{current.note}</p>
      <TypePractice key={current.id} id={`practice:${current.id}`} code={current.code} output={current.output} title={current.title} />
    </div>
  );
}
