"use client";

import { useEffect, useRef, useState } from "react";
import { CodeEditor } from "./CodeEditor";
import { PyCode } from "./PyCode";
import { sound } from "@/lib/audio";
import { burst, confetti } from "@/lib/fx";
import { useProgress } from "@/lib/store";
import { syncAttempt } from "@/lib/sync";
import { track } from "@/lib/track";
import { FRIENDLY_ERRORS, runPython, warmPython, type PyResult } from "@/lib/pyRunner";
import type { Exercise } from "@/content/exercises/types";

const SOLVED_KEY = "learnfun-code-solved";
const HEAVY = /^\s*(?:import|from)\s+(pandas|sklearn|matplotlib|scipy)\b/m;

function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith("`") ? <code key={i}>{part.slice(1, -1)}</code> : <span key={i}>{part}</span>,
      )}
    </>
  );
}

export function solvedExercises(): string[] {
  try {
    return JSON.parse(localStorage.getItem(SOLVED_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function CodeExercise({ ex }: { ex: Exercise }) {
  const draftKey = `learnfun-code:${ex.lesson}`;
  const [code, setCode] = useState(ex.starter);
  const [busy, setBusy] = useState<null | "run" | "check" | "trace">(null);
  const [status, setStatus] = useState("");
  const [res, setRes] = useState<PyResult | null>(null);
  const [mode, setMode] = useState<"run" | "check" | "trace" | null>(null);
  const [step, setStep] = useState(0);
  const [hints, setHints] = useState(0);
  const [fails, setFails] = useState(0);
  const [showSol, setShowSol] = useState(false);
  const [solved, setSolved] = useState(false);
  const started = useRef(Date.now());
  const addXp = useProgress((s) => s.addXp);

  // restore the learner's draft and solved state (client only, after hydration)
  useEffect(() => {
    try {
      const draft = localStorage.getItem(draftKey);
      if (draft) setCode(draft);
    } catch {
      /* private mode */
    }
    setSolved(solvedExercises().includes(ex.lesson));
  }, [draftKey, ex.lesson]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        if (code === ex.starter) localStorage.removeItem(draftKey);
        else localStorage.setItem(draftKey, code);
      } catch {
        /* storage full or blocked */
      }
    }, 400);
    return () => clearTimeout(t);
  }, [code, draftKey, ex.starter]);

  const go = async (m: "run" | "check" | "trace") => {
    if (busy) return;
    setBusy(m);
    setMode(m);
    setStatus("Running…");
    setStep(0);
    const heavy = HEAVY.test(code) || ex.checks.some((c) => HEAVY.test(c.code));
    const r = await runPython(code, {
      checks: m === "check" ? ex.checks : [],
      trace: m === "trace",
      timeoutMs: heavy ? 40_000 : 12_000,
      onStatus: setStatus,
    });
    setRes(r);
    setBusy(null);
    setStatus("");
    if (m === "check") {
      const pass = r.ok && r.checks.length > 0 && r.checks.every((c) => c.pass);
      track({ k: "exercise", i: `lesson:${ex.lesson}`, ok: pass ? 1 : 0, t: fails + 1 });
      syncAttempt({
        lab: `lesson:${ex.lesson}`,
        qid: `${ex.lesson}#code`,
        concept: "code",
        correct: pass,
        tries: fails + 1,
        hint: hints > 0,
        given: code.slice(0, 300),
        expected: "all checks pass",
        prompt: ex.title,
        ms: Date.now() - started.current,
      });
      if (pass) {
        sound.levelUp();
        confetti();
        burst("IT WORKS!", "mint");
        const done = solvedExercises();
        if (!done.includes(ex.lesson)) {
          addXp(30);
          try {
            localStorage.setItem(SOLVED_KEY, JSON.stringify([...done, ex.lesson]));
          } catch {
            /* ignore */
          }
        }
        setSolved(true);
      } else {
        sound.oops();
        setFails((f) => f + 1);
      }
    } else if (!r.ok) sound.oops();
  };

  const steps = mode === "trace" && res?.steps ? res.steps : null;
  const cur = steps?.[Math.min(step, steps.length - 1)];
  const prev = steps && step > 0 ? steps[step - 1] : undefined;
  const canSeeSolution = fails >= 1 || hints >= ex.hints.length;
  const passed = mode === "check" && res?.ok && res.checks.length > 0 && res.checks.every((c) => c.pass);

  return (
    <section className="code-ex" aria-labelledby={`code-ex-${ex.lesson}`}>
      <div className="code-ex-head">
        <p className="eyebrow" style={{ margin: 0 }}>Code it yourself · real Python, runs in your browser</p>
        <h3 id={`code-ex-${ex.lesson}`} style={{ margin: "4px 0 6px" }}>
          {ex.title} {solved && <span className="chip chip-mint">solved ✓</span>}
        </h3>
        <p style={{ margin: 0 }}>
          <Inline text={ex.task} />
        </p>
      </div>

      <CodeEditor
        value={code}
        onChange={setCode}
        onFocus={warmPython}
        errorLine={res && !res.ok && mode !== "trace" ? res.line : null}
        stepLine={cur?.line ?? null}
      />
      <p className="muted ed-help">Tab indents · Enter keeps the indent · Esc leaves the editor · your draft saves on this device</p>

      <div className="row code-ex-actions">
        <button type="button" className="btn" onClick={() => go("run")} disabled={!!busy} data-sfx="none">
          ▶ Run
        </button>
        <button type="button" className="btn btn-mint" onClick={() => go("check")} disabled={!!busy} data-sfx="none">
          ✓ Check my answer
        </button>
        <button type="button" className="btn btn-yellow" onClick={() => go("trace")} disabled={!!busy} data-sfx="none" title="Watch your code run one line at a time">
          👣 Step through
        </button>
        <button type="button" className="btn" onClick={() => setHints((h) => Math.min(h + 1, ex.hints.length))} disabled={hints >= ex.hints.length}>
          💡 Hint {hints < ex.hints.length ? `(${ex.hints.length - hints} left)` : ""}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setCode(ex.starter);
            setRes(null);
            setMode(null);
          }}
        >
          ↺ Start over
        </button>
      </div>

      <div aria-live="polite">
        {busy && <p className="code-status">{status || "Running…"}</p>}
      </div>

      {hints > 0 && (
        <ol className="code-hints">
          {ex.hints.slice(0, hints).map((h, i) => (
            <li key={i}>
              <Inline text={h} />
            </li>
          ))}
        </ol>
      )}

      {res && !busy && (
        <div className="code-out" role="region" aria-label="Result">
          {!res.ok && (
            <div className="code-err">
              <p style={{ margin: 0 }}>
                <b>{res.timedOut ? "Stopped" : `Error${res.line ? ` on line ${res.line}` : ""}`}:</b> <span className="mono">{res.error}</span>
              </p>
              {res.kind && FRIENDLY_ERRORS[res.kind] && <p style={{ margin: "6px 0 0" }}>{FRIENDLY_ERRORS[res.kind]}</p>}
            </div>
          )}

          {mode !== "trace" && (
            <>
              <p className="code-out-label">Output</p>
              <pre className="code-printed">{res.out || (res.ok ? "(nothing printed: add print(...) to see values)" : "")}</pre>
              {res.images.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} className="code-fig" src={`data:image/png;base64,${src}`} alt={`Chart ${i + 1} made by your code`} />
              ))}
            </>
          )}

          {mode === "check" && res.ok && (
            <ul className="code-checks">
              {res.checks.map((c, i) => (
                <li key={i} className={c.pass ? "is-pass" : "is-fail"}>
                  <span aria-hidden>{c.pass ? "✓" : "✗"}</span> <b>{c.label}</b>
                  {!c.pass && c.msg && <div className="code-check-msg">{c.msg}</div>}
                </li>
              ))}
            </ul>
          )}
          {passed && <p className="feedback good">All checks pass. +30 XP the first time. Now try changing it: can you break it on purpose, then fix it?</p>}

          {steps && steps.length > 0 && cur && (
            <div className="trace">
              <div className="row trace-controls">
                <button type="button" className="btn btn-sm" onClick={() => setStep(0)} disabled={step === 0} aria-label="First step">⏮</button>
                <button type="button" className="btn btn-sm" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} aria-label="Previous step">◀</button>
                <input
                  type="range"
                  min={0}
                  max={steps.length - 1}
                  value={step}
                  onChange={(e) => setStep(Number(e.target.value))}
                  aria-label={`Step ${step + 1} of ${steps.length}`}
                  style={{ flex: 1 }}
                />
                <button type="button" className="btn btn-sm" onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))} disabled={step >= steps.length - 1} aria-label="Next step">▶</button>
                <button type="button" className="btn btn-sm" onClick={() => setStep(steps.length - 1)} disabled={step >= steps.length - 1} aria-label="Last step">⏭</button>
              </div>
              <p className="trace-where">
                Step {step + 1} of {steps.length}
                {res.truncated && step === steps.length - 1 ? " (stopped recording here)" : ""} · {cur.ret !== undefined ? <>returning <b className="mono">{cur.ret}</b> from</> : <>next to run: <b>line {cur.line}</b> in</>}{" "}
                <b className="mono">{cur.fn === "<module>" ? "main program" : `${cur.fn}()`}</b>
              </p>
              <div className="trace-grid">
                <div>
                  <p className="code-out-label">Variables</p>
                  {Object.keys(cur.vars).length === 0 ? (
                    <p className="muted" style={{ margin: 0 }}>None yet.</p>
                  ) : (
                    <table className="trace-vars">
                      <tbody>
                        {Object.entries(cur.vars).map(([k, v]) => (
                          <tr key={k} className={prev && prev.fn === cur.fn && prev.vars[k] !== v ? "is-changed" : undefined}>
                            <th scope="row" className="mono">{k}</th>
                            <td className="mono">{v}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
                <div>
                  <p className="code-out-label">Printed so far</p>
                  <pre className="code-printed">{cur.out || " "}</pre>
                </div>
              </div>
              <p className="muted" style={{ marginBottom: 0 }}>The yellow line in the editor runs next. Yellow rows are variables that just changed.</p>
            </div>
          )}
        </div>
      )}

      {canSeeSolution && (
        <details className="code-sol" open={showSol} onToggle={(e) => setShowSol((e.target as HTMLDetailsElement).open)}>
          <summary>Show one possible answer</summary>
          <p className="muted">Read it, close it, then type your own version from memory. Copying won&apos;t make it stick.</p>
          <PyCode src={ex.solution} label="One possible answer" />
        </details>
      )}
    </section>
  );
}
