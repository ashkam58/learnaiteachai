"use client";

import { useMemo, useState } from "react";
import { buildDrill } from "@/practice";
import { randomSeed } from "@/lib/rng";
import { useHydrated, useProgress } from "@/lib/store";
import { PracticeRound } from "./PracticeRound";

/** Endless practice for a lesson: 5 generated questions a round, easy to hard, new numbers every time. */
export function Drill({ lesson, kinds }: { lesson: string; kinds: string[] }) {
  const hydrated = useHydrated();
  const lens = useProgress((s) => s.settings.lens);
  const [seed, setSeed] = useState<number | null>(null);
  const [rounds, setRounds] = useState<number[]>([]);
  const questions = useMemo(() => (seed === null ? [] : buildDrill(lesson, lens, seed)), [seed, lesson, lens]);

  if (seed !== null && questions.length) {
    return (
      <PracticeRound
        key={seed}
        questions={questions}
        kind="drill"
        doneLabel="Another round"
        onDone={(score) => {
          setRounds((r) => [...r, score]);
          setSeed(randomSeed());
        }}
      />
    );
  }

  return (
    <div className="panel panel-mint drill-intro">
      <div>
        <h2 style={{ margin: "0 0 6px" }}>Drill</h2>
        <p style={{ margin: 0 }}>
          Five quick questions, easy to hard. The numbers, words and programs are generated fresh each round, so you can drill until the answers come fast.
          Anything you miss comes back in your <a href="/learn">daily review</a> a day later, then after 3, 7 and 21 days, until it sticks.
        </p>
        <p className="muted" style={{ margin: "8px 0 0", fontSize: "0.92rem" }}>Covers: {kinds.join(" · ")}</p>
      </div>
      <div className="row">
        <button type="button" className="btn btn-blue btn-lg" disabled={!hydrated} onClick={() => setSeed(randomSeed())}>
          {rounds.length ? "Drill again" : "Start drilling"}
        </button>
        {rounds.length > 0 && <span className="chip">Rounds today: {rounds.length}</span>}
      </div>
    </div>
  );
}
