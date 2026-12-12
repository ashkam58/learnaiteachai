"use client";

import { useRef, useState } from "react";
import type { Question, RoundKind } from "@/practice/types";
import { ROUND_INFO } from "@/practice";
import { QuestionCard, type QuestionResult } from "./QuestionCard";
import { Mascot } from "@/components/Mascot";
import { IconArrow } from "@/components/Icons";
import { sound } from "@/lib/audio";
import { burst, confetti } from "@/lib/fx";
import { useProgress } from "@/lib/store";

export function PracticeRound({
  questions,
  kind,
  onDone,
  doneLabel = "Continue",
}: {
  questions: Question[];
  kind: RoundKind;
  onDone: (score: number) => void;
  doneLabel?: string;
}) {
  const [i, setI] = useState(0);
  const [results, setResults] = useState<QuestionResult[]>([]);
  const [streak, setStreak] = useState(0);
  const addXp = useProgress((s) => s.addXp);
  const info = ROUND_INFO[kind];
  const root = useRef<HTMLDivElement>(null);

  if (!questions.length) {
    return (
      <div className="panel q-card center">
        <p className="q-prompt">Nothing to review right now. Great work!</p>
        <button type="button" className="btn btn-blue" onClick={() => onDone(1)}>
          {doneLabel}
        </button>
      </div>
    );
  }

  if (i >= questions.length) {
    const right = results.filter((r) => r.correct).length;
    const firstTry = results.filter((r) => r.correct && r.tries === 1).length;
    const score = right / questions.length;
    const great = score >= 0.66;
    return (
      <div className="panel q-card center halftone" style={{ display: "grid", gap: 14, justifyItems: "center" }}>
        <Mascot mood={great ? "wow" : "happy"} size={110} />
        <p className="display" style={{ fontSize: "clamp(2.4rem,7vw,4rem)", margin: 0 }}>
          {great ? (kind === "boss" ? "BOSS BEATEN!" : "ROUND CLEAR!") : "ROUND DONE!"}
        </p>
        <p className="big-number" aria-label={`${right} of ${questions.length} correct`}>
          {right}/{questions.length}
        </p>
        <p className="lead" style={{ margin: 0 }}>
          {firstTry} right on the first try.{" "}
          {great
            ? "Your thinking is getting sharp."
            : "Mistakes are information: the tricky ideas will come back in your review with new numbers."}
        </p>
        <button type="button" className="btn btn-blue btn-lg" onClick={() => onDone(score)} autoFocus>
          {doneLabel} <IconArrow />
        </button>
      </div>
    );
  }

  const finish = (r: QuestionResult) => {
    const nextResults = [...results, r];
    setResults(nextResults);
    setStreak(r.correct && r.tries === 1 ? streak + 1 : 0);
    if (i + 1 >= questions.length) {
      const score = nextResults.filter((x) => x.correct).length / questions.length;
      if (score >= 0.66) {
        sound.levelUp();
        confetti();
        burst(kind === "boss" ? "LEVEL UP!" : "CLEAR!", "pink");
        if (kind === "boss") addXp(20);
      }
    }
    setI(i + 1);
    // bring the round back into view (not the top of the page: rounds sit inside lessons too)
    const top = root.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) window.scrollTo({ top: window.scrollY + top - 90, behavior: "smooth" });
  };

  return (
    <div ref={root}>
      <div className="row q-card" style={{ justifyContent: "space-between", marginBottom: 14 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "clamp(1.4rem,2.6vw,1.9rem)" }}>{info.title}</h2>
          <p className="muted" style={{ margin: 0 }}>{info.sub}</p>
        </div>
        <div className="row" aria-label={`Question ${i + 1} of ${questions.length}`}>
          {questions.map((_, k) => (
            <span
              key={k}
              className="chip"
              style={{
                width: 34,
                justifyContent: "center",
                background: k < i ? (results[k]?.correct ? "var(--mint)" : "var(--pink-soft)") : k === i ? "var(--yellow)" : undefined,
              }}
            >
              {k + 1}
            </span>
          ))}
          {streak >= 2 && <span className="chip chip-pink">🔥 {streak} in a row</span>}
        </div>
      </div>
      <QuestionCard key={questions[i].id} q={questions[i]} round={kind} streak={streak} onDone={finish} />
    </div>
  );
}
