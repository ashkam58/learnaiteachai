import type { Rng } from "@/lib/rng";
import type { ChoiceStep, NumberStep, OrderStep } from "./types";

/** Clean number for display: no float noise, true minus sign. */
export function fmt(n: number): string {
  const r = Math.round(n * 10000) / 10000;
  const s = String(Object.is(r, -0) ? 0 : r);
  return s.startsWith("-") ? `−${s.slice(1)}` : s;
}

/** Wrap negatives in brackets inside expressions: 3 × (−2). */
export function paren(n: number): string {
  return n < 0 ? `(${fmt(n)})` : fmt(n);
}

/** Multiple choice with the correct option shuffled in; `why` maps wrong options to feedback. */
export function mcq(
  rng: Rng,
  correct: string,
  distractors: string[],
  why: Record<string, string> = {},
  prompt?: string,
): ChoiceStep {
  const uniq = Array.from(new Set(distractors.filter((d) => d !== correct)));
  const options = rng.shuffle([correct, ...uniq]);
  return {
    kind: "choice",
    prompt,
    options,
    answer: options.indexOf(correct),
    why: options.map((o) => why[o]),
  };
}

/** Multiple choice whose options keep a fixed, meaningful order (e.g. 0 / 1, left / right). */
export function fixedChoice(options: string[], correct: string, why: Record<string, string> = {}, prompt?: string): ChoiceStep {
  return { kind: "choice", prompt, options, answer: options.indexOf(correct), why: options.map((o) => why[o]) };
}

export function numStep(answer: number, opts: Omit<NumberStep, "kind" | "answer"> = {}): NumberStep {
  const tolerance = opts.tolerance ?? 1e-6;
  // A "common mistake" that happens to equal the right answer (2 × 2 = 2 + 2) would mislead: drop it.
  const traps = opts.traps?.filter((t) => Math.abs(t.value - answer) > tolerance);
  return { kind: "number", answer, ...opts, tolerance, traps };
}

export function orderStep(rng: Rng, correct: string[], prompt?: string): OrderStep {
  let items = rng.shuffle(correct);
  // Never start already solved.
  for (let i = 0; i < 5 && items.every((v, k) => v === correct[k]); i++) items = rng.shuffle(correct);
  if (items.every((v, k) => v === correct[k])) items = [...correct].reverse();
  return { kind: "order", prompt, items, answer: correct };
}

/** Pick `n` distinct items. */
export function sample<T>(rng: Rng, items: readonly T[], n: number): T[] {
  return rng.shuffle(items).slice(0, n);
}

/** Numbers within tolerance count as equal. */
export function close(a: number, b: number, tol = 1e-6): boolean {
  return Math.abs(a - b) <= tol;
}

/** Parse a learner's typed number: accepts the true minus sign, commas, spaces and fractions like 3/4. */
export function parseNumber(raw: string): number | null {
  const s = raw.replace(/[−–]/g, "-").replace(/[,\s₹$%]/g, "");
  if (!s) return null;
  const frac = s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (frac) {
    const d = Number(frac[2]);
    return d === 0 ? null : Number(frac[1]) / d;
  }
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  return Number(s);
}
