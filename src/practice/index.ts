import type { LabSlug } from "@/labs/registry";
import { createRng, hashString } from "@/lib/rng";
import type { Generator, Lens, Level, Question, RoundKind } from "./types";
import { teachGens } from "./gens/teach";
import { neuronGens } from "./gens/neuron";
import { descentGens } from "./gens/descent";
import { visionGens } from "./gens/vision";
import { tokenGens } from "./gens/tokens";
import { nextWordGens } from "./gens/nextword";
import { embedGens } from "./gens/embed";
import { pythonGens } from "./gens/python";
import { aiGens } from "./gens/ai";

export const GENERATORS: Generator[] = [
  ...teachGens,
  ...neuronGens,
  ...descentGens,
  ...visionGens,
  ...tokenGens,
  ...nextWordGens,
  ...embedGens,
  ...pythonGens,
  ...aiGens,
];

const BY_ID = new Map(GENERATORS.map((g) => [g.id, g]));
export const generatorById = (id: string) => BY_ID.get(id);
export const generatorsFor = (lab: LabSlug | `lesson:${string}`) => GENERATORS.filter((g) => g.lab === lab);

export const CONCEPTS: Record<string, string> = {
  "threshold-rule": "Threshold rules",
  accuracy: "Accuracy",
  "train-test": "Training vs test data",
  "ml-workflow": "The ML workflow",
  "ml-vocab": "Data, labels, features",
  "weighted-sum": "Weighted sums",
  activation: "Activation (firing)",
  "bias-weight": "Weights and bias",
  "decision-boundary": "Decision boundaries",
  "perceptron-update": "Perceptron learning rule",
  loss: "Loss",
  "slope-direction": "Slope direction",
  "update-rule": "Gradient-descent update",
  "learning-rate": "Learning rate",
  pixels: "Pixels as numbers",
  rgb: "RGB colour",
  "edge-filters": "Edge filters",
  convolution: "Convolution",
  "output-size": "Output size",
  "token-count": "Counting tokens",
  subwords: "Subwords",
  "token-ids": "Token IDs",
  "context-window": "Context window",
  "token-cost": "Token cost",
  greedy: "Greedy decoding",
  probability: "Next-word probability",
  "bigram-count": "Counting bigrams",
  "sequence-prob": "Chained probability",
  temperature: "Temperature",
  "lm-idea": "What LMs do",
  distance: "Distance",
  nearest: "Nearest neighbours",
  analogy: "Vector analogies",
  "dot-product": "Dot product",
  "embedding-idea": "What embeddings are",
  "py-assign": "Assignment",
  "py-divmod": "// and %",
  "py-precedence": "Operator order",
  "py-index": "String indexing",
  "py-slice": "Slicing",
  "py-types": "Types",
  "py-strings": "String operations",
  "py-range": "range()",
  "py-accumulate": "Running totals",
  "py-if": "if / elif / else",
  "py-while": "while loops",
  "py-break": "break",
  "ai-rules": "Rules vs learning",
  "ai-threshold": "Learning a rule",
  "ai-next-word": "Next-word prediction",
  "ai-checking": "Checking AI answers",
  "ai-fairness": "Fairness and bias",
};

export function makeQuestion(gen: Generator, seed: number): Question {
  const body = gen.make(createRng(seed));
  return { ...body, id: `${gen.id}#${seed}`, gen: gen.id, lab: gen.lab, level: gen.level, concept: gen.concept };
}

/** How many questions of each level a round gets, per lens. Low floor, high ceiling. */
const MIX: Record<Lens, Record<"warmup" | "core" | "boss", Level[]>> = {
  explorer: { warmup: [1, 1, 1], core: [1, 2, 1, 2], boss: [2, 2, 3] },
  builder: { warmup: [1, 1, 2], core: [2, 1, 2, 2], boss: [2, 3, 3] },
  engineer: { warmup: [1, 2, 2], core: [2, 2, 3, 2], boss: [3, 3, 3] },
};

export function buildRound(lab: LabSlug, kind: "warmup" | "core" | "boss", lens: Lens, seed: number): Question[] {
  const rng = createRng(seed);
  const pool = generatorsFor(lab);
  const used = new Set<string>();
  return MIX[lens][kind].map((level, i) => {
    // Prefer an unused generator at this level; fall back to the nearest level.
    const order: Level[] = level === 1 ? [1, 2, 3] : level === 2 ? [2, 1, 3] : [3, 2, 1];
    let gen: Generator | undefined;
    for (const lv of order) {
      const fresh = pool.filter((g) => g.level === lv && !used.has(g.id));
      if (fresh.length) { gen = rng.pick(fresh); break; }
    }
    gen ??= rng.pick(pool.filter((g) => g.level === level).length ? pool.filter((g) => g.level === level) : pool);
    used.add(gen.id);
    return makeQuestion(gen, seed * 31 + i * 7919 + 1);
  });
}

/** A drill round for a lesson: easy to hard, mixed generators, fresh numbers. */
const DRILL_MIX: Record<Lens, Level[]> = { explorer: [1, 1, 2, 1, 2], builder: [1, 2, 2, 3, 2], engineer: [2, 2, 3, 3, 3] };
export function buildDrill(lesson: string, lens: Lens, seed: number): Question[] {
  const rng = createRng(seed);
  const pool = generatorsFor(`lesson:${lesson}`);
  if (!pool.length) return [];
  let last = "";
  return DRILL_MIX[lens].map((level, i) => {
    const near = pool.filter((g) => g.level === level && g.id !== last);
    const gen = rng.pick(near.length ? near : pool.filter((g) => g.id !== last).length ? pool.filter((g) => g.id !== last) : pool);
    last = gen.id;
    return makeQuestion(gen, seed * 17 + i * 6151 + 3);
  });
}

/** Mixed review from due generator ids (spaced repetition). */
export function buildReview(genIds: string[], seed: number, max = 5): Question[] {
  const rng = createRng(seed);
  return rng
    .shuffle(genIds.filter((id) => BY_ID.has(id)))
    .slice(0, max)
    .map((id, i) => makeQuestion(BY_ID.get(id)!, seed + i * 104729));
}

/** Question of the Day: same for everyone on the same date. */
export function questionOfTheDay(day: string): Question {
  const seed = hashString(`qotd:${day}`);
  const pool = GENERATORS.filter((g) => g.level <= 2);
  return makeQuestion(pool[seed % pool.length], seed);
}

export const ROUND_INFO: Record<RoundKind, { title: string; sub: string }> = {
  warmup: { title: "Warm-up round", sub: "Easy ones to get the gears turning" },
  core: { title: "Core round", sub: "Medium: a few steps each" },
  boss: { title: "Boss round", sub: "Hard: think it through" },
  review: { title: "Review", sub: "Ideas from earlier days, new numbers" },
  daily: { title: "Question of the Day", sub: "Everyone gets the same one today" },
  quiz: { title: "Lesson quiz", sub: "Check your understanding: 70% completes the lesson" },
  drill: { title: "Drill", sub: "Fresh numbers every round, so you can't just remember the answers" },
};
