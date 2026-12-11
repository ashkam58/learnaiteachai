import type { Generator } from "../types";
import { fmt, mcq, numStep, sample } from "../helpers";
import { greedyChop, simpleCount } from "../tokenizer";

const LAB = "token-chopper" as const;

const SENTENCES = [
  "Hello, robot!",
  "I like pizza.",
  "Wow! AI is fun.",
  "Can robots dance?",
  "Yes, they can.",
  "The cat sat, then it slept.",
  "Stop! Look, then cross.",
  "Who wrote this?",
  "Data in, rules out.",
  "Tokens, tokens, tokens!",
  "My robot reads, sings and dances.",
  "Is it 5 or 7?",
];

const WORDS: { word: string; pieces: string[] }[] = [
  { word: "replaying", pieces: ["re", "play", "ing"] },
  { word: "unhappiness", pieces: ["un", "happi", "ness"] },
  { word: "unbelievable", pieces: ["un", "believ", "able"] },
  { word: "unhelpful", pieces: ["un", "help", "ful"] },
  { word: "repainting", pieces: ["re", "paint", "ing"] },
  { word: "unkindness", pieces: ["un", "kind", "ness"] },
  { word: "rereading", pieces: ["re", "read", "ing"] },
  { word: "preloading", pieces: ["pre", "load", "ing"] },
  { word: "teachers", pieces: ["teach", "er", "s"] },
  { word: "unreadable", pieces: ["un", "read", "able"] },
  { word: "dislikes", pieces: ["dis", "like", "s"] },
  { word: "helpless", pieces: ["help", "less"] },
  { word: "jumping", pieces: ["jump", "ing"] },
];
const DECOY_PIECES = ["ab", "ness", "in", "ful", "pre", "able", "er", "un", "ing", "re", "s"];

const VOCAB_WORDS = ["the", "robot", "cat", "can", "sing", "dance", "likes", "pizza", "a", "big", "small", "fun"];

