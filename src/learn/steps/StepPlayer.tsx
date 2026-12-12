"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CheckDef, Lens, Part, StepDef, StepLesson, TraceFrame } from "@/content/steps/types";
import { hashString } from "@/lib/rng";
import { useHydrated, useProgress } from "@/lib/store";
import { syncAttempt } from "@/lib/sync";
import { track } from "@/lib/track";
import { sound } from "@/lib/audio";
import { burst, confetti, praiseWord } from "@/lib/fx";
import { warmPython } from "@/lib/pyRunner";
import { PyCode } from "@/components/PyCode";
import { BlankCard, BugCard, ChoiceCard, ExploreCard, OrderCard, PredictCard, Rich, RunCard, SortCard, TraceCard, type Report } from "./cards";
import { initialState, VisualView } from "./visuals";
import { traceKey, type VisualState } from "@/content/steps/logic";


const LENSES: { id: Lens; name: string; who: string }[] = [
  { id: "explorer", name: "Explorer", who: "new to coding, 10–13" },
  { id: "builder", name: "Builder", who: "teens and beginners" },
  { id: "engineer", name: "Engineer", who: "already code" },
];

const KIND_LABEL: Record<StepDef["kind"], string> = {
  read: "Read",
  choice: "Choose",
  predict: "Predict the output",
  blank: "Fill the gap",
  order: "Build the program",
  bug: "Find the bug",
  sort: "Sort",
  explore: "Explore",
  trace: "Step through",
  run: "Write real Python",
};

const NUDGE = ["Not quite. Read it once more, line by line.", "Close, but no. What does each line do to the values?", "Hmm, try again. Picture Python running it, one line at a time."];

interface Saved {
  done: string[];
  checks: Record<string, number>;
  at?: { part: number; step: number };
}

const storeKey = (lesson: string) => `learnfun-steps:${lesson}`;
function load(lesson: string): Saved {
  try {
    return { done: [], checks: {}, ...JSON.parse(localStorage.getItem(storeKey(lesson)) ?? "{}") };
  } catch {
    return { done: [], checks: {} };
  }
}
function save(lesson: string, s: Saved) {
  try {
    localStorage.setItem(storeKey(lesson), JSON.stringify(s));
  } catch {
    /* private mode: progress lasts for this visit */
  }
}

type Mode = "learn" | "check" | "result";
type Feedback = { tone: "good" | "try" | "show"; text: string } | null;

