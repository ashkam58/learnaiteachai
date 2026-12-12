"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { askFrame, fillBlanks, goalMetFor, reachable, sameOutput, type VisualState } from "@/content/steps/logic";
import type {
  BlankStep,
  BugStep,
  ChoiceStep,
  ExploreStep,
  OrderStep,
  PredictStep,
  RunStep,
  SortStep,
  StepDef,
  TraceFrame,
  TraceStep,
} from "@/content/steps/types";
import { createRng, hashString } from "@/lib/rng";
import { sound } from "@/lib/audio";
import { CodeEditor } from "@/components/CodeEditor";
import { FRIENDLY_ERRORS, runPython, warmPython, type PyResult } from "@/lib/pyRunner";
import { useDragDrop } from "../useDragDrop";
import { CodeLines } from "./CodeLines";
import { initialState, NamesViz, VisualView } from "./visuals";

export interface Report {
  correct: boolean;
  /** Feedback for this particular wrong answer. */
  why?: string;
  given: string;
  /** Cards that manage their own retries say whether it was clean. */
  firstTry?: boolean;
}

export interface CardProps<S extends StepDef> {
  step: S;
  /** Solved or answer shown: lock the card. */
  done: boolean;
  /** Show the right answer. */
  reveal: boolean;
  report: (r: Report) => void;
  traces: Record<string, TraceFrame[]>;
  traceKey: (code: string) => string;
}

/** `code` and **bold** inside short texts. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((p, i) =>
        p.startsWith("`") ? <code key={i}>{p.slice(1, -1)}</code> : p.startsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>,
      )}
    </>
  );
}

const rngFor = (id: string) => createRng(hashString(id));

/* ---------- multiple choice ---------- */

