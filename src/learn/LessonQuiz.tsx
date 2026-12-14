"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Question } from "@/practice/types";
import { useHydrated, useProgress } from "@/lib/store";
import { getMe } from "@/lib/sync";
import { track } from "@/lib/track";
import { burst, confetti } from "@/lib/fx";
import { sound } from "@/lib/audio";
import { PracticeRound } from "./PracticeRound";
import { IconArrow } from "@/components/Icons";

/** The quiz at the end of every curriculum lesson. 70% completes the lesson. */
export function LessonQuiz({
  slug,
  path,
  questions,
  next,
}: {
  slug: string;
  path: string;
  questions: Question[];
  next?: { title: string; href: string };
}) {
  const hydrated = useHydrated();
  const progress = useProgress((s) => s.lessons[slug]);
  const recordLesson = useProgress((s) => s.recordLesson);
  const [mode, setMode] = useState<"intro" | "quiz" | "done">("intro");
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [signedIn, setSignedIn] = useState<string | null>(null);

  useEffect(() => {
    getMe().then((me) => setSignedIn(me?.role === "student" ? me.name : null));
  }, []);

  if (mode === "quiz") {
    return (
      <PracticeRound
        key={round}
        questions={questions}
        kind="quiz"
        doneLabel="See my result"
        onDone={(s) => {
          setScore(s);
          recordLesson(slug, s);
          track({ k: "quiz_done", i: `lesson:${slug}`, s });
          if (s >= 0.7) {
            sound.levelUp();
            confetti();
            burst("LESSON DONE!", "mint");
          }
          setMode("done");
        }}
      />
    );
  }

  return (
    <div className="panel panel-yellow halftone" style={{ display: "grid", gap: 12 }}>
      {mode === "done" ? (
        <>
          <p className="display" style={{ fontSize: "clamp(2rem,6vw,3.2rem)", margin: 0 }}>
            {score >= 0.7 ? "LESSON COMPLETE!" : "ALMOST THERE!"}
          </p>
          <p className="lead" style={{ margin: 0, color: "var(--ink)" }}>
            You scored <strong>{Math.round(score * 100)}%</strong>.{" "}
            {score >= 0.7
              ? "Great work. Missed questions come back in your daily review."
              : "Re-read the key ideas and try again: you need 70% to complete the lesson."}
          </p>
          <div className="row">
            {score >= 0.7 && next && (
              <Link href={next.href} className="btn btn-blue btn-lg">
                Next: {next.title} <IconArrow />
              </Link>
            )}
            <button type="button" className="btn btn-lg" onClick={() => { setRound((r) => r + 1); setMode("quiz"); }}>
              Try the quiz again
            </button>
          </div>
        </>
      ) : (
        <>
          <h2 style={{ margin: 0 }}>Check your understanding</h2>
          <p style={{ margin: 0 }}>
            {questions.length} questions · hints if you get stuck · 70% completes the lesson.
            {hydrated && progress ? ` Your best so far: ${Math.round(progress.best * 100)}%${progress.completedAt ? " ✓" : ""}.` : ""}
          </p>
          <p className="muted" style={{ margin: 0, fontSize: "0.95rem" }}>
            {signedIn ? `Signed in as ${signedIn}: your teacher will see your answers.` : "Progress is saved on this device. Enrolled students: sign in so your teacher sees your answers."}
          </p>
          <div className="row">
            <button type="button" className="btn btn-pink btn-lg" onClick={() => setMode("quiz")}>
              Start the quiz <IconArrow />
            </button>
            {!signedIn && (
              <Link href={`/login?next=${encodeURIComponent(path)}`} className="btn btn-lg" rel="nofollow">
                Student sign in
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  );
}
