"use client";

import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { charTypes, type Tok } from "@/lib/pyHighlight";
import { sound } from "@/lib/audio";
import { burst, confetti } from "@/lib/fx";
import { useProgress } from "@/lib/store";

const PITCH: Partial<Record<Tok, number>> = { kw: 0.9, const: 0.85, builtin: 0.7, fn: 0.8, cls: 0.8, call: 0.65, num: 0.75, str: 0.55, op: 0.3, comment: 0.2, self: 0.6 };
const XP_KEY = "learnfun-typed";

/**
 * Type real Python, character by character. Strict: a wrong key doesn't move on, so every line ends
 * up correct. Indentation is visible (· for each space still to type); Tab types 4 spaces; Enter can
 * auto-indent the next line for beginners.
 */
export function TypePractice({ id, code, output, title = "Type it yourself" }: { id: string; code: string; output?: string; title?: string }) {
  const clean = useMemo(() => code.replace(/\r/g, "").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").trim(), [code]);
  const chars = useMemo(() => charTypes(clean), [clean]);
  // Typing state lives in a ref so keys that arrive faster than React re-renders are never misjudged.
  const st = useRef({ pos: 0, errors: 0, combo: 0, best: 0, startedAt: null as number | null, endedAt: null as number | null });
  const [, rerender] = useReducer((x: number) => x + 1, 0);
  const [flash, setFlash] = useState(0);
  const [hint, setHint] = useState("");
  const [autoIndent, setAutoIndent] = useState(true);
  const [focused, setFocused] = useState(false);
  const [ran, setRan] = useState(0);
  const [now, setNow] = useState(Date.now());
  const box = useRef<HTMLTextAreaElement>(null);
  const addXp = useProgress((s) => s.addXp);
  const { pos, errors, combo, best, startedAt, endedAt } = st.current;
  const done = pos >= chars.length;
  const linesTotal = clean.split("\n").length;
  const lineNow = clean.slice(0, pos).split("\n").length;

  useEffect(() => {
    if (!startedAt || done) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [startedAt, done]);

  // Keep the cursor visible on long lines (phones especially) without scrolling the page.
  const screen = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const wrap = screen.current;
    const cur = wrap?.querySelector<HTMLElement>(".tp-cur");
    if (!wrap || !cur) return;
    const left = cur.offsetLeft - wrap.scrollLeft;
    if (left > wrap.clientWidth - 60) wrap.scrollLeft = cur.offsetLeft - wrap.clientWidth / 2;
    else if (left < 40) wrap.scrollLeft = Math.max(0, cur.offsetLeft - 80);
  }, [pos]);

  const lineTextBefore = (p: number) => {
    let k = p - 1;
    let out = "";
    while (k >= 0 && chars[k].ch !== "\n") out = chars[k--].ch + out;
    return out;
  };
  const atLineStart = (p: number) => p === 0 || chars[p - 1]?.ch === "\n" || /^ +$/.test(lineTextBefore(p));

  const finish = () => {
    st.current.endedAt = Date.now();
    sound.levelUp();
    confetti();
    burst("CODE TYPED!", "mint");
    try {
      const doneIds: string[] = JSON.parse(localStorage.getItem(XP_KEY) ?? "[]");
      if (!doneIds.includes(id)) {
        localStorage.setItem(XP_KEY, JSON.stringify([...doneIds, id]));
        addXp(10);
      }
    } catch {
      /* no storage: no XP */
    }
  };

  const begin = () => {
    if (!st.current.startedAt) st.current.startedAt = Date.now();
  };

  const advance = (n: number, autoSkip: boolean) => {
    const s0 = st.current;
    let p = s0.pos + n;
    if (autoSkip && autoIndent) while (p < chars.length && chars[p].ch === " " && atLineStart(p)) p++;
    s0.pos = p;
    s0.combo += n;
    if (s0.combo > s0.best) s0.best = s0.combo;
    if (s0.combo > 0 && s0.combo % 25 < n) burst(`COMBO ${s0.combo - (s0.combo % 25)}!`, "yellow");
    setHint("");
    if (p >= chars.length) finish();
    rerender();
  };

  const miss = (msg: string) => {
    st.current.errors += 1;
    st.current.combo = 0;
    setFlash((f) => f + 1);
    setHint(msg);
    sound.oops();
    rerender();
  };

  const type = (typed: string) => {
    const p = st.current.pos;
    if (p >= chars.length) return;
    begin();
    const exp = chars[p];
    if (typed === exp.ch) {
      sound.note(PITCH[exp.t] ?? 0.45, 0.25);
      advance(1, false);
      return;
    }
    if (exp.ch === "\n") return miss("End of line: press Enter to start the next line.");
    if (exp.ch === " " && atLineStart(p)) return miss("This line is indented: type the spaces first (Tab types 4).");
    if (exp.ch === " ") return miss("A space comes next.");
    miss(`Next character is “${exp.ch}”.`);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const p = st.current.pos;
    if (e.key === "Enter") {
      e.preventDefault();
      if (p >= chars.length) return;
      begin();
      if (chars[p].ch === "\n") {
        sound.kalimba(clean.slice(0, p).split("\n").length + 2);
        advance(1, true);
      } else miss(chars[p].ch === " " ? "Not yet: finish this line's indentation first." : "Not the end of the line yet.");
    } else if (e.key === "Tab") {
      e.preventDefault();
      if (p >= chars.length) return;
      begin();
      let n = 0;
      while (n < 4 && chars[p + n]?.ch === " ") n++;
      if (n > 0) {
        sound.note(0.4, 0.3);
        advance(n, false);
      } else miss("No indentation needed here.");
    } else if (e.key === "Backspace") {
      e.preventDefault();
    }
  };

  const onInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const ta = e.currentTarget;
    const data = ta.value;
    ta.value = "";
    for (const ch of data) {
      if (ch === "\n") continue; // Enter is handled in keydown
      type(ch === "\u00a0" ? " " : ch);
    }
  };

  const restart = () => {
    st.current = { pos: 0, errors: 0, combo: 0, best: 0, startedAt: null, endedAt: null };
    setHint("");
    setRan(0);
    rerender();
    box.current?.focus();
  };

  const elapsed = ((endedAt ?? now) - (startedAt ?? now)) / 60000;
  const correct = done ? chars.length : pos;
  const wpm = startedAt && (done ? elapsed > 0 : elapsed > 0.02) ? Math.round(correct / 5 / elapsed) : 0;
  const accuracy = correct + errors ? Math.round((correct / (correct + errors)) * 100) : 100;

  const runOutput = async () => {
    if (!output) return;
    const n = output.split("\n").length;
    for (let k = 1; k <= n; k++) {
      setRan(k);
      sound.kalimba(k + 3);
      await new Promise((r) => setTimeout(r, 350));
    }
  };

  // render lines
  const rendered: React.ReactNode[] = [];
  let line: React.ReactNode[] = [];
  let lead = true;
  chars.forEach((c, i) => {
    if (c.ch === "\n") {
      const isCur = i === pos;
      line.push(<span key={isCur ? `n${i}-${flash}` : i} className={`tp-nl${isCur ? " tp-cur" : ""}${isCur && flash ? " tp-bad" : ""}`}>{isCur ? "⏎" : " "}</span>);
      rendered.push(<div key={`l${i}`} className="tp-line">{line}</div>);
      line = [];
      lead = true;
      return;
    }
    if (c.ch !== " ") lead = false;
    const state = i < pos ? "tp-done" : i === pos ? "tp-cur" : "tp-todo";
    const showDot = c.ch === " " && lead && i >= pos;
    line.push(
      <span key={i === pos ? `c${i}-${flash}` : i} className={`${state} tk-${c.t}${lead && c.ch === " " ? " tp-ind" : ""}${i === pos && flash ? " tp-bad" : ""}`}>
        {showDot ? "·" : c.ch}
      </span>,
    );
  });
  rendered.push(<div key="last" className="tp-line">{line}{done && <span className="tp-cur-end" />}</div>);

  return (
    <section className="panel tp" aria-label={title}>
      <div className="row" style={{ justifyContent: "space-between", marginBottom: 8 }}>
        <div className="row" style={{ gap: 8 }}>
          <span className="chip chip-yellow display" style={{ fontSize: "1.05rem", letterSpacing: "0.05em" }}>TYPE</span>
          <h3 style={{ margin: 0 }}>{title}</h3>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <span className="stat">WPM <b>{wpm}</b></span>
          <span className="stat">accuracy <b>{accuracy}%</b></span>
          <span className="stat">combo <b>{combo}</b></span>
          <span className="stat">line <b>{Math.min(lineNow, linesTotal)}/{linesTotal}</b></span>
        </div>
      </div>
      <div className="row" style={{ marginBottom: 8, gap: 10 }}>
        <label className="toggle-row" style={{ gap: 8, minHeight: 40 }}>
          <input type="checkbox" className="switch" checked={autoIndent} onChange={(e) => setAutoIndent(e.target.checked)} /> auto-indent after Enter
        </label>
        <span className="muted" style={{ fontSize: "0.9rem" }}>
          {autoIndent ? "Beginner mode: Enter jumps over the indentation." : "Pro mode: type the indentation yourself (Tab = 4 spaces)."}
        </span>
      </div>
      <div className="tp-screen" onClick={() => box.current?.focus()}>
        <div className="py-code tp-code" aria-hidden ref={screen}>
          {rendered}
        </div>
        {!focused && !done && (
          <button type="button" className="tp-overlay" onClick={() => box.current?.focus()}>
            ⌨ Click here and start typing
          </button>
        )}
        <textarea
          ref={box}
          className="tp-input"
          aria-label={`Type the code. Line ${lineNow} of ${linesTotal}.`}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          onKeyDown={onKeyDown}
          onInput={onInput}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </div>
      <p className={`feedback ${hint ? "try" : "show"}`} role="status" aria-live="polite" style={{ margin: "10px 0 0" }}>
        {done ? `Done! ${wpm} words per minute, ${accuracy}% accuracy, best combo ${best}.` : hint || "Colours show what each piece is: pink keywords, mint strings, yellow numbers. Dots are spaces you still need to type."}
      </p>
      <div className="row" style={{ marginTop: 10 }}>
        <button type="button" className="btn btn-sm" onClick={restart}>↺ Start again</button>
        {done && output && (
          <button type="button" className="btn btn-sm btn-pink" onClick={runOutput}>▶ Run it</button>
        )}
      </div>
      {ran > 0 && output && (
        <pre className="tp-term" aria-label="Program output">
          <span className="muted">$ python lesson.py</span>
          {"\n"}
          {output.split("\n").slice(0, ran).join("\n")}
        </pre>
      )}
      <div className="py-legend" aria-hidden>
        <span className="tk-kw">keyword</span>
        <span className="tk-builtin">built-in</span>
        <span className="tk-str">&quot;string&quot;</span>
        <span className="tk-num">42</span>
        <span className="tk-fn">function_name</span>
        <span className="tk-comment"># comment</span>
        <span className="tk-const">True / None</span>
      </div>
    </section>
  );
}
