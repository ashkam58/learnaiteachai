"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useEffect, useState } from "react";
import type { LabSlug } from "@/labs/registry";
import type { Lens, RoundKind } from "@/practice/types";
import { addDays, dayKey } from "./date";
import { syncAttempt, syncItem } from "./sync";

export interface Attempt {
  qid: string;
  gen: string;
  /** Lab slug, or "lesson:<slug>" for curriculum quizzes. */
  lab: string;
  concept: string;
  level: number;
  round: RoundKind;
  prompt: string;
  given: string;
  expected: string;
  correct: boolean;
  tries: number;
  hint: boolean;
  /** Short label of the misconception the learner's wrong answer matched, if any. */
  trap?: string;
  ms: number;
  at: number;
}

export interface LabProgress {
  explored: boolean;
  rounds: Partial<Record<"warmup" | "core" | "boss", number>>; // best score 0..1
  timeMs: number;
  lastAt: number;
}

export interface Settings {
  music: boolean;
  sfx: boolean;
  narrate: boolean;
  volume: number; // 0..1
  lens: Lens;
  /** Send anonymous learning stats (src/lib/track.ts). Missing means yes; browsers' "do not track" always wins. */
  shareStats?: boolean;
}

interface State {
  settings: Settings;
  name: string;
  xp: number;
  dailyGoal: number;
  days: Record<string, number>; // day -> xp earned
  labs: Partial<Record<LabSlug, LabProgress>>;
  attempts: Attempt[];
  review: Record<string, { box: number; due: string }>; // generator id -> Leitner box
  qotdDone: Record<string, boolean>;
  lessons: Record<string, { best: number; attempts: number; completedAt?: number }>;

  setSettings: (s: Partial<Settings>) => void;
  setName: (name: string) => void;
  addXp: (n: number) => void;
  markExplored: (lab: LabSlug) => void;
  addLabTime: (lab: LabSlug, ms: number) => void;
  recordRound: (lab: LabSlug, kind: "warmup" | "core" | "boss", score: number) => void;
  recordAttempt: (a: Attempt) => void;
  markQotd: (day: string) => void;
  recordLesson: (slug: string, score: number) => void;
  resetAll: () => void;
  importData: (json: string) => boolean;
}

const BOX_DAYS = [1, 3, 7, 21];

const initial = {
  settings: { music: true, sfx: true, narrate: false, volume: 0.7, lens: "builder" as Lens },
  name: "",
  xp: 0,
  dailyGoal: 30,
  days: {} as Record<string, number>,
  labs: {} as State["labs"],
  attempts: [] as Attempt[],
  review: {} as State["review"],
  qotdDone: {} as Record<string, boolean>,
  lessons: {} as State["lessons"],
};

const emptyLab = (): LabProgress => ({ explored: false, rounds: {}, timeMs: 0, lastAt: 0 });

export const useProgress = create<State>()(
  persist(
    (set, get) => ({
      ...initial,
      setSettings: (s) => set({ settings: { ...get().settings, ...s } }),
      setName: (name) => set({ name: name.slice(0, 40) }),
      addXp: (n) => {
        const d = dayKey();
        set({ xp: get().xp + n, days: { ...get().days, [d]: (get().days[d] ?? 0) + n } });
      },
      markExplored: (lab) => {
        const cur = get().labs[lab] ?? emptyLab();
        set({ labs: { ...get().labs, [lab]: { ...cur, explored: true, lastAt: Date.now() } } });
        syncItem(`lab:${lab}`, 0, true);
      },
      addLabTime: (lab, ms) => {
        const cur = get().labs[lab] ?? emptyLab();
        set({ labs: { ...get().labs, [lab]: { ...cur, timeMs: cur.timeMs + ms, lastAt: Date.now() } } });
      },
      recordRound: (lab, kind, score) => {
        const cur = get().labs[lab] ?? emptyLab();
        const best = Math.max(cur.rounds[kind] ?? 0, score);
        set({ labs: { ...get().labs, [lab]: { ...cur, rounds: { ...cur.rounds, [kind]: best }, lastAt: Date.now() } } });
        syncItem(`lab:${lab}`, score, true);
      },
      recordAttempt: (a) => {
        const review = { ...get().review };
        const today = dayKey();
        const cur = review[a.gen];
        if (!a.correct || a.tries > 1) {
          review[a.gen] = { box: 0, due: addDays(today, BOX_DAYS[0]) };
        } else if (cur) {
          const box = cur.box + 1;
          if (box >= BOX_DAYS.length) delete review[a.gen];
          else review[a.gen] = { box, due: addDays(today, BOX_DAYS[box]) };
        }
        set({ attempts: [...get().attempts, a].slice(-400), review });
        syncAttempt({ lab: a.lab, qid: a.qid, concept: a.concept, correct: a.correct, tries: a.tries, hint: a.hint, given: a.given, expected: a.expected, prompt: a.prompt, ms: a.ms });
      },
      markQotd: (day) => set({ qotdDone: { ...get().qotdDone, [day]: true } }),
      recordLesson: (slug, score) => {
        const cur = get().lessons[slug] ?? { best: 0, attempts: 0 };
        const done = score >= 0.7;
        set({
          lessons: {
            ...get().lessons,
            [slug]: { best: Math.max(cur.best, score), attempts: cur.attempts + 1, completedAt: cur.completedAt ?? (done ? Date.now() : undefined) },
          },
        });
        syncItem(`lesson:${slug}`, score, done);
      },
      resetAll: () => set({ ...initial, settings: get().settings }),
      importData: (json) => {
        try {
          const data = JSON.parse(json);
          if (typeof data !== "object" || data === null || typeof data.xp !== "number") return false;
          set({
            name: String(data.name ?? ""),
            xp: data.xp,
            days: data.days ?? {},
            labs: data.labs ?? {},
            attempts: Array.isArray(data.attempts) ? data.attempts : [],
            review: data.review ?? {},
            qotdDone: data.qotdDone ?? {},
            lessons: data.lessons ?? {},
          });
          return true;
        } catch {
          return false;
        }
      },
    }),
    {
      name: "learnfun-ai-v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ settings, name, xp, dailyGoal, days, labs, attempts, review, qotdDone, lessons }) => ({
        settings, name, xp, dailyGoal, days, labs, attempts, review, qotdDone, lessons,
      }),
    },
  ),
);

/** True after the persisted state has loaded (avoids server/client mismatches). */
export function useHydrated(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (useProgress.persist.hasHydrated()) setOk(true);
    return useProgress.persist.onFinishHydration(() => setOk(true));
  }, []);
  return ok;
}

/** Consecutive days (ending today, or yesterday if today isn't done yet) that met the goal. */
export function streakFrom(days: Record<string, number>, goal: number, today = dayKey()): number {
  let n = 0;
  let d = (days[today] ?? 0) >= goal ? today : addDays(today, -1);
  while ((days[d] ?? 0) >= goal) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

export function bestStreak(days: Record<string, number>, goal: number): number {
  const keys = Object.keys(days).filter((k) => days[k] >= goal).sort();
  let best = 0, run = 0, prev = "";
  for (const k of keys) {
    run = prev && addDays(prev, 1) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return best;
}

/** 0–3 stars per lab. */
export function labStars(p?: LabProgress): number {
  if (!p) return 0;
  let s = p.explored ? 1 : 0;
  if ((p.rounds.core ?? 0) >= 0.6) s++;
  if ((p.rounds.boss ?? 0) >= 0.66) s++;
  return s;
}

export function dueReviews(review: State["review"], today = dayKey()): string[] {
  return Object.entries(review).filter(([, r]) => r.due <= today).map(([id]) => id);
}
