import type { Generator } from "../types";
import { fixedChoice, fmt, mcq, numStep, paren } from "../helpers";

const LAB = "build-a-neuron" as const;
const nz = (rng: Parameters<Generator["make"]>[0], lo: number, hi: number) => {
  let v = 0;
  while (v === 0) v = rng.int(lo, hi);
  return v;
};

export const neuronGens: Generator[] = [
  {
    id: "nn-times",
    lab: LAB,
    level: 1,
    concept: "weighted-sum",
    label: "One input times its weight",
    make(rng) {
      const x = rng.int(2, 9);
      const w = rng.pick([-3, -2, -1, 0.5, 2, 3, 4]);
      return {
        prompt: `A neuron gets one input x = ${x}. Its weight is w = ${fmt(w)}.\nWhat is w × x?`,
        steps: [numStep(w * x, { traps: [{ value: w + x, why: "That's w + x. A weight multiplies its input." }] })],
        hint: "The weight scales the input: multiply them.",
        solution: [`w × x = ${fmt(w)} × ${x} = ${fmt(w * x)}.`],
      };
    },
  },
  {
    id: "nn-sum",
    lab: LAB,
    level: 2,
    concept: "weighted-sum",
    label: "Weighted sum with bias, step by step",
    make(rng) {
      const w1 = nz(rng, -3, 3), w2 = nz(rng, -3, 3);
      const x1 = nz(rng, -4, 4), x2 = nz(rng, -4, 4);
      const b = rng.int(-5, 5);
      const z = w1 * x1 + w2 * x2 + b;
      return {
        prompt: "Work out the neuron's weighted sum z, one piece at a time.",
        code: `z = w₁·x₁ + w₂·x₂ + b\nw₁ = ${fmt(w1)}   x₁ = ${fmt(x1)}\nw₂ = ${fmt(w2)}   x₂ = ${fmt(x2)}\nb  = ${fmt(b)}`,
        steps: [
          numStep(w1 * x1, { prompt: "w₁ · x₁ = ?" }),
          numStep(w2 * x2, { prompt: "w₂ · x₂ = ?" }),
          numStep(z, { prompt: "z = (w₁·x₁) + (w₂·x₂) + b = ?", traps: [{ value: w1 * x1 + w2 * x2, why: "Almost! Don't forget to add the bias b." }] }),
        ],
        hint: "A negative times a negative is positive. Add the bias at the end.",
        solution: [
          `w₁·x₁ = ${paren(w1)} × ${paren(x1)} = ${fmt(w1 * x1)}`,
          `w₂·x₂ = ${paren(w2)} × ${paren(x2)} = ${fmt(w2 * x2)}`,
          `z = ${fmt(w1 * x1)} + ${paren(w2 * x2)} + ${paren(b)} = ${fmt(z)}`,
        ],
      };
    },
  },
  {
    id: "nn-fire",
    lab: LAB,
    level: 2,
    concept: "activation",
    label: "Does the neuron fire?",
    make(rng) {
      let w1 = 0, w2 = 0, x1 = 0, x2 = 0, b = 0, z = 0;
      do {
        w1 = nz(rng, -3, 3); w2 = nz(rng, -3, 3);
        x1 = rng.int(-3, 3); x2 = rng.int(-3, 3);
        b = rng.int(-4, 4);
        z = w1 * x1 + w2 * x2 + b;
      } while (z === 0);
      const out = z > 0 ? "1: it fires" : "0: it stays quiet";
      return {
        prompt: "The neuron fires (outputs 1) only if z > 0. Otherwise it outputs 0.",
        code: `w₁ = ${fmt(w1)}  w₂ = ${fmt(w2)}  b = ${fmt(b)}\ninput point (x₁, x₂) = (${fmt(x1)}, ${fmt(x2)})`,
        steps: [
          numStep(z, { prompt: "First, z = w₁·x₁ + w₂·x₂ + b = ?" }),
          fixedChoice(["1: it fires", "0: it stays quiet"], out, {}, "So the output is…"),
        ],
        hint: "Find z first. Then only ask: is z bigger than 0?",
        solution: [
          `z = ${paren(w1)}×${paren(x1)} + ${paren(w2)}×${paren(x2)} + ${paren(b)} = ${fmt(z)}`,
          `${fmt(z)} ${z > 0 ? ">" : "≤"} 0, so the output is ${z > 0 ? "1 (fires)" : "0 (quiet)"}.`,
        ],
      };
    },
  },
  {
    id: "nn-roles",
    lab: LAB,
    level: 1,
    concept: "bias-weight",
    label: "What weights and bias do",
    make(rng) {
      const kind = rng.int(0, 2);
      if (kind === 0) {
        let w1 = 0, w2 = 0;
        do { w1 = rng.pick([-4, -3, -2, -0.5, 0.5, 1, 2, 3, 4]); w2 = rng.pick([-4, -3, -2, -0.5, 0.5, 1, 2, 3, 4]); } while (Math.abs(w1) === Math.abs(w2));
        const ans = Math.abs(w1) > Math.abs(w2) ? "Input 1 (x₁)" : "Input 2 (x₂)";
        return {
          prompt: `A neuron has weights w₁ = ${fmt(w1)} and w₂ = ${fmt(w2)}. Which input has the bigger say in the decision?`,
          steps: [fixedChoice(["Input 1 (x₁)", "Input 2 (x₂)", "They matter equally"], ans, {
            "They matter equally": "The weights have different sizes, so the inputs matter differently.",
          })],
          hint: "Ignore the sign for a moment: which weight is bigger in size?",
          solution: [`|w₁| = ${fmt(Math.abs(w1))}, |w₂| = ${fmt(Math.abs(w2))}.`, `The larger size wins: ${ans}. (A negative weight pushes towards “no”.)`],
        };
      }
      if (kind === 1) {
        return {
          prompt: "You make the bias bigger and keep the weights the same. What happens to the decision line?",
          steps: [mcq(rng, "It slides sideways without turning", ["It turns to a new angle", "It disappears", "Nothing at all"], {
            "It turns to a new angle": "Turning comes from changing the weights. The bias only shifts the line.",
          })],
          hint: "Try it in the lab: move only the bias slider and watch the line.",
          solution: ["The line is w₁x₁ + w₂x₂ + b = 0. Changing b keeps its slope (set by the weights) and shifts it."],
        };
      }
      return {
        prompt: "A weight of 0 means…",
        steps: [mcq(rng, "That input is ignored", ["That input is the most important", "The neuron always fires", "The neuron breaks"], {
          "The neuron always fires": "Only the bias and the other inputs are left; the neuron can still go either way.",
        })],
        hint: "What is any number times 0?",
        solution: ["0 × x = 0 for every x, so that input adds nothing to z."],
      };
    },
  },
  {
    id: "nn-which-side",
    lab: LAB,
    level: 2,
    concept: "decision-boundary",
    label: "Which point gets a yes?",
    make(rng) {
      for (;;) {
        const w1 = nz(rng, -2, 2), w2 = nz(rng, -2, 2), b = rng.int(-3, 3);
        const pts: [number, number][] = [];
        while (pts.length < 3) {
          const p: [number, number] = [rng.int(-3, 3), rng.int(-3, 3)];
          if (!pts.some((q) => q[0] === p[0] && q[1] === p[1])) pts.push(p);
        }
        const zs = pts.map(([a, c]) => w1 * a + w2 * c + b);
        if (zs.filter((z) => z > 0).length !== 1) continue;
        const lab = (p: [number, number]) => `(${fmt(p[0])}, ${fmt(p[1])})`;
        const win = pts[zs.findIndex((z) => z > 0)];
        const why: Record<string, string> = {};
        pts.forEach((p, i) => (why[lab(p)] = `z = ${fmt(zs[i])}, which is not above 0.`));
        return {
          prompt: `Neuron: z = ${fmt(w1)}·x₁ + ${paren(w2)}·x₂ + ${paren(b)}. It says YES when z > 0. Which point gets a YES?`,
          steps: [fixedChoice(pts.map(lab), lab(win), why)],
          hint: "Work out z for each point. Exactly one is above 0.",
          solution: [...pts.map((p, i) => `${lab(p)}: z = ${fmt(zs[i])}`), `Only ${lab(win)} has z > 0.`],
        };
      }
    },
  },
  {
    id: "nn-crossing",
    lab: LAB,
    level: 3,
    concept: "decision-boundary",
    label: "Where the line crosses the axis",
    make(rng) {
      const w1 = rng.pick([1, 2, 3, 4]);
      const k = nz(rng, -4, 4);
      const b = -w1 * k;
      const w2 = nz(rng, -3, 3);
      return {
        prompt: `The decision line is where z = 0:\n${fmt(w1)}·x₁ + ${paren(w2)}·x₂ + ${paren(b)} = 0.\nWhere does it cross the x₁-axis (where x₂ = 0)?`,
        steps: [numStep(k, { prompt: "x₁ = ?", traps: [{ value: -k, why: "Check the sign: moving b to the other side flips it." }] })],
        hint: "Put x₂ = 0. You get w₁·x₁ + b = 0. Solve for x₁.",
        solution: [`With x₂ = 0: ${fmt(w1)}·x₁ + ${paren(b)} = 0`, `${fmt(w1)}·x₁ = ${fmt(-b)}`, `x₁ = ${fmt(-b)} ÷ ${fmt(w1)} = ${fmt(k)}`],
      };
    },
  },
  {
    id: "nn-update",
    lab: LAB,
    level: 3,
    concept: "perceptron-update",
    label: "Perceptron learning rule",
    make(rng) {
      let w1 = 0, w2 = 0, b = 0, x1 = 0, x2 = 0, z = 0;
      do {
        w1 = rng.int(-2, 2); w2 = rng.int(-2, 2); b = rng.int(-2, 2);
        x1 = nz(rng, -3, 3); x2 = nz(rng, -3, 3);
        z = w1 * x1 + w2 * x2 + b;
      } while (z === 0);
      const lr = rng.pick([1, 0.5]);
      const pred = z > 0 ? 1 : 0;
      const y = 1 - pred;
      const err = y - pred;
      const nw1 = w1 + lr * err * x1;
      const nb = b + lr * err;
      return {
        prompt: `The neuron made a mistake on this point. Use the rule w ← w + η·(y − ŷ)·x to fix it.`,
        code: `w₁ = ${fmt(w1)}  w₂ = ${fmt(w2)}  b = ${fmt(b)}   learning rate η = ${fmt(lr)}\npoint x = (${fmt(x1)}, ${fmt(x2)})   true answer y = ${y}`,
        steps: [
          fixedChoice(["0", "1"], String(pred), {}, "What did the neuron predict (ŷ)? Hint: find z."),
          numStep(err, { prompt: "Error y − ŷ = ?" }),
          numStep(nw1, { prompt: "New w₁ = w₁ + η·(y − ŷ)·x₁ = ?" }),
          numStep(nb, { prompt: "New b = b + η·(y − ŷ) = ?" }),
        ],
        hint: "Bias behaves like a weight whose input is always 1.",
        solution: [
          `z = ${fmt(z)}, so ŷ = ${pred}.`,
          `y − ŷ = ${y} − ${pred} = ${fmt(err)}`,
          `w₁ = ${fmt(w1)} + ${fmt(lr)}×${paren(err)}×${paren(x1)} = ${fmt(nw1)}`,
          `b = ${fmt(b)} + ${fmt(lr)}×${paren(err)} = ${fmt(nb)}`,
        ],
      };
    },
  },
];
