/**
 * Interactive "step" lessons: a lesson is split into short parts (5–8 minutes each), and a
 * part is a run of small cards where the learner DOES something on every card: predicts
 * output, drags, orders lines, spots a bug, moves a slider until a goal is met, or runs real
 * Python. Each part ends with a 3-question skills check.
 *
 * Every program in this file format is checked by tests/steps.test.ts with real Python:
 * predicted outputs, "out" choices, filled-in blanks, Parsons orders, run-step answers and
 * the line-by-line traces in traces.json. Content is data only (no functions), so a server
 * page can hand it straight to the client player.
 */
import type { Lens } from "@/practice/types";

export type { Lens };

/** Interactive visuals. Explore steps give one a goal; read steps can show one freely. */
export type Visual =
  | {
      /** n dots shared into groups of d: shows n // d, n % d and n / d. */
      kind: "dots";
      n: number;
      d: number;
      lockN?: boolean;
      lockD?: boolean;
      maxN?: number;
      maxD?: number;
    }
  | {
      /** A string as cells with the gaps numbered; two handles pick s[start:stop]. */
      kind: "slice";
      text: string;
      start: number;
      stop: number;
      name?: string;
    }
  | {
      /** range(start, stop, step) as hops along a number line. */
      kind: "range";
      start: number;
      stop: number;
      step: number;
      max?: number;
    }
  | {
      /**
       * A model that learns one rule: "say labels[1] when the feature is at least the threshold".
       * Items are labelled examples; groups (e.g. daylight vs evening photos) get their own row,
       * so mistakes per group are visible (used to show where bias comes from).
       */
      kind: "threshold";
      feature: string;
      labels: [string, string];
      items: { v: number; y: 0 | 1; g?: number }[];
      groups?: string[];
      value: number;
      min: number;
      max: number;
      /** Show a fixed rule (an already-trained model) instead of a slider. */
      locked?: boolean;
    }
  | {
      /**
       * Next-word prediction: from the text so far, the model offers likely next words. Keys are the
       * full text so far; a text with no entry is the end of the answer. Probabilities are illustrative.
       */
      kind: "nextword";
      start: string;
      next: Record<string, { w: string; p: number }[]>;
    }
  | {
      /** One variable on a slider flowing through an if / elif / else chain. */
      kind: "branch";
      name: string;
      value: number;
      min: number;
      max: number;
      branches: { op?: ">=" | ">" | "<=" | "<" | "=="; n?: number; body: string }[];
    };

export type Goal =
  | { kind: "dots"; n?: number; d?: number; quotient?: number; remainder?: number }
  | { kind: "slice"; result: string }
  | { kind: "range"; list: number[] }
  | { kind: "branch"; branch?: number; value?: number }
  | { kind: "threshold"; maxMistakes: number; perGroup?: true }
  | { kind: "nextword"; text?: string; end?: true };

interface Base {
  id: string;
  title?: string;
  /** Short explanation. `code` in backticks and **bold** are formatted. */
  text?: string;
  /** Only show this card on these learning paths (default: every path). */
  lens?: Lens[];
  /** A deeper note for people who already code. Shown on the Engineer path. */
  pro?: boolean;
}

export interface ReadStep extends Base {
  kind: "read";
  code?: string;
  visual?: Visual;
}

export interface ChoiceStep extends Base {
  kind: "choice";
  q: string;
  code?: string;
  options: { t: string; ok?: true; why?: string }[];
  /** The right option is exactly what `code` prints (checked by the tests). */
  out?: true;
  explain: string;
}

export interface PredictStep extends Base {
  kind: "predict";
  q?: string;
  code: string;
  /** Exactly what the program prints (trailing spaces ignored). */
  answer: string;
  accept?: string[];
  explain: string;
}

export interface BlankStep extends Base {
  kind: "blank";
  q: string;
  /** Use [[0]], [[1]] … where the gaps go. */
  code: string;
  blanks: { options: string[]; answer: string }[];
  /** What the completed program prints (checked by the tests). */
  expect?: string;
  explain: string;
}

export interface OrderStep extends Base {
  kind: "order";
  q: string;
  /** Plain sentences, not code (shown in the normal font). */
  plain?: true;
  /** Lines shown fixed at the top. */
  given?: string[];
  /** The remaining lines, in the correct order (shuffled when shown). Keep indentation. */
  lines: string[];
  /** What given + lines prints when run (checked by the tests). */
  expect?: string;
  explain: string;
}

export interface BugStep extends Base {
  kind: "bug";
  q: string;
  /** Plain sentences, one per line, not code ("tap the made-up fact"). */
  plain?: true;
  code: string;
  /** 1-based line number of the bug. */
  line: number;
  explain: string;
}

export interface SortStep extends Base {
  kind: "sort";
  q: string;
  /** Everyday phrases, not code values (shown in the normal font). */
  plain?: true;
  /** Nudge after a wrong drop, e.g. "Quotes? A decimal point?" */
  miss?: string;
  buckets: string[];
  items: { t: string; b: number }[];
  explain: string;
}

export interface ExploreStep extends Base {
  kind: "explore";
  q: string;
  visual: Visual;
  goal: Goal;
  explain: string;
}

export interface TraceStep extends Base {
  kind: "trace";
  q?: string;
  code: string;
  view?: "vars" | "names";
  /** Pause on the hit-th time `line` is about to run (or at the end) and ask for a variable's value. */
  ask?: { line: number | "end"; hit?: number; name: string };
  explain?: string;
}

export interface RunStep extends Base {
  kind: "run";
  q: string;
  starter: string;
  solution: string;
  checks: { label: string; code: string }[];
  hint: string;
  explain: string;
}

export type StepDef = ReadStep | ChoiceStep | PredictStep | BlankStep | OrderStep | BugStep | SortStep | ExploreStep | TraceStep | RunStep;

/** Steps allowed in a skills check: auto-marked, no long reading. */
export type CheckDef = ChoiceStep | PredictStep | BlankStep;

export interface Part {
  id: string;
  title: string;
  minutes: number;
  /** What you can do after this part, in one line. */
  goal: string;
  steps: StepDef[];
  check: CheckDef[];
}

export interface StepLesson {
  lesson: string;
  /** Where this follows Think Python (3rd ed.), for the book map and Read deeper. */
  thinkPython?: { ch: number; title: string }[];
  parts: Part[];
}

/** One recorded run of a program, line by line (from public/py/harness.py). */
export interface TraceFrame {
  line: number;
  vars: Record<string, string>;
  out: string;
  end?: true;
}
