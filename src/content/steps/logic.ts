/** Pure logic shared by the step-lesson visuals and the tests, so a goal the tests prove reachable is the goal the UI checks. */
import { hashString } from "@/lib/rng";
import type { Goal, TraceFrame, Visual } from "./types";

/** Key for a program in traces.json. */
export const traceKey = (code: string) => hashString(`trace:${code}`).toString(36);

export const RANGE_STEP_MAX = 4;

export function pyRange(a: number, b: number, c: number): number[] {
  const out: number[] = [];
  if (c > 0) for (let x = a; x < b; x += c) out.push(x);
  else if (c < 0) for (let x = a; x > b; x += c) out.push(x);
  return out;
}

export function branchTaken(branches: Extract<Visual, { kind: "branch" }>["branches"], v: number): number {
  for (let i = 0; i < branches.length; i++) {
    const { op, n } = branches[i];
    if (op === undefined || n === undefined) return i;
    const ok = op === ">=" ? v >= n : op === ">" ? v > n : op === "<=" ? v <= n : op === "<" ? v < n : v === n;
    if (ok) return i;
  }
  return branches.length;
}

/** What a learner currently sees in a visual (its sliders and handles). */
export type VisualState =
  | { kind: "dots"; n: number; d: number }
  | { kind: "slice"; start: number; stop: number; text: string }
  | { kind: "range"; start: number; stop: number; step: number }
  | { kind: "branch"; value: number; branch: number };

export function goalMet(goal: Goal, s: VisualState): boolean {
  if (goal.kind !== s.kind) return false;
  if (goal.kind === "dots" && s.kind === "dots") {
    const q = Math.floor(s.n / s.d);
    const r = s.n % s.d;
    return (goal.n ?? s.n) === s.n && (goal.d ?? s.d) === s.d && (goal.quotient ?? q) === q && (goal.remainder ?? r) === r;
  }
  if (goal.kind === "slice" && s.kind === "slice") return s.text.slice(s.start, s.stop) === goal.result;
  if (goal.kind === "range" && s.kind === "range") {
    const xs = pyRange(s.start, s.stop, s.step);
    return xs.length === goal.list.length && xs.every((x, i) => x === goal.list[i]);
  }
  if (goal.kind === "branch" && s.kind === "branch") return (goal.branch ?? s.branch) === s.branch && (goal.value ?? s.value) === s.value;
  return false;
}

/** Every state a visual's controls can reach (small domains, so the tests can try them all). */
export function* reachable(v: Visual): Generator<VisualState> {
  if (v.kind === "dots") {
    const ns = v.lockN ? [v.n] : Array.from({ length: v.maxN ?? 30 }, (_, i) => i + 1);
    const ds = v.lockD ? [v.d] : Array.from({ length: v.maxD ?? 9 }, (_, i) => i + 1);
    for (const n of ns) for (const d of ds) yield { kind: "dots", n, d };
  } else if (v.kind === "slice") {
    for (let a = 0; a <= v.text.length; a++) for (let b = a; b <= v.text.length; b++) yield { kind: "slice", start: a, stop: b, text: v.text };
  } else if (v.kind === "range") {
    const max = v.max ?? 12;
    for (let a = 0; a <= max; a++) for (let b = 0; b <= max; b++) for (let c = 1; c <= RANGE_STEP_MAX; c++) yield { kind: "range", start: a, stop: b, step: c };
  } else {
    for (let x = v.min; x <= v.max; x++) yield { kind: "branch", value: x, branch: branchTaken(v.branches, x) };
  }
}

/** Split code with [[0]] gaps into text and gap pieces. */
export function splitBlanks(code: string): (string | number)[] {
  return code.split(/\[\[(\d+)\]\]/).map((p, i) => (i % 2 ? Number(p) : p));
}

export function fillBlanks(code: string, fills: string[]): string {
  return code.replace(/\[\[(\d+)\]\]/g, (_, i) => fills[Number(i)] ?? "");
}

/** Compare printed output the way a person would: trailing spaces and blank last lines don't count. */
export function sameOutput(a: string, b: string): boolean {
  const norm = (s: string) => s.replace(/\r/g, "").replace(/\s+$/, "").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n");
  return norm(a) === norm(b);
}

/** Index of the frame a trace question pauses on, or -1. */
export function askFrame(frames: TraceFrame[], ask: { line: number | "end"; hit?: number }): number {
  if (ask.line === "end") return frames.findIndex((f) => f.end);
  let seen = 0;
  for (let i = 0; i < frames.length; i++) {
    if (!frames[i].end && frames[i].line === ask.line && ++seen === (ask.hit ?? 1)) return i;
  }
  return -1;
}
