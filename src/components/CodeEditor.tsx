"use client";

import { useMemo, useRef, type KeyboardEvent } from "react";
import { highlightPython } from "@/lib/pyHighlight";

const IND = "    ";

/**
 * A small Python editor: a real <textarea> (so typing, undo, paste and screen readers all
 * work) laid exactly over colour-coded text. Tab indents 4 spaces, Enter keeps the indent
 * (and adds one after a colon), Backspace removes a whole indent level. Esc leaves the editor.
 */
export function CodeEditor({
  value,
  onChange,
  onFocus,
  errorLine,
  stepLine,
  label = "Your Python code",
  readOnly = false,
}: {
  value: string;
  onChange: (v: string) => void;
  onFocus?: () => void;
  errorLine?: number | null;
  stepLine?: number | null;
  label?: string;
  readOnly?: boolean;
}) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const lines = useMemo(() => highlightPython(value), [value]);
  const longest = useMemo(() => value.split("\n").reduce((m, l) => Math.max(m, l.length), 0), [value]);
  const rows = Math.max(lines.length, 6);

  const insert = (text: string, selectFrom?: number, selectTo?: number) => {
    const el = ta.current!;
    el.focus();
    // execCommand keeps the browser's undo history; fall back to a plain value change.
    const ok = typeof document.execCommand === "function" && document.execCommand("insertText", false, text);
    if (!ok) {
      const { selectionStart: s, selectionEnd: e } = el;
      const next = value.slice(0, s) + text + value.slice(e);
      onChange(next);
      requestAnimationFrame(() => el.setSelectionRange(s + text.length, s + text.length));
    }
    if (selectFrom !== undefined) requestAnimationFrame(() => el.setSelectionRange(selectFrom, selectTo ?? selectFrom));
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (readOnly) return;
    const el = e.currentTarget;
    const { selectionStart: s, selectionEnd: end } = el;
    const lineStart = value.lastIndexOf("\n", s - 1) + 1;
    if (e.key === "Escape") {
      el.blur();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const blockEnd = value.indexOf("\n", end - (end > s && value[end - 1] === "\n" ? 1 : 0));
      const stop = blockEnd < 0 ? value.length : blockEnd;
      const block = value.slice(lineStart, stop);
      if (s === end && !e.shiftKey) {
        const col = s - lineStart;
        insert(" ".repeat(4 - (col % 4)));
        return;
      }
      const changed = block
        .split("\n")
        .map((l) => (e.shiftKey ? l.replace(/^ {1,4}/, "") : IND + l))
        .join("\n");
      el.setSelectionRange(lineStart, stop);
      insert(changed, lineStart, lineStart + changed.length);
      return;
    }
    if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      const line = value.slice(lineStart, s);
      let indent = line.match(/^ */)![0];
      if (/:\s*(#.*)?$/.test(line)) indent += IND;
      else if (/^\s*(return|pass|break|continue|raise)\b/.test(line)) indent = indent.slice(4);
      insert("\n" + indent);
      return;
    }
    if (e.key === "Backspace" && s === end && s > lineStart) {
      const before = value.slice(lineStart, s);
      if (/^ +$/.test(before)) {
        e.preventDefault();
        const cut = before.length % 4 || 4;
        el.setSelectionRange(s - cut, s);
        insert("");
      }
    }
  };

  const width = `max(100%, ${longest + 3}ch)`;
  return (
    <div className="ed" style={{ ["--rows" as string]: rows }}>
      <div className="ed-gutter" aria-hidden>
        {Array.from({ length: rows }, (_, i) => (
          <span key={i} className={i + 1 === errorLine ? "is-err" : i + 1 === stepLine ? "is-step" : undefined}>
            {i + 1}
          </span>
        ))}
      </div>
      <div className="ed-scroll">
        <pre className="ed-hl" aria-hidden style={{ width }}>
          {lines.map((toks, li) => (
            <span key={li} className={`ed-line${li + 1 === errorLine ? " is-err" : ""}${li + 1 === stepLine ? " is-step" : ""}`}>
              {toks.length === 0
                ? "​"
                : toks.map((t, ti) =>
                    t.t === "indent" ? (
                      <span key={ti} className={`py-indent lvl${ti % 4}`}>{t.v}</span>
                    ) : (
                      <span key={ti} className={`tk-${t.t}`}>{t.v}</span>
                    ),
                  )}
            </span>
          ))}
        </pre>
        <textarea
          ref={ta}
          className="ed-input"
          style={{ width }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKey}
          onFocus={onFocus}
          readOnly={readOnly}
          aria-label={label}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          wrap="off"
          rows={rows}
          data-sfx="none"
        />
      </div>
    </div>
  );
}
