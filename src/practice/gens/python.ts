/**
 * Drill generators for the Python Foundations step lessons. Every question is a tiny program
 * whose printed output IS the answer, so tests/steps.test.ts can run each one through real
 * Python for many seeds and prove the answer key right.
 */
import type { Rng } from "@/lib/rng";
import type { Generator } from "../types";
import { fixedChoice, mcq, numStep, sample } from "../helpers";

const V = "lesson:variables-and-types" as const;
const C = "lesson:control-flow" as const;

const WORDS = ["python", "kangaroo", "laptop", "biryani", "cricket", "monsoon", "rocket", "pixel", "dataset", "neuron", "mango", "learnfun"];

/** Python's floor division and modulo (they round towards minus infinity, unlike JavaScript). */
const fdiv = (a: number, b: number) => Math.floor(a / b);
const pmod = (a: number, b: number) => a - b * Math.floor(a / b);

/** Python's repr of a list of ints. */
const plist = (xs: number[]) => `[${xs.join(", ")}]`;

function pyRange(a: number, b: number, c: number): number[] {
  const out: number[] = [];
  if (c > 0) for (let x = a; x < b; x += c) out.push(x);
  else for (let x = a; x > b; x += c) out.push(x);
  return out;
}

function letterChoice(rng: Rng, correct: string, near: string[], prompt?: string) {
  const extra = "aeiourstnl".split("");
  return mcq(rng, correct, [...new Set([...near, ...extra].filter((x) => x && x !== correct))].slice(0, 3), {}, prompt);
}

