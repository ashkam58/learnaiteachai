import type { Generator } from "../types";
import { fixedChoice, fmt, mcq, numStep, sample } from "../helpers";

const LAB = "how-computers-see" as const;

const KERNELS = {
  vertical: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]],
  horizontal: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]],
  blur: [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
  identity: [[0, 0, 0], [0, 1, 0], [0, 0, 0]],
} as const;

const grid = (g: readonly (readonly number[])[]) => g.map((r) => r.map((v) => fmt(v).padStart(3)).join(" ")).join("\n");
const inline = (g: readonly (readonly number[])[]) => `[${g.map((r) => r.map(fmt).join(" ")).join(" / ")}]`;

export const visionGens: Generator[] = [
  {
    id: "cv-count-pixels",
    lab: LAB,
    level: 1,
    concept: "pixels",
    label: "Count the pixels",
    make(rng) {
      const w = rng.int(3, 12), h = rng.int(3, 12);
      return {
        prompt: `A grayscale picture is ${w} pixels wide and ${h} pixels tall. How many pixels (numbers) is that?`,
        steps: [numStep(w * h, { traps: [{ value: w + h, why: "You added the sides. A grid has rows × columns squares." }] })],
        hint: "Think of a grid: rows × columns.",
        solution: [`${w} × ${h} = ${w * h} pixels, one number each.`],
      };
    },
  },
  {
    id: "cv-rgb",
    lab: LAB,
    level: 2,
    concept: "rgb",
    label: "Numbers in a colour image",
    make(rng) {
      const w = rng.int(2, 10), h = rng.int(2, 10);
      return {
        prompt: `A colour (RGB) picture is ${w} × ${h} pixels. Each pixel stores red, green and blue. How many numbers in total?`,
        steps: [numStep(w * h * 3, { traps: [{ value: w * h, why: "That's the number of pixels. Each colour pixel needs 3 numbers." }] })],
        hint: "Pixels first, then 3 numbers per pixel.",
        solution: [`Pixels: ${w} × ${h} = ${w * h}`, `Numbers: ${w * h} × 3 = ${w * h * 3}`],
      };
    },
  },
  {
    id: "cv-brightness",
    lab: LAB,
    level: 1,
    concept: "pixels",
    label: "Brightest or darkest pixel",
    make(rng) {
      const vals = sample(rng, [0, 12, 40, 64, 90, 128, 150, 200, 230, 255], 4);
      const brightest = rng.chance(0.5);
      const target = brightest ? Math.max(...vals) : Math.min(...vals);
      return {
        prompt: `In grayscale, 0 is black and 255 is white. Which pixel value is the ${brightest ? "brightest" : "darkest"}?`,
        steps: [fixedChoice(vals.map(String), String(target))],
        hint: brightest ? "Closest to 255 is closest to white." : "Closest to 0 is closest to black.",
        solution: [`${target} is the ${brightest ? "largest" : "smallest"} value, so it is the ${brightest ? "brightest" : "darkest"}.`],
      };
    },
  },
  {
    id: "cv-which-filter",
    lab: LAB,
    level: 2,
    concept: "edge-filters",
    label: "Pick the right filter",
    make(rng) {
      const ask = rng.pick(["vertical", "horizontal", "identity", "blur"] as const);
      const question = {
        vertical: "Which filter lights up vertical edges (dark on the left, bright on the right)?",
        horizontal: "Which filter lights up horizontal edges (dark on top, bright below)?",
        identity: "Which filter gives back the same picture, unchanged?",
        blur: "Which filter adds up the whole neighbourhood (a blur)?",
      }[ask];
      const label = (k: keyof typeof KERNELS) => inline(KERNELS[k]);
      return {
        prompt: question + "\nRows are separated by /.",
        steps: [mcq(rng, label(ask), (Object.keys(KERNELS) as (keyof typeof KERNELS)[]).filter((k) => k !== ask).map(label))],
        hint: "Negative weights on one side and positive on the other compare the two sides.",
        solution: [
          `Vertical edges: ${label("vertical")} compares left (−1) with right (+1).`,
          `Horizontal edges: ${label("horizontal")} compares top with bottom.`,
          `Identity: ${label("identity")} keeps only the centre pixel. Blur: ${label("blur")} adds all nine.`,
        ],
      };
    },
  },
  {
    id: "cv-conv-sum",
    lab: LAB,
    level: 2,
    concept: "convolution",
    label: "One convolution output, row by row",
    make(rng) {
      const kName = rng.pick(["vertical", "horizontal"] as const);
      const k = KERNELS[kName];
      const patch = [0, 1, 2].map(() => [0, 1, 2].map(() => rng.int(0, 2)));
      const rowSums = patch.map((r, i) => r.reduce((s, v, j) => s + v * k[i][j], 0));
      const total = rowSums.reduce((a, b) => a + b, 0);
      return {
        prompt: "Multiply each pixel by the filter weight in the same spot, then add everything up.",
        code: `Patch:\n${grid(patch)}\n\nFilter (${kName} edges):\n${grid(k)}`,
        steps: [
          numStep(rowSums[0], { prompt: "Top row: sum of (pixel × weight) = ?" }),
          numStep(rowSums[1], { prompt: "Middle row = ?" }),
          numStep(rowSums[2], { prompt: "Bottom row = ?" }),
          numStep(total, { prompt: "Output value (all three rows added) = ?" }),
        ],
        hint: "Anything × 0 is 0, so only the ±1 spots matter.",
        solution: [
          ...patch.map((r, i) => `Row ${i + 1}: ${r.map((v, j) => `${v}×${fmt(k[i][j])}`).join(" + ")} = ${fmt(rowSums[i])}`),
          `Total = ${rowSums.map(fmt).join(" + ")} = ${fmt(total)}`,
        ],
      };
    },
  },
  {
    id: "cv-edge-strength",
    lab: LAB,
    level: 3,
    concept: "convolution",
    label: "How strong is the edge?",
    make(rng) {
      let a = 0, b = 0, c = 0;
      do { a = rng.int(0, 4); b = rng.int(0, 4); c = rng.int(0, 4); } while (a === c);
      const out = 3 * (c - a);
      const patch = [[a, b, c], [a, b, c], [a, b, c]];
      return {
        prompt: "Each column of this patch has one brightness. Apply the vertical-edge filter.",
        code: `Patch:\n${grid(patch)}\n\nFilter:\n${grid(KERNELS.vertical)}`,
        steps: [
          numStep(out, { prompt: "Output value = ?", traps: [{ value: c - a, why: "That's one row. There are three identical rows." }] }),
          fixedChoice(["Dark → bright (left to right)", "Bright → dark (left to right)"], out > 0 ? "Dark → bright (left to right)" : "Bright → dark (left to right)", {}, `The sign of ${fmt(out)} tells us the edge goes…`),
        ],
        hint: "Each row gives −left + right. The middle column is multiplied by 0.",
        solution: [`Each row: −${a} + 0×${b} + ${c} = ${fmt(c - a)}`, `Three rows: 3 × ${fmt(c - a)} = ${fmt(out)}`, out > 0 ? "Positive: brighter on the right." : "Negative: brighter on the left."],
      };
    },
  },
  {
    id: "cv-output-size",
    lab: LAB,
    level: 3,
    concept: "output-size",
    label: "Size of a feature map",
    make(rng) {
      const k = rng.pick([3, 5]);
      const stride = rng.pick([1, 1, 2]);
      let n = rng.int(6, 28);
      if (stride === 2 && (n - k) % 2 !== 0) n += 1;
      const out = Math.floor((n - k) / stride) + 1;
      return {
        prompt: `A ${k}×${k} filter slides over a ${n}×${n} image, ${stride === 1 ? "one pixel at a time" : "jumping 2 pixels each move (stride 2)"}, with no padding. How wide is the output?`,
        steps: [numStep(out, { traps: [{ value: n - k, why: "Off by one! Count the starting positions, including the first one." }] })],
        hint: stride === 1 ? "Count where the filter's left edge can start: positions 1 … N − K + 1." : "Positions: (N − K) ÷ stride + 1.",
        solution: stride === 1
          ? [`Output = N − K + 1 = ${n} − ${k} + 1 = ${out}`]
          : [`Output = (N − K) ÷ 2 + 1 = (${n} − ${k}) ÷ 2 + 1 = ${out}`],
      };
    },
  },
];
