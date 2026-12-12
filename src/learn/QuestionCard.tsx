"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChoiceStep, NumberStep, OrderStep, Question, RoundKind, Step } from "@/practice/types";
import { close, fmt, parseNumber } from "@/practice/helpers";
import { CONCEPTS } from "@/practice";
import { useProgress } from "@/lib/store";
import { itemOf, track } from "@/lib/track";
import { sound } from "@/lib/audio";
import { burst, praiseWord } from "@/lib/fx";
import { canSpeak, speak, stopSpeaking } from "@/lib/voice";
import { IconArrow, IconSpeak } from "@/components/Icons";

export interface QuestionResult {
  correct: boolean;
  tries: number;
  hint: boolean;
}

const LEVEL_NAME = { 1: "Easy", 2: "Medium", 3: "Hard" } as const;
const NUDGES = ["Interesting! Let's investigate.", "A little bug in our logic. Try again!", "Close. Try another strategy.", "Hmm, check that step once more."];

function answerText(step: Step): string {
  if (step.kind === "choice") return step.options[step.answer];
  if (step.kind === "number") return fmt(step.answer) + (step.unit && step.unit !== "₹" ? step.unit : "");
  return step.answer.join(" → ");
}

/**
 * One question, checked step by step. First miss: a targeted nudge and the hint.
 * Second miss: the worked answer, and the idea goes into the review queue.
 */
