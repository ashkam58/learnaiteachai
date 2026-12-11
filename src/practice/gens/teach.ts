import type { Generator } from "../types";
import { fixedChoice, fmt, mcq, numStep, orderStep, sample } from "../helpers";

const LAB = "teach-a-machine" as const;
const SIZES = [4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5];

interface Fruit { name: string; size: number; label: "lemon" | "orange" }

function mistakes(fruits: Fruit[], t: number): number {
  return fruits.filter((f) => (f.size < t ? "lemon" : "orange") !== f.label).length;
}

function table(fruits: Fruit[]): string {
  return ["Fruit  Size(cm)  True label", ...fruits.map((f) => `${f.name.padEnd(6)} ${fmt(f.size).padEnd(9)} ${f.label}`)].join("\n");
}

function makeFruits(rng: Parameters<Generator["make"]>[0], nLemon: number, nOrange: number): Fruit[] {
  const sizes = sample(rng, SIZES, nLemon + nOrange).sort((a, b) => a - b);
  // Mostly small lemons and big oranges, with a little overlap: swap one middle pair sometimes.
  const labels: Fruit["label"][] = sizes.map((_, i) => (i < nLemon ? "lemon" : "orange"));
  if (rng.chance(0.6)) {
    const k = nLemon - 1;
    [labels[k], labels[k + 1]] = [labels[k + 1], labels[k]];
  }
  const names = "ABCDEFGHIJ".split("");
  const fruits = sizes.map((size, i) => ({ name: names[i], size, label: labels[i] }));
  return rng.shuffle(fruits).map((f, i) => ({ ...f, name: names[i] }));
}

