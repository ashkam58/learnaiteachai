import type { Generator } from "../types";
import { fixedChoice, fmt, mcq, numStep, paren } from "../helpers";

const LAB = "loss-valley" as const;

export const descentGens: Generator[] = [
  {
    id: "gd-direction",
    lab: LAB,
    level: 1,
    concept: "slope-direction",
    label: "Which way is downhill?",
    make(rng) {
      let s = 0;
      while (s === 0) s = rng.int(-6, 6);
      const w = rng.int(-3, 9);
      const ans = s > 0 ? "Decrease w (move left)" : "Increase w (move right)";
      const other = s > 0 ? "Increase w (move right)" : "Decrease w (move left)";
      return {
        prompt: `At w = ${fmt(w)} the slope of the loss is ${fmt(s)}. Which way should w move to make the loss smaller?`,
        steps: [fixedChoice(["Decrease w (move left)", "Increase w (move right)"], ans, {
          [other]: `A ${s > 0 ? "positive" : "negative"} slope means the loss goes ${s > 0 ? "up" : "down"} to the right. Step the opposite way to the slope.`,
        })],
        hint: "Positive slope: uphill to the right. Go the other way.",
        solution: [`Slope ${fmt(s)} is ${s > 0 ? "positive" : "negative"}.`, `Move against it: ${ans.toLowerCase()}.`],
      };
    },
  },
  {
    id: "gd-loss-value",
    lab: LAB,
    level: 1,
    concept: "loss",
    label: "Compute a squared loss",
    make(rng) {
      const a = rng.int(1, 5);
      let w = a;
      while (w === a) w = rng.int(-2, 8);
      const L = (w - a) ** 2;
      return {
        prompt: `Loss L(w) = (w − ${a})². What is the loss when w = ${fmt(w)}?`,
        steps: [numStep(L, { traps: [{ value: 2 * (w - a), why: "That's 2 × (w − a). Squaring means multiplying the number by itself." }, { value: Math.abs(w - a), why: "That's the gap. Now square it." }] })],
        hint: "First the gap w − a, then multiply it by itself.",
        solution: [`w − ${a} = ${fmt(w - a)}`, `(${fmt(w - a)})² = ${fmt(L)}`],
      };
    },
  },
  {
    id: "gd-update",
    lab: LAB,
    level: 2,
    concept: "update-rule",
    label: "One gradient-descent step",
    make(rng) {
      const w = rng.int(-4, 9);
      let s = 0;
      while (s === 0) s = rng.int(-8, 8);
      const lr = rng.pick([0.1, 0.25, 0.5]);
      const nw = w - lr * s;
      return {
        prompt: `Use w_new = w − η × slope.\nw = ${fmt(w)}, slope = ${fmt(s)}, learning rate η = ${fmt(lr)}. What is w_new?`,
        steps: [numStep(nw, { traps: [{ value: w + lr * s, why: "You added. Gradient descent subtracts: it steps against the slope." }] })],
        hint: "η × slope first, then subtract it from w. Subtracting a negative adds.",
        solution: [`η × slope = ${fmt(lr)} × ${paren(s)} = ${fmt(lr * s)}`, `w_new = ${fmt(w)} − ${paren(lr * s)} = ${fmt(nw)}`],
      };
    },
  },
  {
    id: "gd-slope-then-step",
    lab: LAB,
    level: 3,
    concept: "update-rule",
    label: "Slope, then step",
    make(rng) {
      const a = rng.int(-2, 4);
      let w = a;
      while (w === a) w = rng.int(-4, 9);
      const lr = rng.pick([0.1, 0.25]);
      const s = 2 * (w - a);
      const nw = w - lr * s;
      return {
        prompt: `Loss L(w) = (w − ${paren(a)})². Its slope is 2(w − ${paren(a)}).\nStart at w = ${fmt(w)} with learning rate η = ${fmt(lr)}.`,
        steps: [
          numStep(s, { prompt: "Slope at the start = ?" }),
          numStep(nw, { prompt: "w after one step = ?", traps: [{ value: w + lr * s, why: "Step against the slope: subtract η × slope." }] }),
        ],
        hint: "Slope first: 2 × (w − a). Then w − η × slope.",
        solution: [`slope = 2 × (${fmt(w)} − ${paren(a)}) = ${fmt(s)}`, `w_new = ${fmt(w)} − ${fmt(lr)} × ${paren(s)} = ${fmt(nw)}`],
      };
    },
  },
  {
    id: "gd-learning-rate",
    lab: LAB,
    level: 3,
    concept: "learning-rate",
    label: "Too small, just right, too big",
    make(rng) {
      const a = rng.int(0, 4);
      const d = rng.pick([-4, -2, 2, 4]);
      const w = a + d;
      const lr = rng.pick([0.25, 0.5, 1.25]);
      const nw = w - lr * 2 * (w - a);
      const verdict = lr === 0.25 ? "Closer to the bottom" : lr === 0.5 ? "Landed exactly on the bottom" : "Farther away: it overshot";
      return {
        prompt: `Loss L(w) = (w − ${a})², slope 2(w − ${a}). The bottom is at w = ${a}.\nStart at w = ${fmt(w)} and take one step with η = ${fmt(lr)}.`,
        steps: [
          numStep(nw, { prompt: "New w = ?" }),
          fixedChoice(["Closer to the bottom", "Landed exactly on the bottom", "Farther away: it overshot"], verdict, {}, "Compared with the start, the ball is…"),
        ],
        hint: "Slope = 2(w − a). New w = w − η × slope. Then compare distances to the bottom.",
        solution: [
          `slope = 2 × (${fmt(w)} − ${a}) = ${fmt(2 * (w - a))}`,
          `new w = ${fmt(w)} − ${fmt(lr)} × ${paren(2 * (w - a))} = ${fmt(nw)}`,
          `Distance to the bottom: before ${fmt(Math.abs(d))}, after ${fmt(Math.abs(nw - a))} → ${verdict.toLowerCase()}.`,
        ],
      };
    },
  },
  {
    id: "gd-two-steps",
    lab: LAB,
    level: 3,
    concept: "update-rule",
    label: "Two steps in a row",
    make(rng) {
      const a = rng.int(-2, 4);
      const d = rng.pick([-12, -8, -4, 4, 8, 12]);
      const w0 = a + d;
      const lr = 0.25;
      const w1 = w0 - lr * 2 * (w0 - a);
      const w2 = w1 - lr * 2 * (w1 - a);
      return {
        prompt: `Loss L(w) = (w − ${paren(a)})², slope 2(w − ${paren(a)}), η = 0.25. Start at w = ${fmt(w0)}. Take two steps.`,
        steps: [numStep(w1, { prompt: "w after step 1 = ?" }), numStep(w2, { prompt: "w after step 2 = ?" })],
        hint: "Recompute the slope at the new w before the second step.",
        solution: [
          `Step 1: slope = ${fmt(2 * (w0 - a))}, w = ${fmt(w0)} − 0.25 × ${paren(2 * (w0 - a))} = ${fmt(w1)}`,
          `Step 2: slope = ${fmt(2 * (w1 - a))}, w = ${fmt(w1)} − 0.25 × ${paren(2 * (w1 - a))} = ${fmt(w2)}`,
          "Pattern: with η = 0.25 each step halves the distance to the bottom.",
        ],
      };
    },
  },
  {
    id: "gd-ideas",
    lab: LAB,
    level: 1,
    concept: "loss",
    label: "Loss, learning rate, local minima",
    make(rng) {
      const pool = [
        { q: "Loss is…", a: "A score for how wrong the model is", d: ["A score for how fast the computer is", "The number of training examples", "The model's favourite number"], h: "Think: losing points for mistakes." },
        { q: "During training we want the loss to be…", a: "As low as possible", d: ["As high as possible", "Exactly 100", "Always negative"], h: "Fewer mistakes, less loss." },
        { q: "The learning rate is tiny (like 0.0001). What happens?", a: "Learning works but is very slow", d: ["The ball flies off the valley", "The loss jumps up", "Nothing ever changes at all"], h: "Tiny steps still go downhill, just slowly." },
        { q: "The ball stops in a dip that is not the lowest point. This is called…", a: "A local minimum", d: ["Overfitting", "A token", "The bias"], h: "Low compared with its neighbours, but not lowest overall." },
      ];
      const p = rng.pick(pool);
      return { prompt: p.q, steps: [mcq(rng, p.a, p.d)], hint: p.h, solution: [p.a + "."] };
    },
  },
];
