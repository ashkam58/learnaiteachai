import type { LabSlug } from "@/labs/registry";
import type { Rng } from "@/lib/rng";

/** 1 = easy warm-up, 2 = medium, 3 = hard / boss. */
export type Level = 1 | 2 | 3;

export interface ChoiceStep {
  kind: "choice";
  prompt?: string;
  options: string[];
  answer: number;
  /** Explanation shown when the learner picks option i (and it is wrong). */
  why?: (string | undefined)[];
}

export interface NumberStep {
  kind: "number";
  prompt?: string;
  answer: number;
  tolerance?: number;
  unit?: string;
  /** Common wrong answers and what each one usually means. */
  traps?: { value: number; why: string }[];
}

export interface OrderStep {
  kind: "order";
  prompt?: string;
  /** Items in the order they are first shown (shuffled). */
  items: string[];
  /** Items in the correct order. */
  answer: string[];
}

export type Step = ChoiceStep | NumberStep | OrderStep;

export interface QuestionBody {
  prompt: string;
  /** Optional monospace block: a table, grid or equation. */
  code?: string;
  steps: Step[];
  hint: string;
  /** Worked solution, one line per step. */
  solution: string[];
}

export interface Question extends QuestionBody {
  id: string;
  gen: string;
  /** A lab slug, or "lesson:<slug>" for curriculum quizzes. */
  lab: LabSlug | string;
  level: Level;
  concept: string;
}

export interface Generator {
  id: string;
  /** A lab, or "lesson:<slug>" for drills that belong to a curriculum lesson. */
  lab: LabSlug | `lesson:${string}`;
  level: Level;
  concept: string;
  /** Short name for the teacher answer key. */
  label: string;
  make: (rng: Rng) => QuestionBody;
}

export type Lens = "explorer" | "builder" | "engineer";
export type RoundKind = "warmup" | "core" | "boss" | "review" | "daily" | "quiz" | "drill";
