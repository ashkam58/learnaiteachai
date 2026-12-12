"use client";

import type { ReactNode } from "react";
import { highlightPython } from "@/lib/pyHighlight";

const GAP = /^__GAP(\d+)__$/;

/**
 * Colour-coded Python whose lines can be highlighted, marked or tapped, and whose [[0]] gaps
 * can hold anything (a blank slot). Same look as the site's PyCode blocks.
 */
export function CodeLines({
  code,
  current,
  lineClass,
  onLine,
  gaps,
  label = "Python code",
}: {
  code: string;
  current?: number | null;
  lineClass?: (n: number) => string;
  onLine?: (n: number) => void;
  gaps?: ReactNode[];
  label?: string;
}) {
  const lines = highlightPython(code.replace(/\[\[(\d+)\]\]/g, "__GAP$1__"));
  return (
    <div className="py-wrap sp-code">
      <pre className="py-code" aria-label={label}>
        <code>
          {lines.map((toks, li) => {
            const n = li + 1;
            const cls = `py-line${current === n ? " is-current" : ""}${lineClass ? ` ${lineClass(n)}` : ""}`;
            const body = (
              <>
                <span className="py-ln" aria-hidden>
                  {current === n ? "▶" : n}
                </span>
                {toks.map((t, ti) => {
                  const g = t.v.match(GAP);
                  if (g && gaps) return <span key={ti}>{gaps[Number(g[1])]}</span>;
                  return t.t === "indent" ? (
                    <span key={ti} className={`py-indent lvl${ti % 4}`}>
                      {t.v}
                    </span>
                  ) : (
                    <span key={ti} className={`tk-${t.t}`}>
                      {t.v}
                    </span>
                  );
                })}
                {"\n"}
              </>
            );
            return onLine ? (
              <button key={li} type="button" className={`${cls} py-line-btn`} onClick={() => onLine(n)} aria-label={`Line ${n}: ${toks.map((t) => t.v).join("").trim()}`}>
                {body}
              </button>
            ) : (
              <span key={li} className={cls}>
                {body}
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  );
}