export const tokenGens: Generator[] = [
  {
    id: "tk-count",
    lab: LAB,
    level: 1,
    concept: "token-count",
    label: "Count tokens with simple rules",
    make(rng) {
      const s = rng.pick(SENTENCES);
      const n = simpleCount(s);
      const words = (s.match(/[A-Za-z]+|[0-9]+/g) ?? []).length;
      return {
        prompt: `Rule for this question: every word is 1 token, every number is 1 token, and every punctuation mark is 1 token. Spaces don't count.\nHow many tokens in:  “${s}”`,
        steps: [numStep(n, { traps: [{ value: words, why: "You counted the words. Punctuation marks are tokens too." }] })],
        hint: "Count the words, then add one for each . , ! or ?",
        solution: [`Pieces: ${(s.match(/[A-Za-z]+|[0-9]+|[^\sA-Za-z0-9]/g) ?? []).map((t) => `[${t}]`).join(" ")}`, `That's ${n} tokens.`],
      };
    },
  },
  {
    id: "tk-chop",
    lab: LAB,
    level: 2,
    concept: "subwords",
    label: "Longest-match-first chopping",
    make(rng) {
      const w = rng.pick(WORDS);
      const vocab = Array.from(new Set([...w.pieces, ...sample(rng, DECOY_PIECES, 4)]));
      const correct = greedyChop(w.word, new Set(vocab));
      const show = (p: string[]) => p.join(" | ");
      const firstLen = correct[0].length;
      const shifted = [w.word.slice(0, firstLen + 1), ...greedyChop(w.word.slice(firstLen + 1), new Set(vocab))];
      const letters = w.word.split("");
      const distractors = [show([w.word]), show(shifted), show(letters.length > 8 ? [w.word.slice(0, 3), w.word.slice(3, 6), w.word.slice(6)] : letters)];
      return {
        prompt: `The chopper knows these pieces: ${rng.shuffle(vocab).join(", ")} (plus every single letter).\nIt always takes the LONGEST known piece from the left. How does it chop “${w.word}”?`,
        steps: [mcq(rng, show(correct), distractors, {
          [show([w.word])]: `“${w.word}” is not in the vocabulary as a whole word, so it must be chopped.`,
          [show(shifted)]: `“${shifted[0]}” is not a known piece. The chopper only uses pieces from the list.`,
        })],
        hint: "Start at the first letter. Find the longest piece from the list that matches, cut it off, repeat.",
        solution: [`Longest match from the left each time: ${show(correct)}.`, `${correct.length} tokens.`],
      };
    },
  },
  {
    id: "tk-encode",
    lab: LAB,
    level: 2,
    concept: "token-ids",
    label: "Encode a sentence as IDs",
    make(rng) {
      const words = sample(rng, VOCAB_WORDS, 5);
      const ids = sample(rng, Array.from({ length: 60 }, (_, i) => i + 3), 5);
      const id = new Map(words.map((w, i) => [w, ids[i]]));
      const sentence = [words[0], words[1], words[2], words[0], words[3]];
      const enc = sentence.map((w) => id.get(w)!);
      const swapped = [...enc]; [swapped[1], swapped[2]] = [swapped[2], swapped[1]];
      const wrongOne = [...enc]; wrongOne[4] = id.get(words[4])!;
      const reversed = [...enc].reverse();
      const show = (a: number[]) => a.join("  ");
      return {
        prompt: `Vocabulary: ${words.map((w) => `${w} = ${id.get(w)}`).join(", ")}.\nWhich ID list is the sentence “${sentence.join(" ")}”?`,
        steps: [mcq(rng, show(enc), [show(swapped), show(wrongOne), show(reversed)])],
        hint: "Swap each word for its number, keeping the order.",
        solution: [sentence.map((w) => `${w} → ${id.get(w)}`).join(", "), `IDs: ${show(enc)}`],
      };
    },
  },
  {
    id: "tk-decode",
    lab: LAB,
    level: 1,
    concept: "token-ids",
    label: "Decode IDs into words",
    make(rng) {
      const words = sample(rng, VOCAB_WORDS, 4);
      const ids = sample(rng, Array.from({ length: 40 }, (_, i) => i + 5), 4);
      const id = new Map(words.map((w, i) => [w, ids[i]]));
      const order = [words[0], words[1], words[2], words[3]];
      const msg = order.map((w) => id.get(w)!);
      const alt1 = [words[1], words[0], words[2], words[3]];
      const alt2 = [words[0], words[1], words[3], words[2]];
      const alt3 = [...order].reverse();
      return {
        prompt: `Vocabulary: ${rng.shuffle(words).map((w) => `${id.get(w)} = ${w}`).join(", ")}.\nThe model outputs IDs: ${msg.join("  ")}. What text is that?`,
        steps: [mcq(rng, order.join(" "), [alt1.join(" "), alt2.join(" "), alt3.join(" ")])],
        hint: "Look up each number in order.",
        solution: [msg.map((n, i) => `${n} → ${order[i]}`).join(", ")],
      };
    },
  },
  {
    id: "tk-context",
    lab: LAB,
    level: 2,
    concept: "context-window",
    label: "Tokens ↔ words",
    make(rng) {
      if (rng.chance(0.5)) {
        const t = rng.pick([2000, 4000, 8000, 16000, 32000, 128000]);
        return {
          prompt: `Rough rule for English: 1 token ≈ 0.75 words. A model can read ${t.toLocaleString("en-IN")} tokens at once. About how many words is that?`,
          steps: [numStep(t * 0.75, { tolerance: 0.5, traps: [{ value: t / 0.75, why: "That divides. Tokens × 0.75 gives words." }] })],
          hint: "Words ≈ tokens × 0.75.",
          solution: [`${t} × 0.75 = ${fmt(t * 0.75)} words.`],
        };
      }
      const w = rng.pick([300, 600, 900, 1500, 3000, 6000]);
      return {
        prompt: `Rough rule for English: 1 token ≈ 0.75 words. An essay has ${w.toLocaleString("en-IN")} words. About how many tokens?`,
        steps: [numStep(w / 0.75, { tolerance: 0.5, traps: [{ value: w * 0.75, why: "There are more tokens than words, so divide by 0.75." }] })],
        hint: "Tokens ≈ words ÷ 0.75 (more tokens than words).",
        solution: [`${w} ÷ 0.75 = ${fmt(w / 0.75)} tokens.`],
      };
    },
  },
  {
    id: "tk-cost",
    lab: LAB,
    level: 3,
    concept: "token-cost",
    label: "API cost from tokens",
    make(rng) {
      const price = rng.pick([0.5, 1, 2, 4]);
      const tokens = rng.pick([1500, 2500, 4000, 12000, 30000, 250000]);
      const thousands = tokens / 1000;
      const cost = thousands * price;
      const users = rng.pick([10, 100, 1000]);
      return {
        prompt: `An AI API charges ₹${fmt(price)} per 1,000 tokens. One chat uses ${tokens.toLocaleString("en-IN")} tokens.`,
        steps: [
          numStep(thousands, { prompt: "How many thousands of tokens is one chat?" }),
          numStep(cost, { prompt: "Cost of one chat in ₹ = ?", unit: "₹" }),
          numStep(cost * users, { prompt: `Cost if ${users.toLocaleString("en-IN")} people each have one chat, in ₹ = ?`, unit: "₹" }),
        ],
        hint: "Divide tokens by 1,000, then multiply by the price. Then scale by the number of chats.",
        solution: [`${tokens} ÷ 1000 = ${fmt(thousands)}`, `${fmt(thousands)} × ₹${fmt(price)} = ₹${fmt(cost)}`, `₹${fmt(cost)} × ${users} = ₹${fmt(cost * users)}`],
      };
    },
  },
  {
    id: "tk-why",
    lab: LAB,
    level: 1,
    concept: "subwords",
    label: "Why tokens?",
    make(rng) {
      const pool = [
        { q: "Why do models chop text into pieces instead of storing every whole word?", a: "A small set of pieces can spell any word, even brand-new ones", d: ["Pieces look nicer", "Computers can't store long words", "It makes the text shorter to read"], h: "Think of LEGO bricks building any shape." },
        { q: "What does a language model actually receive?", a: "A list of token ID numbers", d: ["The letters drawn as pictures", "Whole paragraphs as one item", "The sound of the words"], h: "Computers work with numbers." },
        { q: "A model's context window is 8,000 tokens. What does that limit?", a: "How much text it can read at once", d: ["How fast it types", "How many words it knows", "How many users it has"], h: "Context = what the model can see right now." },
      ];
      const p = rng.pick(pool);
      return { prompt: p.q, steps: [mcq(rng, p.a, p.d)], hint: p.h, solution: [p.a + "."] };
    },
  },
];
