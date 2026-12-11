import type { Generator } from "../types";
import { fixedChoice, fmt, mcq, numStep, paren, sample } from "../helpers";

const LAB = "word-map" as const;

const d2 = (a: number[], b: number[]) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const pt = (p: number[]) => `(${fmt(p[0])}, ${fmt(p[1])})`;

const FAMILIES: [string, string, string, string, string][] = [
  // A − B + C ≈ D, plus a decoy
  ["king", "man", "woman", "queen", "prince"],
  ["puppy", "dog", "cat", "kitten", "lion"],
  ["walked", "walk", "swim", "swam", "swimming"],
  ["bigger", "big", "small", "smaller", "tiny"],
  ["Paris", "France", "Japan", "Tokyo", "Kyoto"],
];

export const embedGens: Generator[] = [
  {
    id: "em-line",
    lab: LAB,
    level: 1,
    concept: "distance",
    label: "Closest word on a line",
    make(rng) {
      const words = sample(rng, ["cat", "dog", "lion", "apple", "mango", "bus", "car", "train"], 4);
      for (;;) {
        const pos = sample(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 4);
        const q = 0;
        const dists = pos.map((p, i) => (i === q ? Infinity : Math.abs(p - pos[q])));
        const min = Math.min(...dists);
        if (dists.filter((d) => d === min).length !== 1) continue;
        const ans = words[dists.indexOf(min)];
        return {
          prompt: `On a one-number meaning line, words sit at these spots. Which word is closest to “${words[q]}”?`,
          code: words.map((w, i) => `${w.padEnd(6)} at ${pos[i]}`).join("\n"),
          steps: [fixedChoice(words.slice(1), ans)],
          hint: `Distance on a line = the difference between positions. “${words[q]}” is at ${pos[q]}.`,
          solution: words.slice(1).map((w, i) => `${w}: |${pos[i + 1]} − ${pos[q]}| = ${Math.abs(pos[i + 1] - pos[q])}`).concat(`Closest: ${ans}.`),
        };
      }
    },
  },
  {
    id: "em-distance",
    lab: LAB,
    level: 2,
    concept: "distance",
    label: "Distance between two words",
    make(rng) {
      const [dx, dy, dist] = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5]]);
      const a = [rng.int(0, 6), rng.int(0, 6)];
      const b = [a[0] + dx * rng.pick([1, -1]), a[1] + dy * rng.pick([1, -1])];
      const [w1, w2] = rng.pick([["happy", "joyful"], ["cat", "tiger"], ["car", "truck"], ["rain", "storm"]]);
      return {
        prompt: `“${w1}” is at ${pt(a)} and “${w2}” is at ${pt(b)} on the word map. How far apart are they?`,
        steps: [
          numStep(dx, { prompt: "Across: Δx = |x₁ − x₂| = ?" }),
          numStep(dy, { prompt: "Up/down: Δy = |y₁ − y₂| = ?" }),
          numStep(dist, { prompt: "Distance = √(Δx² + Δy²) = ?", traps: [{ value: dx + dy, why: "That's walking along the grid lines. Straight-line distance uses Pythagoras." }] }),
        ],
        hint: "Make a right-angled triangle: Δx across, Δy up, distance is the long side.",
        solution: [`Δx = |${fmt(a[0])} − ${paren(b[0])}| = ${dx}`, `Δy = |${fmt(a[1])} − ${paren(b[1])}| = ${dy}`, `√(${dx}² + ${dy}²) = √${dx * dx + dy * dy} = ${dist}`],
      };
    },
  },
  {
    id: "em-nearest",
    lab: LAB,
    level: 2,
    concept: "nearest",
    label: "Nearest neighbour on the map",
    make(rng) {
      const [query, ...cands] = rng.pick([
        ["kitten", "cat", "car", "pizza", "rocket"],
        ["mango", "banana", "bus", "tiger", "king"],
        ["bus", "train", "apple", "dog", "song"],
        ["queen", "king", "carrot", "bike", "cloud"],
      ]);
      for (;;) {
        const qp = [rng.int(0, 9), rng.int(0, 9)];
        const pts = cands.map(() => [rng.int(0, 9), rng.int(0, 9)]);
        const ds = pts.map((p) => d2(p, qp));
        const min = Math.min(...ds);
        if (ds.filter((d) => d === min).length !== 1 || min === 0) continue;
        const ans = cands[ds.indexOf(min)];
        const why: Record<string, string> = {};
        cands.forEach((c, i) => (why[c] = `Squared distance to ${c} is ${ds[i]}; ${ans} is only ${min}.`));
        return {
          prompt: `Which word is the nearest neighbour of “${query}” at ${pt(qp)}?`,
          code: cands.map((c, i) => `${c.padEnd(7)} ${pt(pts[i])}`).join("\n"),
          steps: [fixedChoice(cands, ans, why)],
          hint: "Compare Δx² + Δy² for each word. No need for the square root to find the smallest.",
          solution: cands.map((c, i) => `${c}: (${pts[i][0]}−${qp[0]})² + (${pts[i][1]}−${qp[1]})² = ${ds[i]}`).concat(`Nearest: ${ans}.`),
        };
      }
    },
  },
  {
    id: "em-analogy",
    lab: LAB,
    level: 3,
    concept: "analogy",
    label: "Vector arithmetic analogy",
    make(rng) {
      const [A, B, C, D, decoy] = rng.pick(FAMILIES);
      const base = [rng.int(1, 4), rng.int(1, 4)];
      const off1 = [rng.int(2, 4), rng.int(-1, 1)]; // B → A direction
      const off2 = [rng.int(-1, 1), rng.int(2, 4)]; // B → C direction
      const vB = base, vA = [base[0] + off1[0], base[1] + off1[1]], vC = [base[0] + off2[0], base[1] + off2[1]];
      const vD = [vA[0] - vB[0] + vC[0], vA[1] - vB[1] + vC[1]];
      const vDecoy = [vD[0] - 2, vD[1] + 1];
      const res = vD;
      return {
        prompt: `Do maths with meaning: ${A} − ${B} + ${C} = ?`,
        code: `${A.padEnd(7)} ${pt(vA)}\n${B.padEnd(7)} ${pt(vB)}\n${C.padEnd(7)} ${pt(vC)}\n${D.padEnd(7)} ${pt(vD)}\n${decoy.padEnd(7)} ${pt(vDecoy)}`,
        steps: [
          numStep(res[0], { prompt: `x: ${fmt(vA[0])} − ${fmt(vB[0])} + ${fmt(vC[0])} = ?` }),
          numStep(res[1], { prompt: `y: ${fmt(vA[1])} − ${fmt(vB[1])} + ${paren(vC[1])} = ?` }),
          mcq(rng, D, [decoy, A, C], {}, `Which word sits at ${pt(res)}?`),
        ],
        hint: "Do x and y separately: subtract B's number, add C's number.",
        solution: [`x = ${fmt(vA[0])} − ${fmt(vB[0])} + ${fmt(vC[0])} = ${fmt(res[0])}`, `y = ${fmt(vA[1])} − ${fmt(vB[1])} + ${fmt(vC[1])} = ${fmt(res[1])}`, `${pt(res)} is where “${D}” sits.`],
      };
    },
  },
  {
    id: "em-dot",
    lab: LAB,
    level: 3,
    concept: "dot-product",
    label: "Dot product and direction",
    make(rng) {
      const nz = () => { let v = 0; while (v === 0) v = rng.int(-4, 4); return v; };
      const a = [nz(), nz()], b = [nz(), rng.int(-4, 4)];
      const dot = a[0] * b[0] + a[1] * b[1];
      const dir = dot > 0 ? "Similar direction (dot > 0)" : dot < 0 ? "Opposite-ish directions (dot < 0)" : "At right angles (dot = 0)";
      return {
        prompt: `Embedding vectors a = ${pt(a)} and b = ${pt(b)}. Compute the dot product a·b = a₁b₁ + a₂b₂.`,
        steps: [
          numStep(dot, { traps: [{ value: a[0] * b[1] + a[1] * b[0], why: "Multiply matching positions: first×first, second×second." }] }),
          fixedChoice(["Similar direction (dot > 0)", "At right angles (dot = 0)", "Opposite-ish directions (dot < 0)"], dir, {}, "So the two vectors point in…"),
        ],
        hint: "first × first, plus second × second.",
        solution: [`a·b = ${paren(a[0])}×${paren(b[0])} + ${paren(a[1])}×${paren(b[1])} = ${fmt(dot)}`, dir + "."],
      };
    },
  },
  {
    id: "em-ideas",
    lab: LAB,
    level: 1,
    concept: "embedding-idea",
    label: "What embeddings are",
    make(rng) {
      const pool = [
        { q: "On a good word map, where would “kitten” most likely be?", a: "Close to “cat”", d: ["Close to “bus”", "Exactly in the middle", "Far from every word"], h: "Similar meaning, nearby spot." },
        { q: "A word embedding is…", a: "A list of numbers that stands for a word's meaning", d: ["A picture of the word", "The word's dictionary page", "The number of letters in the word"], h: "Each number is like a coordinate." },
        { q: "Real AI models use how many numbers per word?", a: "Hundreds or thousands", d: ["Exactly 2", "Exactly 26", "Just 1"], h: "Our map is flat (2 numbers) so we can see it." },
        { q: "Two words are 0.5 apart and two others are 6 apart. Which pair is more similar in meaning?", a: "The pair 0.5 apart", d: ["The pair 6 apart", "They are equally similar", "Distance says nothing about meaning"], h: "Closer = more similar." },
      ];
      const p = rng.pick(pool);
      return { prompt: p.q, steps: [mcq(rng, p.a, p.d)], hint: p.h, solution: [p.a + "."] };
    },
  },
];
