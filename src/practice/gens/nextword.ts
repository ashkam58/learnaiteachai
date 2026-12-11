import type { Generator } from "../types";
import { fixedChoice, fmt, mcq, numStep, sample } from "../helpers";

const LAB = "next-word-machine" as const;

/** Counts that add up to `total`, all different, all ≥ 1. */
function distinctCounts(rng: Parameters<Generator["make"]>[0], k: number, total: number): number[] {
  for (;;) {
    const cuts = sample(rng, Array.from({ length: total - 1 }, (_, i) => i + 1), k - 1).sort((a, b) => a - b);
    const parts = [...cuts, total].map((c, i) => c - (i ? cuts[i - 1] : 0));
    if (new Set(parts).size === k) return parts;
  }
}

export const nextWordGens: Generator[] = [
  {
    id: "lm-most-likely",
    lab: LAB,
    level: 1,
    concept: "greedy",
    label: "Most likely next word",
    make(rng) {
      const start = rng.pick(["the", "my", "a", "robots"]);
      const words = sample(rng, ["cat", "robot", "pizza", "song", "game", "rocket", "friend", "dance"], rng.pick([3, 4]));
      const counts = distinctCounts(rng, words.length, rng.pick([10, 12, 20]));
      const best = words[counts.indexOf(Math.max(...counts))];
      return {
        prompt: `In the training text, these words came right after “${start}”. A greedy model always picks the most common one. What does it say after “${start}”?`,
        code: words.map((w, i) => `${start} → ${w.padEnd(7)} ${"■".repeat(counts[i])} ${counts[i]}`).join("\n"),
        steps: [fixedChoice(words, best)],
        hint: "Find the longest bar.",
        solution: [`“${best}” followed “${start}” ${Math.max(...counts)} times, more than any other word.`],
      };
    },
  },
  {
    id: "lm-prob",
    lab: LAB,
    level: 2,
    concept: "probability",
    label: "Counts to probability",
    make(rng) {
      const total = rng.pick([10, 20, 25, 50]);
      const words = sample(rng, ["sing", "dance", "fly", "code", "sleep"], 3);
      const counts = distinctCounts(rng, 3, total);
      const k = rng.int(0, 2);
      const pct = (counts[k] / total) * 100;
      return {
        prompt: `After “robots can”, the training text had these next words. What is P(next = “${words[k]}”) as a percent?`,
        code: words.map((w, i) => `can → ${w.padEnd(6)} ${counts[i]} times`).join("\n"),
        steps: [numStep(pct, { unit: "%", traps: [{ value: counts[k], why: `That's the count. Divide by the total (${total}) first.` }] })],
        hint: "Probability = this count ÷ all the counts added together.",
        solution: [`Total = ${counts.join(" + ")} = ${total}`, `P = ${counts[k]} ÷ ${total} = ${fmt(counts[k] / total)} = ${fmt(pct)}%`],
      };
    },
  },
  {
    id: "lm-count-text",
    lab: LAB,
    level: 2,
    concept: "bigram-count",
    label: "Count pairs in a text",
    make(rng) {
      const nouns = sample(rng, ["robot", "cat", "dog", "bird"], 3);
      const verbs = ["sings", "dances", "runs", "sleeps", "jumps"];
      const picks = [nouns[0], nouns[rng.int(0, 2)], nouns[rng.int(0, 2)], nouns[rng.int(0, 2)]];
      const sentences = picks.map((n) => `the ${n} ${rng.pick(verbs)} .`);
      const target = rng.pick(picks);
      const c = picks.filter((p) => p === target).length;
      return {
        prompt: "Here is a tiny training text (each . ends a sentence).",
        code: sentences.join(" "),
        steps: [
          numStep(c, { prompt: `How many times does “${target}” come right after “the”?` }),
          numStep(4, { prompt: "How many words in total come right after “the”?" }),
          numStep((c / 4) * 100, { prompt: `So P(“${target}” | “the”) as a percent = ?`, unit: "%" }),
        ],
        hint: "Every sentence starts with “the”, so look at the second word of each sentence.",
        solution: [`“the ${target}” appears ${c} time${c === 1 ? "" : "s"}.`, "“the” is followed by a word 4 times.", `P = ${c} ÷ 4 = ${fmt((c / 4) * 100)}%`],
      };
    },
  },
  {
    id: "lm-chain",
    lab: LAB,
    level: 3,
    concept: "sequence-prob",
    label: "Probability of a whole phrase",
    make(rng) {
      const p1 = rng.pick([0.5, 0.8, 0.4, 0.25]);
      const p2 = rng.pick([0.5, 0.2, 0.4, 0.6]);
      const p3 = rng.pick([0.5, 0.1, 0.3]);
      const [a, b, c] = rng.pick([["cat", "can", "dance"], ["robot", "will", "sing"], ["rocket", "goes", "up"]]);
      return {
        prompt: `A model starts with “the”. Multiply the step probabilities to get the chance of the whole phrase “the ${a} ${b} ${c}”.`,
        code: `P(${a} | the) = ${p1}\nP(${b} | ${a}) = ${p2}\nP(${c} | ${b}) = ${p3}`,
        steps: [
          numStep(p1 * p2, { prompt: `P(“${a} ${b}” after “the”) = ${p1} × ${p2} = ?`, tolerance: 1e-6 }),
          numStep(p1 * p2 * p3, { prompt: `P(“${a} ${b} ${c}” after “the”) = ?`, tolerance: 1e-6, traps: [{ value: p1 + p2 + p3, why: "Chained chances multiply, they don't add." }] }),
        ],
        hint: "“And then” chances multiply. The result gets smaller with every word.",
        solution: [`${p1} × ${p2} = ${fmt(p1 * p2)}`, `${fmt(p1 * p2)} × ${p3} = ${fmt(p1 * p2 * p3)}`],
      };
    },
  },
  {
    id: "lm-greedy-path",
    lab: LAB,
    level: 3,
    concept: "greedy",
    label: "Greedy decoding, three steps",
    make(rng) {
      const L1 = ["can", "will"], L2 = ["sing", "dance", "fly"], L3 = ["loudly", "today", "high"];
      const probs = (k: number) => {
        const c = distinctCounts(rng, k, 10);
        return c.map((v) => v / 10);
      };
      const rows: Record<string, { words: string[]; p: number[] }> = { robots: { words: L1, p: probs(2) } };
      for (const w of L1) rows[w] = { words: L2, p: probs(3) };
      for (const w of L2) rows[w] = { words: L3, p: probs(3) };
      const top = (w: string) => rows[w].words[rows[w].p.indexOf(Math.max(...rows[w].p))];
      const second = (w: string) => {
        const sorted = [...rows[w].p].sort((x, y) => y - x);
        return rows[w].words[rows[w].p.indexOf(sorted[1])];
      };
      const a = top("robots"), b = top(a), c = top(b);
      const show = (ws: string[]) => ["robots", ...ws].join(" ");
      const alts = [
        [second("robots"), top(second("robots")), top(top(second("robots")))],
        [a, second(a), top(second(a))],
        [a, b, second(b)],
      ].map(show);
      return {
        prompt: "Greedy decoding: from each word, always take the most likely next word. Starting from “robots”, which 3 words come next?",
        code: Object.entries(rows).map(([w, r]) => `${w.padEnd(7)} → ${r.words.map((x, i) => `${x} ${r.p[i]}`).join(",  ")}`).join("\n"),
        steps: [mcq(rng, show([a, b, c]), alts)],
        hint: "Look up the row for the current word, take the biggest number, move to that word's row.",
        solution: [`robots → ${a} (${Math.max(...rows.robots.p)})`, `${a} → ${b} (${Math.max(...rows[a].p)})`, `${b} → ${c} (${Math.max(...rows[b].p)})`],
      };
    },
  },
  {
    id: "lm-temperature",
    lab: LAB,
    level: 2,
    concept: "temperature",
    label: "Temperature and sampling",
    make(rng) {
      const pool = [
        { q: "Temperature is turned very low (close to 0). The model will…", a: "Almost always pick the most likely word", d: ["Pick words completely at random", "Stop writing", "Only use long words"], h: "Low temperature = cautious." },
        { q: "You want surprising, creative story ideas. What should you do to the temperature?", a: "Raise it", d: ["Lower it to 0", "Leave it out", "Set it negative"], h: "Higher temperature gives unlikely words more chance." },
        { q: "Greedy decoding runs twice from the same starting word. The two outputs are…", a: "Exactly the same", d: ["Always different", "Reversed", "Random lengths"], h: "Greedy has no randomness." },
        { q: "Sampling with probabilities 0.7 / 0.2 / 0.1 means the 0.1 word is picked…", a: "Sometimes: about 1 time in 10", d: ["Never", "Always", "Half the time"], h: "Sampling follows the probabilities." },
      ];
      const p = rng.pick(pool);
      return { prompt: p.q, steps: [mcq(rng, p.a, p.d)], hint: p.h, solution: [p.a + "."] };
    },
  },
  {
    id: "lm-idea",
    lab: LAB,
    level: 1,
    concept: "lm-idea",
    label: "What a language model does",
    make(rng) {
      const pool = [
        { q: "At its core, what does a language model like ChatGPT do?", a: "Predicts the next token, again and again", d: ["Looks up answers in a giant dictionary", "Copies a random web page", "Understands like a person does"], h: "This lab's name is a clue." },
        { q: "Where does a bigram model get its probabilities?", a: "By counting word pairs in its training text", d: ["From a teacher typing them in", "From the internet live", "From the dictionary order"], h: "Count, then divide." },
        { q: "A model only ever saw “the robot sings”. Can it produce “the robot dances”?", a: "No: “dances” never followed “robot” in its text", d: ["Yes, it knows all English", "Yes, but only on Sundays", "Only if the temperature is 0"], h: "A bigram model only knows pairs it has seen." },
      ];
      const p = rng.pick(pool);
      return { prompt: p.q, steps: [mcq(rng, p.a, p.d)], hint: p.h, solution: [p.a + "."] };
    },
  },
];
