import { traceKey } from "./logic";
import { controlFlowSteps } from "./control-flow";
import TRACES from "./traces.json";
import type { StepLesson, TraceFrame } from "./types";
import { variablesSteps } from "./variables";

export type * from "./types";
export { askFrame, traceKey } from "./logic";

/** Lessons rebuilt as interactive step lessons (the pilot: Python Foundations 1.1 and 1.2). */
export const STEP_LESSONS: StepLesson[] = [variablesSteps, controlFlowSteps];

export const stepLessonFor = (slug: string) => STEP_LESSONS.find((s) => s.lesson === slug);

const ALL_TRACES = TRACES as Record<string, TraceFrame[]>;

/** The recorded line-by-line runs a step lesson needs (small, so a page only ships its own). */
export function tracesFor(lesson: StepLesson): Record<string, TraceFrame[]> {
  const out: Record<string, TraceFrame[]> = {};
  for (const part of lesson.parts)
    for (const s of part.steps)
      if (s.kind === "trace") {
        const k = traceKey(s.code);
        if (ALL_TRACES[k]) out[k] = ALL_TRACES[k];
      }
  return out;
}