export function StepPlayer({ data, traces }: { data: StepLesson; traces: Record<string, TraceFrame[]> }) {
  const hydrated = useHydrated();
  const lens = useProgress((s) => s.settings.lens);
  const setSettings = useProgress((s) => s.setSettings);
  const addXp = useProgress((s) => s.addXp);

  const [saved, setSaved] = useState<Saved>({ done: [], checks: {} });
  const [partIdx, setPartIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [mode, setMode] = useState<Mode>("learn");
  const [tries, setTries] = useState(0);
  const [solved, setSolved] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [checkRight, setCheckRight] = useState<boolean[]>([]);
  const [testOut, setTestOut] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [focus, setFocus] = useState(false);
  const started = useRef(Date.now());
  const cont = useRef<HTMLButtonElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const partsNav = useRef<HTMLElement>(null);

  const part: Part = data.parts[partIdx];
  const steps = useMemo(() => part.steps.filter((s) => !s.lens || s.lens.includes(lens)), [part, lens]);
  const step: StepDef | CheckDef | undefined = mode === "learn" ? steps[Math.min(stepIdx, steps.length - 1)] : mode === "check" ? part.check[stepIdx] : undefined;

  // Switching path (Explorer / Builder / Engineer) adds or removes cards: stay on the same card.
  const curId = useRef<string | null>(null);
  useEffect(() => {
    if (mode === "learn" && step) curId.current = step.id;
  });
  useEffect(() => {
    if (mode !== "learn") return;
    const i = steps.findIndex((s) => s.id === curId.current);
    setStepIdx((cur) => (i >= 0 ? i : Math.min(cur, steps.length - 1)));
  }, [steps]); // eslint-disable-line react-hooks/exhaustive-deps

  // restore progress and position once the device's saved state is available
  useEffect(() => {
    if (!hydrated) return;
    const s = load(data.lesson);
    setSaved(s);
    if (s.at && s.at.part < data.parts.length) {
      setPartIdx(s.at.part);
      setStepIdx(Math.min(s.at.step, data.parts[s.at.part].steps.length - 1));
    }
  }, [hydrated, data]);

  // Python takes a few seconds to load: start it when a part with a "run" card opens
  useEffect(() => {
    if (part.steps.some((s) => s.kind === "run")) warmPython();
  }, [part]);

  // On phones the part tabs scroll sideways: keep the open one in view (sideways only, never the page).
  useEffect(() => {
    const nav = partsNav.current;
    const on = nav?.querySelector<HTMLElement>(".sp-part.is-on");
    if (nav && on && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = on.offsetLeft - nav.offsetLeft - 8;
  }, [partIdx]);

  useEffect(() => {
    document.body.classList.toggle("focus", focus);
    return () => document.body.classList.remove("focus");
  }, [focus]);

  // Focus Continue a beat later: the Enter that submitted an answer must not also press Continue
  // and skip the explanation.
  const enabledAt = useRef(0);
  useEffect(() => {
    if (!(solved || reveal)) return;
    enabledAt.current = Date.now();
    const t = window.setTimeout(() => cont.current?.focus({ preventScroll: true }), 300);
    return () => window.clearTimeout(t);
  }, [solved, reveal]);


  const persist = useCallback(
    (next: Partial<Saved>) => {
      setSaved((cur) => {
        const s = { ...cur, ...next };
        save(data.lesson, s);
        return s;
      });
    },
    [data.lesson],
  );

  const resetCard = () => {
    setTries(0);
    setSolved(false);
    setReveal(false);
    setFeedback(null);
    started.current = Date.now();
    setNonce((n) => n + 1);
  };

  const scrollTop = () => {
    const el = top.current;
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 90;
    if (Math.abs(window.scrollY - y) > 160) window.scrollTo({ top: y, behavior: "smooth" });
  };

  const goto = (p: number, s: number, m: Mode = "learn") => {
    setPartIdx(p);
    setStepIdx(s);
    setMode(m);
    if (m !== "check") setTestOut(false);
    resetCard();
    if (m === "learn") persist({ at: { part: p, step: s } });
    scrollTop();
  };

  const item = `lesson:${data.lesson}`;
  const cardDone = (ok: boolean, t: number) =>
    step && track({ k: "card", i: item, p: part.id, c: step.id, ok: ok ? 1 : 0, t, r: mode === "check" ? "check" : "learn" });

  // count each part once per visit when someone actually starts it
  const startedParts = useRef(new Set<string>());
  useEffect(() => {
    if (!hydrated || mode !== "learn" || stepIdx !== 0 || startedParts.current.has(part.id)) return;
    startedParts.current.add(part.id);
    track({ k: "part_start", i: item, p: part.id });
  }, [hydrated, mode, stepIdx, part.id, item]);

  const report = useCallback(
    (r: Report) => {
      if (!step) return;
      const inCheck = mode === "check";
      if (r.correct) {
        const clean = r.firstTry ?? tries === 0;
        cardDone(clean, r.firstTry === false ? 2 : tries + 1);
        sound.correct(clean ? 3 : 1);
        setSolved(true);
        const explain = "explain" in step && step.explain ? step.explain : "";
        setFeedback({ tone: "good", text: `${clean ? praiseWord(stepIdx) : "Got it."} ${explain}` });
        if (!inCheck) addXp(clean ? 3 : 1);
        if (inCheck) setCheckRight((c) => [...c, true]);
      } else {
        sound.oops();
        const t = tries + 1;
        setTries(t);
        const explain = "explain" in step ? step.explain : "";
        if (inCheck || t >= 2) {
          cardDone(false, t);
          setReveal(true);
          setSolved(true);
          setFeedback({ tone: "show", text: `${r.why ? r.why + " " : ""}${explain}` });
          if (inCheck) setCheckRight((c) => [...c, false]);
        } else {
          setFeedback({ tone: "try", text: r.why ?? NUDGE[hashString(step.id) % NUDGE.length] });
        }
      }
      if (inCheck || r.correct || tries >= 1) {
        syncAttempt({
          lab: `lesson:${data.lesson}`,
          qid: `${data.lesson}#${part.id}.${step.id}`,
          concept: data.lesson,
          correct: r.correct,
          tries: r.correct ? (r.firstTry === false ? 2 : tries + 1) : tries + 1,
          hint: false,
          given: r.given.slice(0, 300),
          expected: step.kind === "predict" ? step.answer : step.kind === "choice" ? step.options.find((o) => o.ok)?.t ?? "" : "",
          prompt: ("q" in step && step.q) || step.title || step.id,
          ms: Date.now() - started.current,
        });
      }
    },
    [step, mode, tries, stepIdx, addXp, data.lesson, part.id], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const next = () => {
    if (Date.now() - enabledAt.current < 300) return;
    if (mode === "learn") {
      if (stepIdx + 1 < steps.length) goto(partIdx, stepIdx + 1);
      else {
        setCheckRight([]);
        goto(partIdx, 0, "check");
      }
    } else if (mode === "check") {
      if (stepIdx + 1 < part.check.length) {
        setStepIdx(stepIdx + 1);
        resetCard();
      } else finishCheck();
    }
  };

  const finishCheck = () => {
    const score = checkRight.filter(Boolean).length;
    const passed = score >= 2;
    setMode("result");
    resetCard();
    const checks = { ...saved.checks, [part.id]: Math.max(saved.checks[part.id] ?? 0, score) };
    const done = passed && !saved.done.includes(part.id) ? [...saved.done, part.id] : saved.done;
    const nextPart = partIdx + 1 < data.parts.length ? partIdx + 1 : partIdx;
    track({ k: "part_done", i: item, p: part.id, s: score / part.check.length, r: testOut ? "testout" : "check" });
    persist({ checks, done, at: passed ? { part: nextPart, step: 0 } : { part: partIdx, step: 0 } });
    if (passed) {
      addXp(score === 3 ? 25 : 15);
      sound.levelUp();
      burst(score === 3 ? "PERFECT!" : "PART DONE!", "mint");
      if (done.length === data.parts.length) confetti();
    }
    scrollTop();
  };

  const startTestOut = () => {
    setTestOut(true);
    setCheckRight([]);
    goto(partIdx, 0, "check");
    setTestOut(true);
  };

  const cardProps = { done: solved, reveal, report, traces, traceKey };
  const card = (() => {
    if (!step) return null;
    switch (step.kind) {
      case "choice":
        return <ChoiceCard step={step} {...cardProps} />;
      case "predict":
        return <PredictCard step={step} {...cardProps} />;
      case "blank":
        return <BlankCard step={step} {...cardProps} />;
      case "order":
        return <OrderCard step={step} {...cardProps} />;
      case "bug":
        return <BugCard step={step} {...cardProps} />;
      case "sort":
        return <SortCard step={step} {...cardProps} />;
      case "explore":
        return <ExploreCard step={step} {...cardProps} />;
      case "trace":
        return <TraceCard step={step} {...cardProps} />;
      case "run":
        return <RunCard step={step} {...cardProps} />;
      case "read":
        return <ReadBody step={step} />;
    }
  })();

  const canContinue = step?.kind === "read" || solved;
  const total = mode === "learn" ? steps.length : part.check.length;
  const allDone = data.parts.every((p) => saved.done.includes(p.id));

  return (
    <div ref={top} className="sp panel" aria-label="Interactive lesson">
      <div className="sp-head">
        <div>
          <span className="eyebrow">Learn it by doing · {data.parts.length} parts · about {data.parts.reduce((m, p) => m + p.minutes, 0)} minutes</span>
          <h2 className="sp-title">Step by step</h2>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <button type="button" className="btn btn-sm btn-flat hide-mobile" onClick={() => setFocus(!focus)} aria-pressed={focus}>
            {focus ? "Exit focus" : "Focus mode"}
          </button>
        </div>
      </div>

      <div className="sp-lens" role="group" aria-label="Learning path">
        <span className="muted">Path:</span>
        {LENSES.map((l) => (
          <button key={l.id} type="button" className={`chip chip-pick${lens === l.id ? " is-on" : ""}`} aria-pressed={lens === l.id} onClick={() => setSettings({ lens: l.id })}>
            {l.name} <small>{l.who}</small>
          </button>
        ))}
      </div>

      <nav className="sp-parts" aria-label="Parts of this lesson" ref={partsNav}>
        {data.parts.map((p, i) => (
          <button key={p.id} type="button" className={`sp-part${i === partIdx ? " is-on" : ""}${saved.done.includes(p.id) ? " is-done" : ""}`} onClick={() => goto(i, 0)} aria-current={i === partIdx ? "step" : undefined}>
            <span className="sp-part-n">{saved.done.includes(p.id) ? "✓" : i + 1}</span>
            <span>
              {p.title}
              <small>{p.minutes} min</small>
            </span>
          </button>
        ))}
      </nav>

      {mode !== "result" && (
        <div className="sp-progress" aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <i key={i} className={i < stepIdx ? "is-done" : i === stepIdx ? "is-now" : ""} />
          ))}
        </div>
      )}

      {mode === "result" ? (
        <ResultCard
          part={part}
          score={checkRight.filter(Boolean).length}
          testOut={testOut}
          last={partIdx + 1 >= data.parts.length}
          allDone={allDone}
          onNext={() => goto(Math.min(partIdx + 1, data.parts.length - 1), 0)}
          onRetry={() => {
            setCheckRight([]);
            goto(partIdx, 0, "check");
          }}
          onReview={() => goto(partIdx, 0)}
        />
      ) : (
        step && (
          <div className="sp-card" key={`${part.id}:${mode}:${step.id}:${nonce}`}>
            <div className="sp-card-meta">
              {mode === "check" ? <span className="chip chip-pink">{testOut ? "Test out" : "Skills check"} · {stepIdx + 1} of {part.check.length}</span> : <span className="chip chip-blue">{"plain" in step && step.plain ? (step.kind === "bug" ? "Spot the mistake" : step.kind === "order" ? "Put in order" : KIND_LABEL[step.kind]) : KIND_LABEL[step.kind]}</span>}
              {"pro" in step && step.pro && <span className="chip chip-yellow">Pro</span>}
              {mode === "learn" && stepIdx === 0 && <span className="muted sp-goal">Goal: {part.goal}</span>}
            </div>
            {step.title && <h3 className="sp-card-title">{step.title}</h3>}
            {step.text && (
              <p className="sp-text">
                <Rich text={step.text} />
              </p>
            )}
            {"q" in step && step.q && (
              <p className="sp-q">
                <Rich text={step.q} />
              </p>
            )}
            {mode === "check" && !("q" in step && step.q) && <p className="sp-q">What does this print?</p>}
            {card}
            {feedback && (
              <div className={`feedback ${feedback.tone}`} role="status">
                <Rich text={feedback.text} />
              </div>
            )}
            <div className="sp-actions">
              {mode === "learn" && stepIdx === 0 && !saved.done.includes(part.id) && (
                <button type="button" className="btn btn-sm btn-flat" onClick={startTestOut}>
                  Already know this? Test out
                </button>
              )}
              {!canContinue && tries >= 1 && mode === "learn" && step.kind !== "explore" && step.kind !== "trace" && step.kind !== "run" && step.kind !== "sort" && (
                <button
                  type="button"
                  className="btn btn-sm btn-flat"
                  onClick={() => {
                    cardDone(false, tries + 1);
                    setReveal(true);
                    setSolved(true);
                    setFeedback({ tone: "show", text: "explain" in step ? step.explain : "" });
                  }}
                >
                  Show me
                </button>
              )}
              <button ref={cont} type="button" className="btn btn-blue btn-lg sp-continue" disabled={!canContinue} onClick={next}>
                {mode === "learn" && stepIdx + 1 >= steps.length ? "Skills check →" : mode === "check" && stepIdx + 1 >= part.check.length ? "See my score" : "Continue →"}
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}

function ReadBody({ step }: { step: Extract<StepDef, { kind: "read" }> }) {
  const [vs, setVs] = useState<VisualState | null>(step.visual ? initialState(step.visual) : null);
  return (
    <div className="stack" style={{ gap: 10 }}>
      {step.code && <PyCode src={step.code} />}
      {step.visual && vs && <VisualView visual={step.visual} state={vs} onChange={setVs} />}
    </div>
  );
}

function ResultCard({
  part,
  score,
  testOut,
  last,
  allDone,
  onNext,
  onRetry,
  onReview,
}: {
  part: Part;
  score: number;
  testOut: boolean;
  last: boolean;
  allDone: boolean;
  onNext: () => void;
  onRetry: () => void;
  onReview: () => void;
}) {
  const passed = score >= 2;
  return (
    <div className={`sp-card sp-result ${passed ? "is-pass" : "is-fail"}`} role="status">
      <p className="sp-score display">
        {score} / {part.check.length}
      </p>
      <h3 className="sp-card-title">{passed ? (testOut ? `Tested out of “${part.title}”` : `“${part.title}” done!`) : "Not yet: that's useful to know"}</h3>
      <p className="sp-text">
        {passed
          ? allDone && last
            ? "Every part of this lesson is done. Now write some real code below, then drill until the answers come fast."
            : "Nice work. The next part builds on this one."
          : testOut
            ? "No problem: this part will fill the gaps. It takes about " + part.minutes + " minutes."
            : "Go through the part once more or try the check again. Mistakes now are how it sticks later."}
      </p>
      <div className="sp-actions">
        {passed ? (
          <>
            {!last && (
              <button type="button" className="btn btn-blue btn-lg" onClick={onNext}>
                Next part →
              </button>
            )}
            {last && (
              <a className="btn btn-blue btn-lg" href="#code-it">
                Write the code →
              </a>
            )}
            <a className="btn btn-flat" href="#drill">
              Drill this
            </a>
          </>
        ) : (
          <>
            <button type="button" className="btn btn-blue" onClick={onReview}>
              {testOut ? "Start the part" : "Go through the part again"}
            </button>
            <button type="button" className="btn btn-flat" onClick={onRetry}>
              Retry the check
            </button>
          </>
        )}
      </div>
    </div>
  );
}
