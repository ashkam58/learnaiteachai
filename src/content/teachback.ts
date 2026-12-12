import { createRng, hashString } from "@/lib/rng";
import type { Lesson, QuizItem } from "./curriculum/types";

/**
 * "Teach Bit": the learner explains the lesson to a beginner robot, then catches the mistakes Bit
 * makes when it repeats the lesson back. True statements come from the lesson's key ideas; planted
 * misconceptions come from the quiz's wrong answers, each with the correct fix and the reason.
 * (Preparing to teach, then teaching with corrective feedback, is the "protégé effect".)
 */
export interface RoboLine {
  /** What Bit was trying to answer or explain. */
  asked: string;
  /** Code the question refers to ("What does this print?"). */
  code?: string;
  /** What Bit says. */
  says: string;
  correct: boolean;
  /** For a wrong line: the right answer first, then a distractor (shuffled when shown). */
  fixes?: string[];
  why: string;
}

export interface TeachPlan {
  /** One key word per key idea, checked against the learner's own explanation. */
  keywords: { word: string; stems: string[]; idea: string }[];
  lines: RoboLine[];
  /** Bit's "But why?" follow-up: the right reason first, then two reasons from other questions. */
  why?: { asked: string; says: string; options: string[] };
}

const num = (v: number) => String(Math.round(v * 1000) / 1000);
const withUnit = (v: number, unit?: string) => (unit ? `${num(v)} ${unit}` : num(v));
const strip = (s: string) => s.replace(/[…\.]+$/, "").trim();

/** Two distinct plausible wrong numbers, neither within tolerance of the answer. */
function wrongNumbers(item: QuizItem, rng: ReturnType<typeof createRng>): [number, number] {
  const a = item.answer ?? 0;
  const tol = Math.max(item.tolerance ?? 1e-6, Math.abs(a) * 1e-9);
  const raw = Number.isInteger(a) ? [a + 1, a * 2, a - 1, a + 2, a + 10] : [Math.round((1 - a) * 1000) / 1000, a * 2, a / 2, a + 0.1, a + 1];
  const cands = [...new Set(raw.map((v) => Math.round(v * 1000) / 1000))].filter((v) => Math.abs(v - a) > tol * 2 && v >= 0 && num(v) !== num(a));
  const [w1, w2] = rng.shuffle(cands);
  return [w1 ?? a + 1, w2 ?? a + 3];
}

function falseLine(item: QuizItem, rng: ReturnType<typeof createRng>): RoboLine | null {
  if (item.options && item.options.length >= 3) {
    const wrong = rng.shuffle(item.options.slice(1));
    return { asked: strip(item.q), code: item.code, says: wrong[0], correct: false, fixes: [item.options[0], wrong[1]], why: item.why };
  }
  if (item.options && item.options.length === 2) {
    return { asked: strip(item.q), code: item.code, says: item.options[1], correct: false, fixes: [item.options[0], item.options[1]], why: item.why };
  }
  if (item.answer !== undefined && !item.order) {
    const [w, other] = wrongNumbers(item, rng);
    return { asked: strip(item.q), code: item.code, says: withUnit(w, item.unit), correct: false, fixes: [withUnit(item.answer, item.unit), withUnit(other, item.unit)], why: item.why };
  }
  return null;
}

function trueQuizLine(item: QuizItem): RoboLine | null {
  if (item.options) return { asked: strip(item.q), code: item.code, says: item.options[0], correct: true, why: item.why };
  if (item.answer !== undefined && !item.order) return { asked: strip(item.q), code: item.code, says: withUnit(item.answer, item.unit), correct: true, why: item.why };
  return null;
}

const stemOf = (w: string) => w.slice(0, Math.max(4, Math.min(7, w.length - 2)));

const STOP = new Set(["because", "through", "between", "another", "example", "something", "usually", "already", "what", "when", "with", "from", "into", "your", "that", "this", "than", "them", "they", "each", "every", "only", "more", "most", "less", "does", "make", "makes", "uses", "using", "about", "first", "start", "small", "simple", "without"]);

function keywordsFor(lesson: Lesson): TeachPlan["keywords"] {
  const out: TeachPlan["keywords"] = [];
  for (const idea of lesson.ideas) {
    const words = idea.h
      .replace(/[^A-Za-z0-9\- ]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !STOP.has(w.toLowerCase()));
    if (!words.length) continue;
    const word = words.reduce((a, b) => (b.length > a.length ? b : a));
    const lower = word.toLowerCase();
    if (out.some((k) => k.word === lower)) continue;
    // Accept the heading word, or any distinctive (7+ letter) word from the idea's explanation.
    const extra = idea.p
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 7 && !STOP.has(w));
    const stems = [...new Set([lower, ...extra].map(stemOf))];
    out.push({ word: lower, stems, idea: idea.h });
  }
  return out.slice(0, 5);
}

/** A deterministic plan per lesson and round: 2 planted mistakes, 2 true statements, shuffled. */
export function teachPlan(lesson: Lesson, round = 0): TeachPlan {
  const rng = createRng(hashString(`${lesson.slug}#teach${round}`));
  const quiz = rng.shuffle([...lesson.quiz]);
  const falses: RoboLine[] = [];
  const used = new Set<QuizItem>();
  for (const item of quiz) {
    if (falses.length === 2) break;
    const line = falseLine(item, rng);
    if (line) {
      falses.push(line);
      used.add(item);
    }
  }
  const trueQuiz = quiz.filter((q) => !used.has(q)).map(trueQuizLine).find(Boolean);
  const idea = rng.pick(lesson.ideas);
  const trueIdea: RoboLine = { asked: `Explain “${idea.h}”`, says: idea.p, correct: true, why: "That's exactly what the key idea says." };
  const lines = rng.shuffle([...falses, trueIdea, ...(trueQuiz ? [trueQuiz] : [])]);
  // "But why?": take a quiz item Bit got right and ask for the reason behind it.
  const whyItem = quiz.find((q) => !used.has(q) && !q.order && q.why.length > 15);
  const otherWhys = rng.shuffle(lesson.quiz.filter((q) => q !== whyItem && q.why !== whyItem?.why).map((q) => q.why)).slice(0, 2);
  const why =
    whyItem && otherWhys.length === 2
      ? { asked: strip(whyItem.q), says: whyItem.options ? whyItem.options[0] : withUnit(whyItem.answer ?? 0, whyItem.unit), options: [whyItem.why, ...otherWhys] }
      : undefined;
  return { keywords: keywordsFor(lesson), lines, why };
}
