/** Drill generators for Module 0, AI for Everyone (no code: tables and everyday examples). */
import type { Generator } from "../types";
import { fixedChoice, mcq, numStep, sample } from "../helpers";

const WHAT = "lesson:what-is-ai" as const;
const CHAT = "lesson:why-chatbots-make-things-up" as const;
const BIAS = "lesson:bias-comes-from-data" as const;

const LEARNED = [
  "Face unlock on a phone",
  "A spam filter in your email",
  "Voice typing",
  "A video app choosing what to show next",
  "A translation app",
  "A photo app grouping pictures by person",
  "A chatbot answering questions",
  "A map app predicting traffic jams",
];
const RULES = [
  "A calculator adding prices",
  "A microwave timer",
  "A traffic light on a fixed timer",
  "An alarm clock set for 7:00",
  "A lift going to the floor you pressed",
  "A ticket machine giving change",
  "A washing machine's 40-minute cycle",
  "A door that opens when you press a button",
];

const CHECK = [
  "How much medicine to take",
  "The date of a historical event",
  "A quote from a famous person",
  "The population of a city",
  "The rules of a scholarship you're applying for",
  "Who won a particular sports final",
  "A law about what you can do online",
  "The ingredients that are safe for someone with an allergy",
];
const DRAFT = [
  "A poem about the rain",
  "Ideas for a birthday party",
  "A friendlier way to word a message",
  "Names for a school project",
  "A short story opening",
  "A list of questions to ask in a class debate",
  "A plan for revising this week",
  "A title for your drawing",
];

