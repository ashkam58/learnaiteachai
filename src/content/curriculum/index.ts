import { LABS, type LabSlug } from "@/labs/registry";
import { createRng, hashString } from "@/lib/rng";
import { mcq, numStep, orderStep } from "@/practice/helpers";
import type { Question, Step } from "@/practice/types";
import { BOOKS } from "./books";
import { m0 } from "./m0-ai-everyone";
import { m1 } from "./m1-python";
import { m2 } from "./m2-dsa";
import { m3 } from "./m3-data";
import { m4 } from "./m4-prep";
import { m5 } from "./m5-features";
import { m6 } from "./m6-ml";
import { m7 } from "./m7-llm";
import type { Lesson, Module } from "./types";
import { EXTRA_LESSONS } from "./extra";

export { BOOKS };
export type { Lesson, Module };

/** Insert the extra book topics after the lesson each one follows. */
function withExtras(m: Module): Module {
  const lessons: Lesson[] = [];
  const pending = (after: string) => EXTRA_LESSONS.filter((x) => x.module === m.slug && x.after === after).map((x) => x.lesson);
  const place = (l: Lesson) => {
    lessons.push(l);
    for (const extra of pending(l.slug)) place(extra);
  };
  m.lessons.forEach(place);
  return { ...m, lessons };
}

export const MODULES: Module[] = [m0, m1, m2, m3, m4, m5, m6, m7].map(withExtras);

export const ALL_LESSONS: { module: Module; lesson: Lesson }[] = MODULES.flatMap((module) =>
  module.lessons.map((lesson) => ({ module, lesson })),
);

export const moduleBySlug = (slug: string) => MODULES.find((m) => m.slug === slug);
export const lessonBySlug = (slug: string) => ALL_LESSONS.find((x) => x.lesson.slug === slug);

export function neighbours(slug: string) {
  const i = ALL_LESSONS.findIndex((x) => x.lesson.slug === slug);
  return { prev: i > 0 ? ALL_LESSONS[i - 1] : undefined, next: i >= 0 ? ALL_LESSONS[i + 1] : undefined };
}

export const lessonPath = (moduleSlug: string, lessonSlug: string) => `/curriculum/${moduleSlug}/${lessonSlug}`;

/** Up to 3 lessons that share a reference book chapter or module, excluding the lesson's direct neighbours. */
export function relatedLessons(slug: string, n = 3) {
  const me = lessonBySlug(slug);
  if (!me) return [];
  const { prev, next } = neighbours(slug);
  const skip = new Set([slug, prev?.lesson.slug, next?.lesson.slug]);
  const myBooks = new Set(me.lesson.refs.map((r) => r.book));
  const score = (x: (typeof ALL_LESSONS)[number]) =>
    x.lesson.refs.filter((r) => myBooks.has(r.book)).length * 2 + (x.module.slug === me.module.slug ? 1 : 0) + (x.lesson.lab && x.lesson.lab === me.lesson.lab ? 3 : 0);
  return ALL_LESSONS.filter((x) => !skip.has(x.lesson.slug))
    .map((x) => ({ x, s: score(x), d: Math.abs(ALL_LESSONS.indexOf(x) - ALL_LESSONS.indexOf(me)) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.d - b.d)
    .slice(0, n)
    .map((r) => r.x);
}

/** Turn a lesson's authored quiz into Questions the practice engine can run. */
export function lessonQuestions(lesson: Lesson): Question[] {
  return lesson.quiz.map((item, i) => {
    const id = `${lesson.slug}#q${i + 1}`;
    const rng = createRng(hashString(id));
    let step: Step;
    if (item.order) step = orderStep(rng, item.order);
    else if (item.options) step = mcq(rng, item.options[0], item.options.slice(1));
    else step = numStep(item.answer ?? 0, { tolerance: item.tolerance ?? 1e-6, unit: item.unit });
    return {
      id,
      gen: id,
      lab: `lesson:${lesson.slug}`,
      level: item.code || item.order ? 2 : 1,
      concept: lesson.slug,
      prompt: item.q,
      code: item.code,
      steps: [step],
      hint: item.hint ?? "Look back at the key ideas in this lesson.",
      solution: [item.why],
    };
  });
}

/** Rebuild a lesson question from its id (used by spaced review). */
export function lessonQuestionById(id: string): Question | undefined {
  const [slug] = id.split("#");
  const found = lessonBySlug(slug);
  return found ? lessonQuestions(found.lesson).find((q) => q.id === id) : undefined;
}

// ---------- tracks a teacher can assign ----------

export interface Track {
  id: string;
  title: string;
  ages: string;
  description: string;
  items: string[]; // "lab:<slug>" or "lesson:<slug>"
}

const labItems = (slugs: LabSlug[]) => slugs.map((s) => `lab:${s}`);
const moduleItems = (...mods: Module[]) => mods.flatMap((m) => (moduleBySlug(m.slug) ?? m).lessons.map((l) => `lesson:${l.slug}`)); // merged modules include the extra lessons

export const TRACKS: Track[] = [
  {
    id: "ai-explorers",
    title: "AI Explorers",
    ages: "8–12",
    description: "Season 1 labs: data, neurons, learning, vision and language, through play.",
    items: [...moduleItems(m0), ...labItems(LABS.map((l) => l.slug))],
  },
  {
    id: "python-and-data",
    title: "Python and Data",
    ages: "12–16",
    description: "Python foundations and data analysis with NumPy, pandas and Matplotlib, with AI labs for intuition.",
    items: [...labItems(["teach-a-machine", "build-a-neuron", "how-computers-see"]), ...moduleItems(m1, m3)],
  },
  {
    id: "ai-engineer",
    title: "AI & Machine Learning Engineer",
    ages: "15+ and adults",
    description: "The full path: labs, Python, algorithms, data analysis, data preparation, feature engineering and machine learning.",
    items: [...moduleItems(m0), ...labItems(LABS.map((l) => l.slug)), ...moduleItems(m1, m2, m3, m4, m5, m6, m7)],
  },
];

export const trackById = (id: string | null | undefined) => TRACKS.find((t) => t.id === id);

export function itemInfo(item: string): { title: string; href: string; kind: "lab" | "lesson"; group: string } | undefined {
  const [kind, slug] = item.split(":");
  if (kind === "lab") {
    const lab = LABS.find((l) => l.slug === slug);
    return lab ? { title: lab.title, href: `/learn/${lab.slug}`, kind: "lab", group: "Season 1 labs" } : undefined;
  }
  const found = lessonBySlug(slug);
  return found
    ? { title: found.lesson.title, href: lessonPath(found.module.slug, found.lesson.slug), kind: "lesson", group: `Module ${found.module.n}: ${found.module.title}` }
    : undefined;
}

export const TOTAL_QUIZ_QUESTIONS = ALL_LESSONS.reduce((n, x) => n + x.lesson.quiz.length, 0);
