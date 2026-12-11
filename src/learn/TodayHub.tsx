"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LABS } from "@/labs/registry";
import { buildReview, questionOfTheDay } from "@/practice";
import type { Lens, Question } from "@/practice/types";
import { bestStreak, dueReviews, labStars, streakFrom, useHydrated, useProgress } from "@/lib/store";
import { dayKey, lastDays } from "@/lib/date";
import { randomSeed } from "@/lib/rng";
import { PracticeRound } from "./PracticeRound";
import { Mascot } from "@/components/Mascot";
import { IconArrow, IconFlame } from "@/components/Icons";
import { burst } from "@/lib/fx";
import { sound } from "@/lib/audio";

const LENSES: { id: Lens; name: string; ages: string }[] = [
  { id: "explorer", name: "Explorer", ages: "ages 8–12" },
  { id: "builder", name: "Builder", ages: "ages 13–17" },
  { id: "engineer", name: "Engineer", ages: "18+ and career" },
];

export function TodayHub() {
  const hydrated = useHydrated();
  const s = useProgress();
  const [mode, setMode] = useState<"home" | "qotd" | "review">("home");
  const [reviewSeed, setReviewSeed] = useState(1);
  const [lessonReview, setLessonReview] = useState<Question[]>([]);
  const today = dayKey();

  useEffect(() => {
    const lens = new URLSearchParams(window.location.search).get("lens");
    if (lens === "explorer" || lens === "builder" || lens === "engineer") useProgress.getState().setSettings({ lens });
  }, []);

  const qotd = useMemo(() => questionOfTheDay(today), [today]);
  const due = hydrated ? dueReviews(s.review, today) : [];
  const reviewQs = useMemo(() => [...buildReview(due, reviewSeed), ...lessonReview].slice(0, 6), [due.join(","), reviewSeed, lessonReview]); // eslint-disable-line react-hooks/exhaustive-deps

  const startReview = async () => {
    const lessonIds = due.filter((id) => id.includes("#q"));
    if (lessonIds.length) {
      const { lessonQuestionById } = await import("@/content/curriculum");
      setLessonReview(lessonIds.map(lessonQuestionById).filter((q): q is Question => !!q).slice(0, 3));
    } else setLessonReview([]);
    setReviewSeed(randomSeed());
    setMode("review");
  };

  if (!hydrated) {
    return (
      <div className="panel" style={{ minHeight: 260, display: "grid", placeItems: "center" }}>
        <p className="display" style={{ fontSize: "2rem" }}>LOADING YOUR DAY…</p>
      </div>
    );
  }

  const todayXp = s.days[today] ?? 0;
  const streak = streakFrom(s.days, s.dailyGoal, today);
  const best = bestStreak(s.days, s.dailyGoal);
  const goalPct = Math.min(100, (todayXp / s.dailyGoal) * 100);
  const nextUp = LABS.find((l) => labStars(s.labs[l.slug]) < 1) ?? LABS.find((l) => labStars(s.labs[l.slug]) < 3) ?? LABS[0];
  const qotdDone = !!s.qotdDone[today];
  const days = lastDays(28, today);

  if (mode === "qotd") {
    return (
      <PracticeRound
        questions={[qotd]}
        kind="daily"
        doneLabel="Back to today"
        onDone={(score) => {
          if (!qotdDone) {
            s.markQotd(today);
            s.addXp(10);
            burst("+10 BONUS", "blue");
          }
          if (score > 0) sound.levelUp();
          setMode("home");
        }}
      />
    );
  }
  if (mode === "review") {
    return <PracticeRound key={reviewSeed} questions={reviewQs} kind="review" doneLabel="Back to today" onDone={() => setMode("home")} />;
  }

  return (
    <div className="today-grid">
      <div className="stack">
        <div className="panel halftone">
          <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <p className="eyebrow">Today · {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })}</p>
              <h2 style={{ marginBottom: 6 }}>{s.name ? `Hi ${s.name}!` : "Hi there!"} Ready for today&apos;s AI workout?</h2>
              <p className="muted" style={{ margin: 0 }}>
                Daily goal: {s.dailyGoal} XP, about 10 minutes. {todayXp >= s.dailyGoal ? "Goal done. Anything more is bonus!" : `${s.dailyGoal - todayXp} XP to go.`}
              </p>
            </div>
            <span className="hide-mobile"><Mascot mood={todayXp >= s.dailyGoal ? "wow" : "happy"} size={96} /></span>
          </div>
          <div className="progress-track" style={{ marginTop: 14, height: 26 }} role="progressbar" aria-valuemin={0} aria-valuemax={s.dailyGoal} aria-valuenow={Math.min(todayXp, s.dailyGoal)} aria-label="Daily goal">
            <div className="progress-fill" style={{ width: `${goalPct}%` }} />
          </div>
          <div className="stat-row">
            <span className="stat flame"><IconFlame /> streak <b>{streak}</b> day{streak === 1 ? "" : "s"}</span>
            <span className="stat">today <b>{todayXp}</b> XP</span>
            <span className="stat">total <b>{s.xp}</b> XP</span>
            <span className="stat">best streak <b>{best}</b></span>
          </div>
        </div>

        <h2 style={{ fontSize: "1.6rem", margin: "8px 0 0" }}>Today&apos;s plan</h2>
        <div className="grid" style={{ gap: 14 }}>
          <PlanItem
            n={1}
            done={qotdDone}
            title="Question of the Day"
            text={qotdDone ? "Done! Come back tomorrow for a new one." : "One question, the same for everyone today. +10 XP bonus."}
            action={
              <button type="button" className="btn btn-yellow" onClick={() => setMode("qotd")}>
                {qotdDone ? "Try it again" : "Answer it"} <IconArrow size={20} />
              </button>
            }
          />
          <PlanItem
            n={2}
            done={due.length === 0}
            title="Review"
            text={due.length ? `${due.length} idea${due.length === 1 ? "" : "s"} from earlier day${due.length === 1 ? "" : "s"}, with new numbers.` : "Nothing due. Ideas you miss come back here after 1, 3 and 7 days."}
            action={
              due.length ? (
                <button type="button" className="btn btn-pink" onClick={() => void startReview()}>
                  Start review <IconArrow size={20} />
                </button>
              ) : null
            }
          />
          <PlanItem
            n={3}
            done={false}
            title={`Episode ${nextUp.episode}: ${nextUp.title}`}
            text={nextUp.bigIdea}
            action={
              <Link href={`/learn/${nextUp.slug}`} className="btn btn-blue">
                {labStars(s.labs[nextUp.slug]) ? "Continue" : "Start"} <IconArrow size={20} />
              </Link>
            }
          />
        </div>
      </div>

      <div className="stack">
        <div className="panel">
          <h2 style={{ fontSize: "1.3rem" }}>Who is learning?</h2>
          <div className="lens-picker" role="group" aria-label="Learning level">
            {LENSES.map((l) => (
              <button key={l.id} type="button" className="btn" aria-pressed={s.settings.lens === l.id} onClick={() => s.setSettings({ lens: l.id })}>
                {l.name}
                <small>{l.ages}</small>
              </button>
            ))}
          </div>
          <p className="muted" style={{ fontSize: "0.92rem", margin: "10px 0 0" }}>
            Changes how hard the practice rounds are. Every lab is open to every level.
          </p>
          <label style={{ display: "block", marginTop: 12, fontWeight: 700 }}>
            First name (optional, stays on this device)
            <input
              value={s.name}
              onChange={(e) => s.setName(e.target.value)}
              autoComplete="given-name"
              style={{ display: "block", width: "100%", minHeight: 48, font: "inherit", padding: "0 12px", border: "var(--border)", borderRadius: 12, marginTop: 6 }}
            />
          </label>
        </div>
        <div className="panel">
          <h2 style={{ fontSize: "1.3rem" }}>Last 4 weeks</h2>
          <div className="calendar" aria-label="Daily practice calendar">
            {days.map((d) => {
              const xp = s.days[d] ?? 0;
              const level = xp === 0 ? 0 : xp < s.dailyGoal ? 1 : xp < s.dailyGoal * 2 ? 2 : 3;
              return <span key={d} className="day" data-level={level} data-today={d === today} title={`${d}: ${xp} XP`} aria-label={`${d}: ${xp} XP`} />;
            })}
          </div>
          <p className="muted" style={{ fontSize: "0.9rem", margin: "10px 0 0" }}>Darker green = more practice. A streak counts days that hit the goal.</p>
        </div>
      </div>
    </div>
  );
}

function PlanItem({ n, done, title, text, action }: { n: number; done: boolean; title: string; text: string; action: React.ReactNode }) {
  return (
    <div className={`panel ${done ? "panel-mint" : ""}`} style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap", padding: 18 }}>
      <span className="chip" style={{ width: 40, height: 40, justifyContent: "center", fontSize: "1.1rem", background: done ? "var(--mint)" : "var(--yellow)" }} aria-hidden>
        {done ? "✓" : n}
      </span>
      <div style={{ flex: "1 1 220px" }}>
        <strong style={{ fontSize: "1.12rem" }}>{title}</strong>
        <p className="muted" style={{ margin: 0 }}>{text}</p>
      </div>
      {action}
    </div>
  );
}