export const aiGens: Generator[] = [
  {
    id: "ai-rule-or-learned",
    lab: WHAT,
    level: 1,
    concept: "ai-rules",
    label: "Rules or learned from data?",
    make: (rng) => {
      const learned = rng.chance(0.5);
      const thing = rng.pick(learned ? LEARNED : RULES);
      return {
        prompt: `${thing}: did it learn from data, or does it follow a fixed rule a person wrote?`,
        steps: [fixedChoice(["Learned from data", "Fixed rule"], learned ? "Learned from data" : "Fixed rule")],
        hint: "Could a person write down the exact rule in a sentence or two? Then it's a fixed rule.",
        solution: [learned ? "Nobody can write that rule by hand: it was learned from many examples." : "A person wrote the rule; nothing is learned."],
      };
    },
  },
  {
    id: "ai-threshold-mistakes",
    lab: WHAT,
    level: 2,
    concept: "ai-threshold",
    label: "Counting a rule's mistakes",
    make: (rng) => {
      const lemons = sample(rng, [46, 49, 52, 54, 57, 60, 63], 4).sort((a, b) => a - b);
      const oranges = sample(rng, [58, 61, 64, 67, 70, 74, 78], 4).sort((a, b) => a - b);
      const t = rng.pick([55, 58, 60, 62, 65]);
      const rows = [...lemons.map((v) => ({ v, y: "lemon" })), ...oranges.map((v) => ({ v, y: "orange" }))].sort((a, b) => a.v - b.v);
      const wrong = rows.filter((r) => (r.v >= t ? "orange" : "lemon") !== r.y);
      return {
        prompt: `A model's rule: "orange if size is at least ${t} mm, otherwise lemon". How many of these fruits does it get wrong?`,
        code: ["Size (mm)  True label", ...rows.map((r) => `${String(r.v).padEnd(10)} ${r.y}`)].join("\n"),
        steps: [numStep(wrong.length)],
        hint: `For each fruit: is it at least ${t}? Then the model says orange. Compare with the true label.`,
        solution: [wrong.length ? `Wrong: ${wrong.map((r) => `${r.v} mm (${r.y})`).join(", ")}` : "Every fruit is on the right side of the line.", `${wrong.length} mistakes.`],
      };
    },
  },
  {
    id: "ai-next-word",
    lab: CHAT,
    level: 1,
    concept: "ai-next-word",
    label: "Picking the most likely word",
    make: (rng) => {
      const sets = [
        { text: "The sun rises in the", words: ["east", "morning", "sky", "west"] },
        { text: "I brushed my", words: ["teeth", "hair", "dog", "homework"] },
        { text: "Please pass the", words: ["salt", "ball", "exam", "message"] },
        { text: "The capital of India is", words: ["New Delhi", "Mumbai", "a", "very"] },
        { text: "Happy birthday to", words: ["you", "me", "everyone", "the"] },
      ];
      const s = rng.pick(sets);
      const ps = [0.48, 0.21, 0.12, 0.05];
      const rows = s.words.map((w, i) => ({ w, p: ps[i] }));
      const shown = rng.shuffle(rows);
      return {
        prompt: `A model is finishing "${s.text} …". If it always takes the most likely word, which word comes next?`,
        code: ["Word           Chance", ...shown.map((r) => `${r.w.padEnd(14)} ${Math.round(r.p * 100)}%`)].join("\n"),
        steps: [mcq(rng, rows[0].w, rows.slice(1).map((r) => r.w))],
        hint: "Find the highest percentage.",
        solution: [`"${rows[0].w}" has the highest chance (${Math.round(rows[0].p * 100)}%). Likely isn't always true, though: a model's chances measure what usually comes next in text.`],
      };
    },
  },
  {
    id: "ai-check-or-draft",
    lab: CHAT,
    level: 1,
    concept: "ai-checking",
    label: "Check it, or fine as a draft?",
    make: (rng) => {
      const check = rng.chance(0.5);
      const thing = rng.pick(check ? CHECK : DRAFT);
      return {
        prompt: `A chatbot gives you: ${thing.charAt(0).toLowerCase() + thing.slice(1)}. Check it first, or fine to use as a draft?`,
        steps: [fixedChoice(["Check it first", "Fine as a draft"], check ? "Check it first" : "Fine as a draft")],
        hint: "Is there one right answer that could be wrong (a fact, number, quote, health or money)?",
        solution: [check ? "This has a right answer, and chatbots can make those up. Check a trusted source." : "There's no single right answer to get wrong; use it as a starting point and make it your own."],
      };
    },
  },
  {
    id: "ai-overall-hides",
    lab: BIAS,
    level: 2,
    concept: "ai-fairness",
    label: "Overall accuracy versus each group",
    make: (rng) => {
      const a = rng.pick([80, 85, 90, 95]);
      const b = 100 - a;
      const aRight = a - rng.int(0, 2);
      const bRight = Math.round(b * rng.pick([0.4, 0.5, 0.6]));
      const askGroup = rng.chance(0.5);
      const overall = aRight + bRight;
      const groupB = Math.round((bRight / b) * 100);
      return {
        prompt: askGroup ? "What percentage of group B's photos does the model get right?" : "What is the model's overall accuracy, in percent?",
        code: ["Group   Photos   Right", `A       ${String(a).padEnd(8)} ${aRight}`, `B       ${String(b).padEnd(8)} ${bRight}`].join("\n"),
        steps: [numStep(askGroup ? groupB : overall, { unit: "%", traps: askGroup ? [{ value: overall, why: "That's the overall score. Group B on its own does much worse." }] : [{ value: Math.round(((aRight / a + bRight / b) / 2) * 100), why: "Don't average the two percentages: group A has far more photos." }] })],
        hint: askGroup ? `Divide group B's right answers by its photos: ${bRight} ÷ ${b}.` : `Add the right answers (${aRight} + ${bRight}) out of 100 photos.`,
        solution: [`Overall: ${overall} of 100 = ${overall}%.`, `Group B: ${bRight} of ${b} = ${groupB}%. A good overall score can hide a group the model often gets wrong.`],
      };
    },
  },
  {
    id: "ai-group-mistakes",
    lab: BIAS,
    level: 2,
    concept: "ai-fairness",
    label: "Mistakes per group",
    make: (rng) => {
      const t = rng.pick([45, 50, 55]);
      const eve = sample(rng, [10, 16, 22, 34, 40, 46, 53], 5).sort((x, y) => x - y).map((v) => ({ v, ripe: v >= 30 }));
      const wrong = eve.filter((m) => (m.v >= t) !== m.ripe).length;
      return {
        prompt: `A mango sorter trained on daylight photos says "ripe if brightness ≥ ${t}". How many EVENING photos does it get wrong?`,
        code: ["Evening photo  Brightness  Really ripe?", ...eve.map((m, i) => `${String(i + 1).padEnd(14)} ${String(m.v).padEnd(11)} ${m.ripe ? "yes" : "no"}`)].join("\n"),
        steps: [numStep(wrong)],
        hint: `For each evening photo: the model says ripe if brightness is at least ${t}. Compare with "Really ripe?".`,
        solution: [`Evening photos are darker, so ripe ones under ${t} are called unripe.`, `${wrong} wrong.`],
      };
    },
  },
];