export const pythonGens: Generator[] = [
  // ---------- 1.1 Values, variables and types ----------
  {
    id: "py-reassign",
    lab: V,
    level: 1,
    concept: "py-assign",
    label: "Reassigning a variable",
    make: (rng) => {
      const a = rng.int(2, 9);
      const k = rng.int(2, 6);
      const which = rng.pick(["a", "b", "a + b"] as const);
      const ans = which === "a" ? a + k : which === "b" ? a : 2 * a + k;
      return {
        prompt: "What does this print?",
        code: `a = ${a}\nb = a\na = a + ${k}\nprint(${which})`,
        steps: [numStep(ans, { traps: which === "b" ? [{ value: a + k, why: "b was pointed at a's value BEFORE a changed. Moving a later doesn't move b." }] : [] })],
        hint: "Run the lines in order and write down what each name holds after each line.",
        solution: [`a = ${a}, then b = ${a}, then a = ${a} + ${k} = ${a + k}.`, `So ${which} is ${ans}.`],
      };
    },
  },
  {
    id: "py-divmod",
    lab: V,
    level: 1,
    concept: "py-divmod",
    label: "// and % with sweets",
    make: (rng) => {
      const d = rng.int(3, 9);
      const n = d * rng.int(2, 9) + rng.int(1, d - 1);
      const op = rng.pick(["//", "%"] as const);
      const ans = op === "//" ? fdiv(n, d) : pmod(n, d);
      return {
        prompt: op === "//" ? `${n} sweets shared between ${d} friends. How many does each friend get?` : `${n} sweets shared between ${d} friends. How many are left over?`,
        code: `print(${n} ${op} ${d})`,
        steps: [numStep(ans, { traps: [{ value: op === "//" ? pmod(n, d) : fdiv(n, d), why: op === "//" ? "That's the leftover (%). // is how many each friend gets." : "That's how many each gets (//). % is what's left over." }] })],
        hint: `How many whole ${d}s fit into ${n}? What's left after that?`,
        solution: [`${n} = ${fdiv(n, d)} × ${d} + ${pmod(n, d)}`, `${n} // ${d} = ${fdiv(n, d)} and ${n} % ${d} = ${pmod(n, d)}.`],
      };
    },
  },
  {
    id: "py-precedence",
    lab: V,
    level: 2,
    concept: "py-precedence",
    label: "Which operator runs first",
    make: (rng) => {
      const a = rng.int(2, 9);
      const b = rng.int(2, 6);
      const c = rng.int(2, 4);
      const forms = [
        { code: `${a} + ${b} * ${c}`, v: a + b * c, ltr: (a + b) * c, steps: `${b} * ${c} = ${b * c} first, then ${a} + ${b * c}.` },
        { code: `(${a} + ${b}) * ${c}`, v: (a + b) * c, ltr: a + b * c, steps: `Brackets first: ${a} + ${b} = ${a + b}, then × ${c}.` },
        { code: `${a} * ${b} ** 2`, v: a * b ** 2, ltr: (a * b) ** 2, steps: `${b} ** 2 = ${b ** 2} first, then ${a} × ${b ** 2}.` },
        { code: `${a * c + b} - ${a * c} // ${c}`, v: a * c + b - a, ltr: fdiv(b, c), steps: `${a * c} // ${c} = ${a} first, then ${a * c + b} − ${a}.` },
      ];
      const f = rng.pick(forms);
      return {
        prompt: "What does this print?",
        code: `print(${f.code})`,
        steps: [numStep(f.v, { traps: [{ value: f.ltr, why: "Python doesn't just go left to right: brackets, then **, then * / // %, then + -." }] })],
        hint: "Brackets first, then **, then * / // %, then + and -.",
        solution: [f.steps, `= ${f.v}`],
      };
    },
  },
  {
    id: "py-neg-floor",
    lab: V,
    level: 3,
    concept: "py-divmod",
    label: "// and % with negative numbers",
    make: (rng) => {
      const d = rng.int(2, 5);
      const n = -(d * rng.int(1, 4) + rng.int(1, d - 1));
      const op = rng.pick(["//", "%"] as const);
      const ans = op === "//" ? fdiv(n, d) : pmod(n, d);
      return {
        prompt: "Careful with the minus sign. What does this print?",
        code: `print(${n} ${op} ${d})`,
        steps: [numStep(ans, { traps: [{ value: op === "//" ? Math.trunc(n / d) : n % d, why: "Python's // rounds DOWN (towards minus infinity), not towards zero, and % then takes the sign of the divisor." }] })],
        hint: "// rounds down: −3.5 becomes −4, not −3. And n == (n // d) * d + n % d always holds.",
        solution: [`${n} / ${d} = ${(n / d).toFixed(2)}, rounded down is ${fdiv(n, d)}.`, `${n} − (${fdiv(n, d)} × ${d}) = ${pmod(n, d)}, so ${n} % ${d} = ${pmod(n, d)}.`],
      };
    },
  },
  {
    id: "py-index",
    lab: V,
    level: 1,
    concept: "py-index",
    label: "Indexing a string",
    make: (rng) => {
      const w = rng.pick(WORDS);
      const neg = rng.chance(0.4);
      const k = neg ? rng.int(1, 3) : rng.int(0, Math.min(4, w.length - 1));
      const idx = neg ? w.length - k : k;
      const correct = w[idx];
      return {
        prompt: "What does this print?",
        code: `w = "${w}"\nprint(w[${neg ? -k : k}])`,
        steps: [letterChoice(rng, correct, [w[idx - 1], w[idx + 1]])],
        hint: neg ? "-1 is the last character, -2 the one before it." : "Counting starts at 0: w[0] is the first character.",
        solution: [`${w.split("").map((ch, i) => `${i}:${ch}`).join(" ")}`, `w[${neg ? -k : k}] is ${correct}.`],
      };
    },
  },
  {
    id: "py-slice",
    lab: V,
    level: 2,
    concept: "py-slice",
    label: "Slicing a string",
    make: (rng) => {
      const w = rng.pick(WORDS.filter((x) => x.length >= 6));
      const a = rng.int(0, w.length - 4);
      const b = rng.int(a + 2, Math.min(w.length - 1, a + 4));
      const correct = w.slice(a, b);
      const near = [w.slice(a, b + 1), w.slice(a + 1, b + 1), w.slice(Math.max(0, a - 1), b)].filter((x) => x.length > 0);
      return {
        prompt: "What does this print?",
        code: `w = "${w}"\nprint(w[${a}:${b}])`,
        steps: [mcq(rng, correct, near, { [w.slice(a, b + 1)]: "The stop index is a gap: the character after it is not included." })],
        hint: "Number the gaps between characters from 0. The slice takes everything between gap start and gap stop.",
        solution: [`Characters ${a} to ${b - 1} (stop ${b} is not included).`, `w[${a}:${b}] is ${correct}.`],
      };
    },
  },
  {
    id: "py-types",
    lab: V,
    level: 2,
    concept: "py-types",
    label: "What type is it",
    make: (rng) => {
      const pool: [string, string, string][] = [
        ["7 / 2", "float", "/ always gives a float."],
        ["8 / 4", "float", "/ always gives a float, even when the answer is whole (2.0)."],
        ["7 // 2", "int", "// with two ints gives an int."],
        ['"7" + "2"', "str", "+ joins two strings into a string."],
        ["3 > 2", "bool", "A comparison gives True or False."],
        ["2 ** 3", "int", "An int to a whole power stays an int."],
        ["4 * 1.0", "float", "Mixing int and float gives a float."],
        ['"ab" * 2', "str", "A string times a number repeats the string."],
        ['len("abc")', "int", "len counts, so it gives an int."],
        ["str(5)", "str", "str() turns a value into text."],
        ['int("5") + 1', "int", "int() turns the text into a number first."],
        ["1 == 1.0", "bool", "== gives True or False."],
      ];
      const [expr, type, why] = rng.pick(pool);
      return {
        prompt: "What type of value is this? (type(x).__name__ prints just the name.)",
        code: `print(type(${expr}).__name__)`,
        steps: [fixedChoice(["int", "float", "str", "bool"], type)],
        hint: "Quotes make str, a decimal point or / makes float, comparisons make bool.",
        solution: [why],
      };
    },
  },
  {
    id: "py-str-len",
    lab: V,
    level: 2,
    concept: "py-strings",
    label: "Joining and repeating strings",
    make: (rng) => {
      const [w1, w2] = sample(rng, WORDS, 2);
      const k = rng.int(2, 4);
      const rep = rng.chance(0.5);
      const ans = rep ? w1.length * k : w1.length + w2.length;
      return {
        prompt: "How long is the result?",
        code: rep ? `print(len("${w1}" * ${k}))` : `print(len("${w1}" + "${w2}"))`,
        steps: [numStep(ans)],
        hint: rep ? "* repeats the string. Count one copy, then multiply." : "+ joins the strings end to end.",
        solution: [rep ? `"${w1}" has ${w1.length} characters; ${k} copies have ${ans}.` : `${w1.length} + ${w2.length} = ${ans}.`],
      };
    },
  },
  // ---------- 1.2 Decisions and loops ----------
  {
    id: "py-range-len",
    lab: C,
    level: 1,
    concept: "py-range",
    label: "How many numbers in a range",
    make: (rng) => {
      const a = rng.int(0, 5);
      const c = rng.pick([1, 2, 3]);
      const b = a + rng.int(4, 12);
      const xs = pyRange(a, b, c);
      return {
        prompt: "How many numbers does this range give?",
        code: `print(len(range(${a}, ${b}, ${c})))`,
        steps: [numStep(xs.length, { traps: [{ value: pyRange(a, b + 1, c).length, why: "The stop value is never included." }] })],
        hint: `List them: start at ${a}, add ${c} each time, stop BEFORE ${b}.`,
        solution: [`range(${a}, ${b}, ${c}) gives ${xs.join(", ")}`, `That's ${xs.length} numbers.`],
      };
    },
  },
  {
    id: "py-range-list",
    lab: C,
    level: 2,
    concept: "py-range",
    label: "Listing a range",
    make: (rng) => {
      const down = rng.chance(0.3);
      const c = down ? -rng.int(2, 3) : rng.int(2, 3);
      const a = down ? rng.int(10, 15) : rng.int(0, 4);
      const b = down ? a - rng.int(6, 9) : a + rng.int(6, 9);
      const xs = pyRange(a, b, c);
      const withStop = [...xs, xs[xs.length - 1] + c];
      const fromZero = down ? xs.slice(1) : pyRange(0, b, c);
      return {
        prompt: "What does this print?",
        code: `print(list(range(${a}, ${b}, ${c})))`,
        steps: [mcq(rng, plist(xs), [plist(withStop), plist(fromZero), plist(xs.slice(0, -1))].filter((s) => s !== "[]"), { [plist(withStop)]: "That one goes past the stop. range stops BEFORE stop." })],
        hint: `Start at ${a} and keep adding ${c} while you are ${down ? "above" : "below"} ${b}.`,
        solution: [`${xs.join(" → ")}; the next value, ${xs[xs.length - 1] + c}, ${down ? "is not above" : "is not below"} ${b}.`],
      };
    },
  },
  {
    id: "py-loop-sum",
    lab: C,
    level: 2,
    concept: "py-accumulate",
    label: "Running total over a range",
    make: (rng) => {
      const a = rng.int(1, 4);
      const b = a + rng.int(3, 5);
      const xs = pyRange(a, b, 1);
      const sum = xs.reduce((s, x) => s + x, 0);
      return {
        prompt: "What does this print?",
        code: `total = 0\nfor x in range(${a}, ${b}):\n    total += x\nprint(total)`,
        steps: [numStep(sum, { traps: [{ value: sum + b, why: `range(${a}, ${b}) stops before ${b}, so ${b} isn't added.` }] })],
        hint: `Write out the values of x, then add them.`,
        solution: [`x takes ${xs.join(", ")}`, `${xs.join(" + ")} = ${sum}`],
      };
    },
  },
  {
    id: "py-if-chain",
    lab: C,
    level: 2,
    concept: "py-if",
    label: "Which branch runs",
    make: (rng) => {
      const hi = rng.pick([30, 35, 40]);
      const lo = rng.pick([15, 20]);
      const t = rng.pick([lo - 3, lo, lo + 4, hi - 1, hi, hi + 2]);
      const strict = rng.chance(0.5);
      const op = strict ? ">" : ">=";
      const out = (strict ? t > hi : t >= hi) ? "hot" : (strict ? t > lo : t >= lo) ? "warm" : "cool";
      return {
        prompt: `It's ${t} degrees. What does this print?`,
        code: `t = ${t}\nif t ${op} ${hi}:\n    print("hot")\nelif t ${op} ${lo}:\n    print("warm")\nelse:\n    print("cool")`,
        steps: [fixedChoice(["hot", "warm", "cool"], out)],
        hint: `Test from the top: is ${t} ${op} ${hi}? If not, is ${t} ${op} ${lo}?`,
        solution: [`${t} ${op} ${hi} is ${(strict ? t > hi : t >= hi) ? "True" : "False"}.`, ...(out === "hot" ? [] : [`${t} ${op} ${lo} is ${(strict ? t > lo : t >= lo) ? "True" : "False"}.`]), `So it prints ${out}.`],
      };
    },
  },
  {
    id: "py-while-halve",
    lab: C,
    level: 2,
    concept: "py-while",
    label: "Counting halvings",
    make: (rng) => {
      const n = rng.int(9, 130);
      let m = n;
      const seq = [m];
      while (m > 1) {
        m = Math.floor(m / 2);
        seq.push(m);
      }
      return {
        prompt: "How many times does the loop run?",
        code: `n = ${n}\nsteps = 0\nwhile n > 1:\n    n = n // 2\n    steps += 1\nprint(steps)`,
        steps: [numStep(seq.length - 1, { traps: [{ value: seq.length, why: "Count the arrows, not the numbers: the start value isn't a step." }] })],
        hint: "Keep halving (rounding down) until you reach 1, counting each halving.",
        solution: [seq.join(" → "), `${seq.length - 1} halvings.`],
      };
    },
  },
  {
    id: "py-filter-sum",
    lab: C,
    level: 3,
    concept: "py-accumulate",
    label: "Loop with a condition inside",
    make: (rng) => {
      const xs = Array.from({ length: 6 }, () => rng.int(1, 20));
      const even = rng.chance(0.5);
      const t = rng.int(6, 12);
      const keep = xs.filter((x) => (even ? x % 2 === 0 : x > t));
      const sum = keep.reduce((s, x) => s + x, 0);
      return {
        prompt: "What does this print?",
        code: `total = 0\nfor x in ${plist(xs)}:\n    if ${even ? "x % 2 == 0" : `x > ${t}`}:\n        total += x\nprint(total)`,
        steps: [numStep(sum)],
        hint: even ? "Only even numbers (x % 2 == 0) are added." : `Only numbers bigger than ${t} are added.`,
        solution: [`Kept: ${keep.length ? keep.join(", ") : "none"}`, `Total: ${sum}`],
      };
    },
  },
  {
    id: "py-break-count",
    lab: C,
    level: 3,
    concept: "py-break",
    label: "Counting until break",
    make: (rng) => {
      const t = rng.int(10, 15);
      const xs = Array.from({ length: 6 }, () => rng.int(1, 9));
      xs[rng.int(1, 4)] = t + rng.int(1, 5);
      let count = 0;
      for (const x of xs) {
        if (x > t) break;
        count += 1;
      }
      return {
        prompt: "What does this print?",
        code: `count = 0\nfor x in ${plist(xs)}:\n    if x > ${t}:\n        break\n    count += 1\nprint(count)`,
        steps: [numStep(count, { traps: [{ value: xs.filter((x) => x <= t).length, why: "break stops the loop for good. Numbers after the break are never looked at." }] })],
        hint: `Walk through the list. The loop ends at the first number over ${t}.`,
        solution: [`The first number over ${t} is at position ${count}, so ${count} numbers were counted before break.`],
      };
    },
  },
  {
    id: "py-while-overshoot",
    lab: C,
    level: 3,
    concept: "py-while",
    label: "Where a while loop stops",
    make: (rng) => {
      const step = rng.int(3, 7);
      const limit = rng.int(15, 40);
      let k = 0;
      while (k < limit) k += step;
      return {
        prompt: "What does this print?",
        code: `k = 0\nwhile k < ${limit}:\n    k += ${step}\nprint(k)`,
        steps: [numStep(k, { traps: [{ value: limit, why: `The loop only checks k < ${limit} before each round, so k can jump past ${limit}.` }, { value: k - step, why: "That's the value before the last round. The last round still runs while k is below the limit." }] })],
        hint: `Count up in ${step}s from 0. Stop at the first value that is NOT below ${limit}.`,
        solution: [`0 → ${Array.from({ length: k / step }, (_, i) => (i + 1) * step).join(" → ")}`, `${k} is the first value not below ${limit}.`],
      };
    },
  },
];