export const teachGens: Generator[] = [
  {
    id: "tm-rule-apply",
    lab: LAB,
    level: 1,
    concept: "threshold-rule",
    label: "Apply a size rule",
    make(rng) {
      const t = rng.pick([6, 6.5, 7, 7.5, 8]);
      let x = rng.pick(SIZES);
      while (x === t) x = rng.pick(SIZES);
      const ans = x < t ? "lemon" : "orange";
      const other = ans === "lemon" ? "orange" : "lemon";
      return {
        prompt: `The robot's rule: if size < ${fmt(t)} cm → lemon, otherwise → orange.\nA fruit measuring ${fmt(x)} cm rolls in. What does the robot say?`,
        steps: [
          fixedChoice(["lemon", "orange"], ans, {
            [other]: `Check the fence: is ${fmt(x)} smaller than ${fmt(t)}? ${x < t ? "Yes" : "No"}, so the rule says ${ans}.`,
          }),
        ],
        hint: "Compare the fruit's size with the fence number. Smaller means lemon.",
        solution: [`Is ${fmt(x)} < ${fmt(t)}? ${x < t ? "Yes" : "No"}.`, `So the robot says “${ans}”.`],
      };
    },
  },
  {
    id: "tm-on-the-fence",
    lab: LAB,
    level: 2,
    concept: "threshold-rule",
    label: "A fruit exactly on the fence",
    make(rng) {
      const t = rng.pick([6, 6.5, 7, 7.5, 8]);
      return {
        prompt: `Rule: if size < ${fmt(t)} cm → lemon, otherwise → orange.\nA fruit is exactly ${fmt(t)} cm. What does the robot say?`,
        steps: [
          fixedChoice(["lemon", "orange"], "orange", {
            lemon: `“<” means strictly smaller. ${fmt(t)} is not smaller than ${fmt(t)}, so it falls into “otherwise”.`,
          }),
        ],
        hint: "“<” means strictly smaller than. Is a number smaller than itself?",
        solution: [`${fmt(t)} < ${fmt(t)} is false.`, "The rule's “otherwise” branch fires: orange."],
      };
    },
  },
  {
    id: "tm-accuracy",
    lab: LAB,
    level: 1,
    concept: "accuracy",
    label: "Accuracy as a percent",
    make(rng) {
      const n = rng.pick([10, 20, 25, 50]);
      const c = rng.int(Math.ceil(n / 2), n - 1);
      const pct = (c / n) * 100;
      return {
        prompt: `The robot sorted ${n} fruits and got ${c} right. What is its accuracy, as a percent?`,
        steps: [
          numStep(pct, {
            unit: "%",
            traps: [
              { value: n - c, why: `${n - c} is the number of mistakes. Accuracy counts the right answers.` },
              { value: c, why: `${c} is how many were right. Divide by ${n}, then × 100 for a percent.` },
            ],
          }),
        ],
        hint: "Accuracy = right ÷ total. Multiply by 100 to get a percent.",
        solution: [`Accuracy = ${c} ÷ ${n} = ${fmt(c / n)}.`, `${fmt(c / n)} × 100 = ${fmt(pct)}%.`],
      };
    },
  },
  {
    id: "tm-count-mistakes",
    lab: LAB,
    level: 2,
    concept: "threshold-rule",
    label: "Count mistakes step by step",
    make(rng) {
      const fruits = makeFruits(rng, 3, 3);
      const t = rng.pick([6, 6.5, 7, 7.5]);
      const wrongLemons = fruits.filter((f) => f.label === "lemon" && f.size >= t);
      const wrongOranges = fruits.filter((f) => f.label === "orange" && f.size < t);
      return {
        prompt: `Rule: size < ${fmt(t)} cm → lemon, otherwise → orange. Check the rule against these labelled fruits.`,
        code: table(fruits),
        steps: [
          numStep(wrongLemons.length, { prompt: `How many lemons are ${fmt(t)} cm or bigger (so the robot wrongly calls them oranges)?` }),
          numStep(wrongOranges.length, { prompt: `How many oranges are smaller than ${fmt(t)} cm (wrongly called lemons)?` }),
          numStep(wrongLemons.length + wrongOranges.length, { prompt: "How many mistakes in total?" }),
        ],
        hint: "Go down the list one fruit at a time: what would the rule say, and does it match the label?",
        solution: [
          `Lemons with size ≥ ${fmt(t)}: ${wrongLemons.map((f) => `${f.name} (${fmt(f.size)})`).join(", ") || "none"} → ${wrongLemons.length}.`,
          `Oranges with size < ${fmt(t)}: ${wrongOranges.map((f) => `${f.name} (${fmt(f.size)})`).join(", ") || "none"} → ${wrongOranges.length}.`,
          `Total mistakes = ${wrongLemons.length} + ${wrongOranges.length} = ${wrongLemons.length + wrongOranges.length}.`,
        ],
      };
    },
  },
  {
    id: "tm-best-threshold",
    lab: LAB,
    level: 3,
    concept: "threshold-rule",
    label: "Choose the best fence",
    make(rng) {
      for (;;) {
        const fruits = makeFruits(rng, 4, 4);
        const cands = sample(rng, [5.25, 5.75, 6.25, 6.75, 7.25, 7.75, 8.25, 8.75], 4).sort((a, b) => a - b);
        const scores = cands.map((t) => mistakes(fruits, t));
        const best = Math.min(...scores);
        if (scores.filter((s) => s === best).length !== 1) continue;
        const bestT = cands[scores.indexOf(best)];
        const label = (t: number) => `t = ${fmt(t)} cm`;
        const why: Record<string, string> = {};
        cands.forEach((t, i) => (why[label(t)] = `With t = ${fmt(t)} the robot makes ${scores[i]} mistakes; another fence makes only ${best}.`));
        return {
          prompt: "Which fence gives the robot the fewest mistakes on these labelled fruits? (Rule: size < t → lemon.)",
          code: table(fruits),
          steps: [fixedChoice(cands.map(label), label(bestT), why)],
          hint: "Try each fence. Count lemons on the right of it and oranges on the left of it.",
          solution: [
            ...cands.map((t, i) => `t = ${fmt(t)}: ${scores[i]} mistake${scores[i] === 1 ? "" : "s"}.`),
            `Best: t = ${fmt(bestT)} with ${best} mistake${best === 1 ? "" : "s"}.`,
          ],
        };
      }
    },
  },
  {
    id: "tm-train-test",
    lab: LAB,
    level: 3,
    concept: "train-test",
    label: "Training vs test accuracy",
    make(rng) {
      const aTest = rng.int(55, 72);
      const bTrain = rng.int(84, 93);
      const bTest = rng.int(Math.max(aTest + 8, 78), bTrain - 1);
      const flip = rng.chance(0.5);
      const A = flip ? "Robot B" : "Robot A";
      const B = flip ? "Robot A" : "Robot B";
      const rows = [
        `${A}: training accuracy 100%, test accuracy ${aTest}%`,
        `${B}: training accuracy ${bTrain}%, test accuracy ${bTest}%`,
      ];
      return {
        prompt: "Two robots learned from the same fruit. Then both were checked on fruit they had never seen.",
        code: (flip ? rows.reverse() : rows).join("\n"),
        steps: [
          fixedChoice(["Robot A", "Robot B"], B, {
            [A]: `${A} is perfect on fruit it already saw, but only ${aTest}% on new fruit. New fruit is what matters.`,
          }, "Which robot should sort tomorrow's new fruit?"),
          mcq(rng, "Overfitting: it memorised its examples", ["Underfitting: the rule is too simple", "It needs a bigger basket", "Its test fruit were labelled wrong"], {
            "Underfitting: the rule is too simple": "An underfit robot does badly on training data too. This one is perfect on training data.",
          }, `What went wrong with ${A}?`),
        ],
        hint: "Test accuracy tells you how the robot will do on fruit it has never seen.",
        solution: [
          `Compare test accuracy: ${A} ${aTest}% vs ${B} ${bTest}%. Choose ${B}.`,
          `${A} scores 100% on training but much less on new fruit: it memorised (overfitting).`,
        ],
      };
    },
  },
  {
    id: "tm-workflow",
    lab: LAB,
    level: 1,
    concept: "ml-workflow",
    label: "Order the machine-learning steps",
    make(rng) {
      const steps = rng.chance(0.5)
        ? ["Collect examples", "Label them with the right answers", "Train: find the rule", "Test on new examples"]
        : ["Collect examples", "Label them with the right answers", "Train: find the rule", "Test on new examples", "Improve and train again"];
      return {
        prompt: "Put the steps of teaching a machine in order.",
        steps: [orderStep(rng, steps, "Tap the steps from first to last.")],
        hint: "You can't find a rule before you have examples, and you test after you train.",
        solution: steps.map((s, i) => `${i + 1}. ${s}`),
      };
    },
  },
  {
    id: "tm-vocab",
    lab: LAB,
    level: 1,
    concept: "ml-vocab",
    label: "Data, labels and features",
    make(rng) {
      const pool = [
        {
          q: "Which of these is a label?",
          a: "The word “orange” written on a fruit photo",
          d: ["The photo's file size", "The robot's battery level", "The basket"],
          h: "A label is the right answer attached to an example.",
        },
        {
          q: "A feature is…",
          a: "Something we can measure about an example, like size",
          d: ["The right answer for an example", "A mistake the robot made", "The robot's name"],
          h: "Features are what the robot can measure; labels are the answers.",
        },
        {
          q: "Test data should be…",
          a: "Examples the robot has never seen",
          d: ["The same examples it trained on", "Only the easiest examples", "Examples the robot made up"],
          h: "A test is only honest if the questions are new.",
        },
        {
          q: "The robot can only measure size. A huge lemon arrives. What will probably happen?",
          a: "It calls it an orange: one feature is not enough",
          d: ["It calls it a lemon because lemons are yellow", "It refuses to answer", "It invents a new fruit"],
          h: "The robot cannot see colour, only size.",
        },
      ];
      const p = rng.pick(pool);
      return {
        prompt: p.q,
        steps: [mcq(rng, p.a, p.d)],
        hint: p.h,
        solution: [p.a + "."],
      };
    },
  },
];