export function QuestionCard({
  q,
  round,
  streak,
  onDone,
}: {
  q: Question;
  round: RoundKind;
  streak: number;
  onDone: (r: QuestionResult) => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [tries, setTries] = useState(0); // misses on the current step
  const [maxTries, setMaxTries] = useState(1);
  const [allRight, setAllRight] = useState(true);
  const [hint, setHint] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "good" | "try" | "show"; text: string } | null>(null);
  const [finished, setFinished] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [given, setGiven] = useState<string[]>([]);
  const trap = useRef<string | undefined>(undefined);
  const wrongTries = useRef<string[]>([]);
  const started = useRef(Date.now());
  const recordAttempt = useProgress((s) => s.recordAttempt);
  const addXp = useProgress((s) => s.addXp);
  const narrate = useProgress((s) => s.settings.narrate);
  const nextBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (narrate) speak(q.prompt);
    return () => stopSpeaking();
  }, [q.id, narrate, q.prompt]);

  useEffect(() => {
    if (finished) nextBtn.current?.focus();
  }, [finished]);

  const step = q.steps[stepIdx];

  const advance = (wasRight: boolean, givenText: string) => {
    // keep wrong tries so teachers can see the misconception, e.g. "3 ✗ → 2"
    const stepGiven = wrongTries.current.length ? `${wrongTries.current.map((w) => `${w} ✗`).join(", ")} → ${givenText}` : givenText;
    wrongTries.current = [];
    const nextGiven = [...given, stepGiven];
    setGiven(nextGiven);
    const right = allRight && wasRight;
    setAllRight(right);
    const tryCount = Math.max(maxTries, tries + 1);
    setMaxTries(tryCount);
    if (stepIdx + 1 < q.steps.length) {
      setStepIdx(stepIdx + 1);
      setTries(0);
      return;
    }
    // question complete
    setFinished(true);
    if (!right) setShowSolution(true);
    const xp = right ? (tryCount === 1 ? 10 : 5) : 0;
    if (xp) addXp(xp);
    if (right) {
      burst(tryCount === 1 ? praiseWord(streak) : "GOT IT!", tryCount === 1 ? "yellow" : "mint");
    }
    track({ k: "answer", i: itemOf(String(q.lab)), c: q.gen, ok: right ? 1 : 0, t: tryCount, r: round });
    recordAttempt({
      qid: q.id,
      gen: q.gen,
      lab: q.lab,
      concept: q.concept,
      level: q.level,
      round,
      prompt: q.prompt,
      given: nextGiven.join(" | "),
      expected: q.steps.map(answerText).join(" | "),
      correct: right,
      tries: tryCount,
      hint,
      trap: trap.current,
      ms: Date.now() - started.current,
      at: Date.now(),
    });
  };

  const onRight = (givenText: string) => {
    sound.correct(Math.min(streak + 1 + stepIdx, 6));
    setFeedback({ tone: "good", text: stepIdx + 1 < q.steps.length ? "Yes! On to the next step." : tries === 0 ? "Exactly right." : "That's it. Nice recovery." });
    advance(true, givenText);
  };

  const onWrong = (why: string | undefined, givenText: string) => {
    sound.oops();
    if (tries === 0) wrongTries.current.push(givenText);
    if (why) trap.current ??= why;
    if (tries === 0) {
      setTries(1);
      setHint(true);
      setFeedback({ tone: "try", text: `${why ?? NUDGES[(q.id.length + stepIdx) % NUDGES.length]} Hint: ${q.hint}` });
    } else {
      setFeedback({ tone: "show", text: `The answer is ${answerText(step)}. ${why ?? ""}` });
      setTries(2);
      advance(false, givenText);
    }
  };

  return (
    <article className="panel q-card" aria-labelledby={`q-${q.id}`}>
      <div className="q-meta">
        <span className={`chip ${q.level === 1 ? "chip-mint" : q.level === 2 ? "chip-yellow" : "chip-pink"}`}>{LEVEL_NAME[q.level]}</span>
        <span className="chip">{CONCEPTS[q.concept] ?? (String(q.lab).startsWith("lesson:") ? "Lesson quiz" : q.concept)}</span>
        {q.steps.length > 1 && <span className="chip chip-blue">{q.steps.length} steps</span>}
        {canSpeak() && (
          <button type="button" className="btn btn-sm btn-flat" onClick={() => speak(q.prompt)} data-sfx="none" style={{ marginLeft: "auto" }}>
            <IconSpeak size={20} /> Read to me
          </button>
        )}
      </div>
      <p id={`q-${q.id}`} className="q-prompt">
        {q.prompt}
      </p>
      {q.code && <pre className="q-code">{q.code}</pre>}

      {q.steps.map((s, i) => {
        if (i > stepIdx) return null;
        const active = i === stepIdx && !finished;
        return (
          <div key={i} className="q-step">
            {s.prompt && <div className="step-prompt">{s.prompt}</div>}
            {active ? (
              <StepInput key={`${q.id}-${i}`} step={s} tries={tries} onRight={onRight} onWrong={onWrong} />
            ) : (
              <p style={{ margin: 0, fontWeight: 700 }}>
                <span className="chip chip-mint">✓</span>&nbsp; {answerText(s)}
              </p>
            )}
          </div>
        );
      })}

      {feedback && (
        <div className={`feedback ${feedback.tone}`} role="status" aria-live="polite">
          {feedback.text}
        </div>
      )}

      {!finished && !hint && (
        <button type="button" className="btn btn-sm btn-flat" style={{ marginTop: 10 }} onClick={() => { setHint(true); setFeedback({ tone: "try", text: `Hint: ${q.hint}` }); }}>
          💡 Show a hint
        </button>
      )}

      {finished && (
        <div style={{ marginTop: 14 }}>
          {!showSolution ? (
            <button type="button" className="btn btn-sm btn-flat" onClick={() => setShowSolution(true)}>
              See the worked solution
            </button>
          ) : (
            <div className="feedback show">
              <strong>Worked solution</strong>
              <ol className="solution">
                {q.solution.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ol>
              {!allRight && <p style={{ margin: "8px 0 0" }}>This idea will come back in your review in a day, with new numbers.</p>}
            </div>
          )}
          <div className="row" style={{ marginTop: 14, justifyContent: "flex-end" }}>
            <button ref={nextBtn} type="button" className="btn btn-blue btn-lg" onClick={() => onDone({ correct: allRight, tries: maxTries, hint })}>
              Next <IconArrow />
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

function StepInput({
  step,
  tries,
  onRight,
  onWrong,
}: {
  step: Step;
  tries: number;
  onRight: (given: string) => void;
  onWrong: (why: string | undefined, given: string) => void;
}) {
  if (step.kind === "choice") return <ChoiceInput step={step} tries={tries} onRight={onRight} onWrong={onWrong} />;
  if (step.kind === "number") return <NumberInput step={step} onRight={onRight} onWrong={onWrong} />;
  return <OrderInput step={step} onRight={onRight} onWrong={onWrong} />;
}

function ChoiceInput({ step, tries, onRight, onWrong }: { step: ChoiceStep; tries: number; onRight: (g: string) => void; onWrong: (w: string | undefined, g: string) => void }) {
  const [wrong, setWrong] = useState<number[]>([]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea")) return;
      const n = Number(e.key);
      if (n >= 1 && n <= step.options.length) pick(n - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const pick = (i: number) => {
    if (wrong.includes(i)) return;
    if (i === step.answer) onRight(step.options[i]);
    else {
      setWrong([...wrong, i]);
      onWrong(step.why?.[i], step.options[i]);
    }
  };
  return (
    <div className="options" role="group" aria-label="Choose an answer">
      {step.options.map((o, i) => (
        <button
          key={i}
          type="button"
          className={`btn opt${wrong.includes(i) ? " is-wrong" : ""}`}
          aria-disabled={wrong.includes(i)}
          onClick={() => pick(i)}
          data-sfx="none"
        >
          <span className="chip" aria-hidden style={{ flex: "none" }}>
            {i + 1}
          </span>
          <span style={{ whiteSpace: "pre-wrap" }}>{o}</span>
        </button>
      ))}
      {tries > 0 && <span className="sr-only">One option was not right. Try another.</span>}
    </div>
  );
}

function NumberInput({ step, onRight, onWrong }: { step: NumberStep; onRight: (g: string) => void; onWrong: (w: string | undefined, g: string) => void }) {
  const [val, setVal] = useState("");
  const [err, setErr] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const touch = useMemo(() => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches, []);

  useEffect(() => {
    if (!touch) input.current?.focus({ preventScroll: true });
  }, [touch]);

  const check = () => {
    const n = parseNumber(val);
    if (n === null) {
      setErr("Type a number (like 12, −3 or 0.5).");
      return;
    }
    setErr("");
    if (close(n, step.answer, step.tolerance ?? 1e-6)) onRight(val);
    else {
      const trap = step.traps?.find((t) => close(n, t.value, step.tolerance ?? 1e-6));
      onWrong(trap?.why, val);
      setVal("");
    }
  };
  const press = (k: string) => {
    sound.pop();
    if (k === "⌫") setVal((v) => v.slice(0, -1));
    else if (k === "±") setVal((v) => (v.startsWith("-") ? v.slice(1) : "-" + v));
    else setVal((v) => (v + k).slice(0, 12));
  };
  return (
    <div>
      <div className="num-entry">
        {step.unit === "₹" && <span style={{ fontWeight: 800, fontSize: "1.5rem" }}>₹</span>}
        <input
          ref={input}
          className="num-input"
          inputMode={touch ? "none" : "decimal"}
          aria-label="Your answer"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && check()}
          autoComplete="off"
        />
        {step.unit && step.unit !== "₹" && <span style={{ fontWeight: 800, fontSize: "1.5rem" }}>{step.unit}</span>}
        <button type="button" className="btn btn-blue" onClick={check} disabled={!val.trim()} data-sfx="none">
          Check
        </button>
      </div>
      {err && <p className="muted" role="alert" style={{ margin: "8px 0 0" }}>{err}</p>}
      <div className="keypad" aria-label="Number pad">
        {["7", "8", "9", "⌫", "4", "5", "6", "±", "1", "2", "3", ".", "0", "/"].map((k) => (
          <button key={k} type="button" className="btn" onClick={() => press(k)} aria-label={k === "⌫" ? "Delete" : k === "±" ? "Plus or minus" : k === "/" ? "Fraction bar" : k} data-sfx="none">
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}

function OrderInput({ step, onRight, onWrong }: { step: OrderStep; onRight: (g: string) => void; onWrong: (w: string | undefined, g: string) => void }) {
  const [picked, setPicked] = useState<string[]>([]);
  const remaining = step.items.filter((i) => !picked.includes(i));
  const check = () => {
    const ok = picked.every((p, i) => p === step.answer[i]);
    const firstWrong = picked.findIndex((p, i) => p !== step.answer[i]);
    if (ok) onRight(picked.join(" → "));
    else {
      onWrong(`Steps 1 to ${firstWrong} were in the right order; step ${firstWrong + 1} isn't.`, picked.join(" → "));
      setPicked(picked.slice(0, firstWrong));
    }
  };
  return (
    <div className="grid grid-2" style={{ gap: 14 }}>
      <div>
        <p className="muted" style={{ margin: "0 0 8px", fontWeight: 700 }}>Tap in order:</p>
        <div className="order-list">
          {remaining.map((it) => (
            <button key={it} type="button" className="btn order-item" onClick={() => { sound.snap(); setPicked([...picked, it]); }} data-sfx="none">
              {it}
            </button>
          ))}
          {!remaining.length && <p className="muted">All placed. Check your order!</p>}
        </div>
      </div>
      <div>
        <p className="muted" style={{ margin: "0 0 8px", fontWeight: 700 }}>Your order:</p>
        <ol className="order-list" style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {picked.map((p, i) => (
            <li key={p}>
              <button type="button" className="btn order-item btn-yellow" style={{ width: "100%" }} onClick={() => setPicked(picked.slice(0, i))} aria-label={`Remove ${p} and the steps after it`} data-sfx="none">
                <span className="n">{i + 1}</span> {p}
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="btn btn-blue" style={{ marginTop: 10 }} disabled={remaining.length > 0} onClick={check}>
          Check order
        </button>
      </div>
    </div>
  );
}
