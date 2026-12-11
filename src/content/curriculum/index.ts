import { LABS, type LabSlug } from "@/labs/registry";
import { createRng, hashString } from "@/lib/rng";
import { mcq, numStep, orderStep } from "@/practice/helpers";
import type { Question, Step } from "@/practice/types";
import { BOOKS } from "./books";
import { m1 } from "./m1-python";
import { m2 } from "./m2-dsa";
import { m3 } from "./m3-data";
import { m4 } from "./m4-prep";
import { m5 } from "./m5-features";
import { m6 } from "./m6-ml";
import type { Lesson, Module } from "./types";

export { BOOKS };
export type { Lesson, Module };

export const MODULES: Module[] = [m1, m2, m3, m4, m5, m6];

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
const moduleItems = (...mods: Module[]) => mods.flatMap((m) => m.lessons.map((l) => `lesson:${l.slug}`));

export const TRACKS: Track[] = [
  {
    id: "ai-explorers",
    title: "AI Explorers",
    ages: "8–12",
    description: "Season 1 labs: data, neurons, learning, vision and language, through play.",
    items: labItems(LABS.map((l) => l.slug)),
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
    items: [...labItems(LABS.map((l) => l.slug)), ...moduleItems(m1, m2, m3, m4, m5, m6)],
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