export function ChoiceCard({ step, done, reveal, report }: CardProps<ChoiceStep>) {
  const [picked, setPicked] = useState<number[]>([]);
  // Authors tend to write the right answer first: show options in a fixed shuffled order per question.
  const order = useMemo(() => rngFor(step.id + step.q).shuffle(step.options.map((_, i) => i)), [step.id, step.q, step.options]);
  return (
    <div className="stack" style={{ gap: 12 }}>
      {step.code && <CodeLines code={step.code} />}
      <div className="sp-options" role="group" aria-label="Answers">
        {order.map((i) => {
          const o = step.options[i];
          const right = (done || reveal) && o.ok;
          const wrong = picked.includes(i) && !o.ok;
          return (
            <button
              key={o.t}
              type="button"
              className={`btn opt${right ? " is-right" : ""}${wrong ? " is-wrong" : ""}`}
              disabled={done || wrong}
              onClick={() => {
                setPicked([...picked, i]);
                report({ correct: !!o.ok, why: o.why, given: o.t });
              }}
            >
              <span className="mono-ish">{o.t}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- predict the output ---------- */

export function PredictCard({ step, done, reveal, report }: CardProps<PredictStep>) {
  const [val, setVal] = useState("");
  const multi = step.answer.includes("\n");
  const submit = () => {
    if (!val.trim() || done) return;
    const ok = [step.answer, ...(step.accept ?? [])].some((a) => sameOutput(val, a));
    const quoted = !ok && [step.answer].some((a) => sameOutput(val.replace(/^['"]|['"]$/g, ""), a));
    report({ correct: ok, given: val, why: quoted ? "Close! print shows text WITHOUT the quotes." : undefined });
  };
  return (
    <div className="stack" style={{ gap: 12 }}>
      <CodeLines code={step.code} />
      <div className="sp-terminal">
        <span className="sp-terminal-label">Output</span>
        {multi ? (
          <textarea
            className="sp-out-input mono"
            rows={step.answer.split("\n").length}
            value={reveal ? step.answer : val}
            readOnly={done}
            spellCheck={false}
            autoCapitalize="off"
            aria-label="What does Python print? One line per print."
            placeholder="One line per print…"
            onChange={(e) => setVal(e.target.value)}
          />
        ) : (
          <input
            className="sp-out-input mono"
            value={reveal ? step.answer : val}
            readOnly={done}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            aria-label="What does Python print?"
            placeholder="Type exactly what Python prints"
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
          />
        )}
      </div>
      {!done && (
        <button type="button" className="btn btn-blue" onClick={submit} disabled={!val.trim()}>
          Check
        </button>
      )}
    </div>
  );
}

/* ---------- fill the gaps ---------- */

export function BlankCard({ step, done, reveal, report }: CardProps<BlankStep>) {
  const [fills, setFills] = useState<(string | null)[]>(step.blanks.map(() => null));
  const [active, setActive] = useState(0);
  const shown = reveal ? step.blanks.map((b) => b.answer) : fills;
  const gaps = step.blanks.map((_, i) => (
    <button key={i} type="button" className={`blank-slot${active === i && !done ? " is-active" : ""}${shown[i] ? " is-filled" : ""}`} onClick={() => !done && setActive(i)} aria-label={`Gap ${i + 1}: ${shown[i] ?? "empty"}`}>
      {shown[i] ?? "   "}
    </button>
  ));
  const allFilled = fills.every((f) => f !== null);
  return (
    <div className="stack" style={{ gap: 12 }}>
      <CodeLines code={step.code} gaps={gaps} />
      {!done &&
        step.blanks.map((b, i) => (
          <div key={i} className="blank-chips" role="group" aria-label={`Choices for gap ${i + 1}`}>
            {step.blanks.length > 1 && <span className="muted">Gap {i + 1}:</span>}
            {b.options.map((o) => (
              <button
                key={o}
                type="button"
                className={`chip chip-pick mono${fills[i] === o ? " is-on" : ""}`}
                onClick={() => {
                  const next = [...fills];
                  next[i] = o;
                  setFills(next);
                  sound.snap();
                  const empty = next.findIndex((f) => f === null);
                  if (empty >= 0) setActive(empty);
                }}
              >
                {o}
              </button>
            ))}
          </div>
        ))}
      {!done && (
        <button
          type="button"
          className="btn btn-blue"
          disabled={!allFilled}
          onClick={() => {
            const ok = fills.every((f, i) => f === step.blanks[i].answer);
            report({ correct: ok, given: fillBlanks(step.code, fills.map((f) => f ?? "")).split("\n").join(" ⏎ ") });
          }}
        >
          Check
        </button>
      )}
    </div>
  );
}

/* ---------- Parsons: tap lines into order ---------- */

export function OrderCard({ step, done, reveal, report }: CardProps<OrderStep>) {
  const shuffled = useMemo(() => {
    const rng = rngFor(step.id);
    let s = rng.shuffle(step.lines.map((_, i) => i));
    if (s.every((v, i) => v === i)) s = [...s].reverse();
    return s;
  }, [step.id, step.lines]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [badAt, setBadAt] = useState<number | null>(null);
  const program = reveal ? step.lines.map((_, i) => i) : placed;
  const pool = shuffled.filter((i) => !program.includes(i));
  return (
    <div className="parsons">
      <div className="parsons-prog py-wrap" aria-label="Your program">
        <div className="py-code">
          {(step.given ?? []).map((g, i) => (
            <div key={`g${i}`} className="parsons-line is-given mono">
              {g}
            </div>
          ))}
          {program.map((li, k) => (
            <button
              key={li}
              type="button"
              className={`parsons-line${step.plain ? " is-plain" : " mono"}${badAt === k ? " is-bad" : ""}`}
              disabled={done}
              onClick={() => {
                setPlaced(placed.filter((x) => x !== li));
                setBadAt(null);
              }}
            >
              {step.lines[li]}
            </button>
          ))}
          {pool.length > 0 && <div className="parsons-line is-slot">tap a line below to add it here</div>}
        </div>
      </div>
      {!done && pool.length > 0 && (
        <div className="parsons-pool" role="group" aria-label="Lines to place">
          {pool.map((li) => (
            <button
              key={li}
              type="button"
              className={`parsons-line${step.plain ? " is-plain" : " mono"}`}
              onClick={() => {
                setPlaced([...placed, li]);
                setBadAt(null);
                sound.snap();
              }}
            >
              {step.lines[li].trimStart() === step.lines[li] ? step.lines[li] : <><span className="parsons-indent">{step.lines[li].match(/^\s*/)![0].replace(/ {4}/g, "→ ")}</span>{step.lines[li].trimStart()}</>}
            </button>
          ))}
        </div>
      )}
      {!done && pool.length === 0 && (
        <button
          type="button"
          className="btn btn-blue"
          onClick={() => {
            const k = placed.findIndex((li, i) => li !== i);
            setBadAt(k >= 0 ? k : null);
            report({
              correct: k < 0,
              why: k >= 0 ? `Line ${k + 1 + (step.given?.length ?? 0)} is in the wrong place. Tap a line to send it back.` : undefined,
              given: placed.map((li) => step.lines[li].trim()).join(" | "),
            });
          }}
        >
          {step.plain ? "Check the order" : "Check my program"}
        </button>
      )}
    </div>
  );
}

/* ---------- tap the buggy line ---------- */

export function BugCard({ step, done, reveal, report }: CardProps<BugStep>) {
  const [tapped, setTapped] = useState<number[]>([]);
  const tap = (n: number) => {
    if (tapped.includes(n)) return;
    setTapped([...tapped, n]);
    report({
      correct: n === step.line,
      why: n === step.line ? undefined : step.plain ? "That one checks out. Look for the claim that couldn't be true." : `Line ${n} is fine as it is. Read the others slowly, symbol by symbol.`,
      given: `line ${n}`,
    });
  };
  if (step.plain) {
    return (
      <ol className="plain-lines" aria-label="Tap the sentence that is wrong">
        {step.code.split("\n").map((line, i) => {
          const n = i + 1;
          const cls = (done || reveal) && n === step.line ? " is-bug" : tapped.includes(n) && n !== step.line ? " is-cleared" : "";
          return (
            <li key={n}>
              <button type="button" className={`plain-line${cls}`} disabled={done} onClick={() => tap(n)}>
                {line}
              </button>
            </li>
          );
        })}
      </ol>
    );
  }
  return (
    <CodeLines
      code={step.code}
      onLine={done ? undefined : tap}
      lineClass={(n) => ((done || reveal) && n === step.line ? "is-bug" : tapped.includes(n) && n !== step.line ? "is-cleared" : "")}
      label="Tap the line with the bug"
    />
  );
}

/* ---------- drag values into boxes ---------- */

export function SortCard({ step, done, report }: CardProps<SortStep>) {
  const [placed, setPlaced] = useState<Record<number, number>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const misses = useRef(0);
  const finished = useRef(false);
  const dd = useDragDrop(
    (item, zone) => {
      const i = Number(item);
      const b = Number(zone);
      if (step.items[i].b === b) {
        const next = { ...placed, [i]: b };
        setPlaced(next);
        setMsg(null);
        sound.snap();
        if (Object.keys(next).length === step.items.length && !finished.current) {
          finished.current = true;
          report({ correct: true, firstTry: misses.current === 0, given: misses.current ? `${misses.current} wrong drops` : "all first time" });
        }
      } else {
        misses.current += 1;
        sound.oops();
        setMsg(`Not quite: “${step.items[i].t}” doesn't belong in “${step.buckets[b]}”. ${step.miss ?? "Think about it once more."}`);
      }
    },
    { onMiss: () => setMsg("Let go over one of the boxes, or tap the value then tap a box.") },
  );
  return (
    <div className="stack" style={{ gap: 12 }}>
      <div className="sort-tray" aria-label="Values to sort">
        {Object.keys(placed).length < step.items.length && step.items.map((it, i) =>
          placed[i] === undefined ? (
            <span key={i} className={`token sort-token${step.plain ? " is-plain" : " mono"}${dd.selected === String(i) ? " selected" : ""}`} style={{ opacity: dd.dragging === String(i) ? 0.3 : 1 }} {...dd.bind(String(i), <span className={`sort-token${step.plain ? " is-plain" : " mono"}`}>{it.t}</span>)}>
              {it.t}
            </span>
          ) : (
            // keep the gap so the other values don't jump under the learner's finger
            <span key={i} className={`sort-token is-gone${step.plain ? " is-plain" : " mono"}`} aria-hidden>
              {it.t}
            </span>
          ),
        )}
        {Object.keys(placed).length === step.items.length && <span className="muted">All sorted!</span>}
      </div>
      <div className="sort-buckets">
        {step.buckets.map((b, bi) => (
          <div key={b} {...dd.zone(String(bi))} role="button" aria-label={`${b} box`} className={`${dd.zone(String(bi)).className} sort-bucket`}>
            <strong className="mono">{b}</strong>
            <div className="sort-in">
              {step.items.map((it, i) => (placed[i] === bi ? <span key={i} className={`sort-token is-in${step.plain ? " is-plain" : " mono"}`}>{it.t}</span> : null))}
            </div>
          </div>
        ))}
      </div>
      {msg && !done && <p className="feedback try" style={{ margin: 0 }}>{msg}</p>}
      {dd.ghost}
    </div>
  );
}

/* ---------- explore a visual until a goal is met ---------- */

export function ExploreCard({ step, done, report }: CardProps<ExploreStep>) {
  const [state, setState] = useState<VisualState>(() => initialState(step.visual));
  const moves = useRef(0);
  const [canShow, setCanShow] = useState(false);
  const finished = useRef(false);
  const change = (s: VisualState) => {
    if (done && finished.current) {
      setState(s);
      return;
    }
    setState(s);
    moves.current += 1;
    if (moves.current >= 8) setCanShow(true);
    if (!finished.current && goalMetFor(step.visual, step.goal, s)) {
      finished.current = true;
      report({ correct: true, firstTry: true, given: describe(s) });
    }
  };
  useEffect(() => {
    const t = window.setTimeout(() => setCanShow(true), 40000);
    return () => window.clearTimeout(t);
  }, []);
  const showMe = () => {
    for (const s of reachable(step.visual)) {
      if (goalMetFor(step.visual, step.goal, s)) {
        finished.current = true;
        setState(s);
        report({ correct: true, firstTry: false, given: "shown" });
        return;
      }
    }
  };
  return (
    <div className="stack" style={{ gap: 10 }}>
      <VisualView visual={step.visual} state={state} onChange={change} />
      {!done && canShow && (
        <button type="button" className="btn btn-sm btn-flat" onClick={showMe} style={{ alignSelf: "start" }}>
          Show me one answer
        </button>
      )}
    </div>
  );
}

function describe(s: VisualState): string {
  if (s.kind === "dots") return `n=${s.n}, d=${s.d}`;
  if (s.kind === "slice") return `[${s.start}:${s.stop}]`;
  if (s.kind === "range") return `range(${s.start}, ${s.stop}, ${s.step})`;
  if (s.kind === "threshold") return `threshold ${s.t}`;
  if (s.kind === "nextword") return s.text.slice(-120);
  return `${s.value}`;
}

/* ---------- step through real Python, line by line ---------- */

export function TraceCard({ step, done, report, traces, traceKey }: CardProps<TraceStep>) {
  const frames = traces[traceKey(step.code)] ?? [];
  const askAt = step.ask ? askFrame(frames, step.ask) : -1;
  const [i, setI] = useState(0);
  const [answered, setAnswered] = useState(!step.ask);
  const [guess, setGuess] = useState("");
  const [misses, setMisses] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const finished = useRef(false);
  const blocked = i === askAt && !answered;
  const last = frames.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (blocked || i >= last) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setI((x) => x + 1), 900);
    return () => window.clearTimeout(t);
  }, [playing, i, blocked, last]);

  useEffect(() => {
    if (i === last && answered && !finished.current && frames.length) {
      finished.current = true;
      report({ correct: true, firstTry: misses === 0, given: step.ask ? `${step.ask.name} after ${misses} misses` : "stepped through" });
    }
  }, [i, last, answered, misses, report, step.ask, frames.length]);

  if (!frames.length) return <p className="feedback show">This step-through is still being recorded.</p>;
  const f = frames[i];
  const prev = i > 0 ? frames[i - 1] : null;
  const hide = blocked ? step.ask!.name : undefined;
  const checkGuess = () => {
    const want = f.vars[step.ask!.name];
    if (sameOutput(guess.replace(/^['"]|['"]$/g, ""), want.replace(/^['"]|['"]$/g, ""))) {
      setAnswered(true);
      setMsg(null);
      sound.correct(2);
    } else {
      sound.oops();
      const m = misses + 1;
      setMisses(m);
      if (m >= 2) {
        setAnswered(true);
        setMsg(`It's ${want}. Step back a few lines and watch it change.`);
      } else setMsg("Not quite. Go back a step or two and follow the value line by line.");
    }
  };

  return (
    <div className="sp-trace">
      <CodeLines code={step.code} current={f.end ? null : f.line} label="Program, with the next line to run marked" />
      <div className="row trace-controls">
        <button type="button" className="btn btn-sm" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0} aria-label="Back one step">
          ◀ Back
        </button>
        <button type="button" className="btn btn-sm btn-blue" onClick={() => setI(Math.min(last, i + 1))} disabled={i >= last || blocked} aria-label="Run the next line">
          Next line ▶
        </button>
        <button type="button" className="btn btn-sm btn-flat" onClick={() => setPlaying(!playing)} disabled={i >= last || blocked}>
          {playing ? "Pause" : "Play"}
        </button>
        <span className="muted" style={{ marginLeft: "auto", fontSize: "0.9rem" }}>
          {f.end ? "Finished" : `Step ${i + 1} of ${last}`}
        </span>
      </div>
      <p className="trace-where">{f.end ? "The program has finished. These are the final values." : `Line ${f.line} is about to run. Values so far:`}</p>
      <div className="trace-grid">
        {step.view === "names" ? (
          <NamesViz frames={frames} at={i} hide={hide} />
        ) : (
          <table className="trace-vars">
            <thead>
              <tr>
                <th>name</th>
                <th>value</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(f.vars).length === 0 && (
                <tr>
                  <td colSpan={2} className="muted">
                    nothing yet
                  </td>
                </tr>
              )}
              {Object.entries(f.vars).map(([k, v]) => (
                <tr key={k} className={prev && prev.vars[k] !== v ? "is-changed" : ""}>
                  <td className="mono">{k}</td>
                  <td className="mono">{k === hide ? "?" : v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div>
          <span className="code-out-label">Printed</span>
          <pre className="code-printed">{f.out || " "}</pre>
        </div>
      </div>
      {blocked && !done && (
        <div className="sp-ask">
          <label>
            <strong>
              Your turn: what is <code>{step.ask!.name}</code> now?
            </strong>
            <input className="sp-out-input mono" value={guess} onChange={(e) => setGuess(e.target.value)} onKeyDown={(e) => e.key === "Enter" && guess.trim() && checkGuess()} autoComplete="off" spellCheck={false} />
          </label>
          <button type="button" className="btn btn-blue" disabled={!guess.trim()} onClick={checkGuess}>
            Check
          </button>
        </div>
      )}
      {msg && <p className={`feedback ${answered ? "show" : "try"}`} style={{ margin: 0 }}>{msg}</p>}
      {!blocked && i < last && !done && <p className="muted" style={{ margin: 0, fontSize: "0.92rem" }}>Keep pressing Next line to the end.</p>}
    </div>
  );
}

/* ---------- write and run real Python ---------- */

export function RunCard({ step, done, report }: CardProps<RunStep>) {
  const [code, setCode] = useState(step.starter);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [res, setRes] = useState<PyResult | null>(null);
  const [fails, setFails] = useState(0);
  const finished = useRef(false);
  useEffect(() => warmPython(), []);
  const check = async () => {
    setBusy(true);
    setStatus("Starting Python…");
    const r = await runPython(code, { checks: step.checks, onStatus: setStatus });
    setBusy(false);
    setStatus("");
    setRes(r);
    const pass = r.ok && r.checks.length > 0 && r.checks.every((c) => c.pass);
    if (pass && !finished.current) {
      finished.current = true;
      report({ correct: true, firstTry: fails === 0, given: code });
    } else if (!pass) {
      sound.oops();
      setFails(fails + 1);
    }
  };
  return (
    <div className="stack" style={{ gap: 10 }}>
      <CodeEditor value={code} onChange={setCode} errorLine={res && !res.ok ? res.line : null} readOnly={done} label="Your Python code" />
      {!done && (
        <div className="row">
          <button type="button" className="btn btn-blue" onClick={check} disabled={busy}>
            {busy ? "Running…" : "▶ Run and check"}
          </button>
          {fails >= 1 && (
            <button type="button" className="btn btn-flat btn-sm" onClick={() => setCode(step.solution)}>
              Show an answer
            </button>
          )}
          {status && <span className="muted">{status}</span>}
        </div>
      )}
      {fails >= 1 && !done && <p className="feedback try" style={{ margin: 0 }}>Hint: <Rich text={step.hint} /></p>}
      {res && (
        <div className="code-out">
          {res.out && <pre className="code-printed">{res.out}</pre>}
          {!res.ok && res.error && (
            <p className="code-err">
              {res.error}
              {res.kind && FRIENDLY_ERRORS[res.kind] ? ` ${FRIENDLY_ERRORS[res.kind]}` : ""}
            </p>
          )}
          {res.ok && (
            <ul className="code-checks">
              {res.checks.map((c) => (
                <li key={c.label} className={c.pass ? "is-pass" : "is-fail"}>
                  {c.pass ? "✓" : "✗"} {c.label}
                  {!c.pass && c.msg ? <div className="code-check-msg">{c.msg}</div> : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
