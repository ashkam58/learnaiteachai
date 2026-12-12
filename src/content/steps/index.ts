import { traceKey } from "./logic";
import { controlFlowSteps } from "./control-flow";
import TRACES from "./traces.json";
import type { StepLesson, TraceFrame } from "./types";
import { variablesSteps } from "./variables";
import { biasSteps, chatbotsSteps, whatIsAiSteps } from "./ai-everyone";

export type * from "./types";
export { askFrame, traceKey } from "./logic";

/** Lessons built as interactive step lessons: AI for Everyone, and Python Foundations 1.1 and 1.2. */
export const STEP_LESSONS: StepLesson[] = [whatIsAiSteps, chatbotsSteps, biasSteps, variablesSteps, controlFlowSteps];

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
