import { describe, expect, it } from "vitest";
import { GENERATORS, buildRound, makeQuestion, questionOfTheDay, buildReview, CONCEPTS } from "@/practice";
import { close, parseNumber } from "@/practice/helpers";
import { greedyChop, tokenize, simpleCount } from "@/practice/tokenizer";
import { LABS } from "@/labs/registry";
import { ROADMAP } from "@/content/roadmap";
import { RESOURCES } from "@/content/resources";
import { PROJECTS } from "@/content/projects";

const SEEDS = Array.from({ length: 400 }, (_, i) => i * 7919 + 13);

describe("question generators", () => {
  it("covers every lab with easy, medium and hard templates", () => {
    for (const lab of LABS) {
      const gens = GENERATORS.filter((g) => g.lab === lab.slug);
      expect(gens.length, lab.slug).toBeGreaterThanOrEqual(6);
      for (const lv of [1, 2, 3]) expect(gens.some((g) => g.level === lv), `${lab.slug} level ${lv}`).toBe(true);
    }
  });

  it("has unique ids and known concepts", () => {
    expect(new Set(GENERATORS.map((g) => g.id)).size).toBe(GENERATORS.length);
    for (const g of GENERATORS) expect(CONCEPTS[g.concept], g.concept).toBeTruthy();
  });

  for (const g of GENERATORS) {
    it(`${g.id} always produces a well-formed, answerable question`, () => {
      for (const seed of SEEDS) {
        const q = makeQuestion(g, seed);
        const where = `${g.id} seed ${seed}`;
        expect(q.prompt.trim().length, where).toBeGreaterThan(5);
        expect(q.hint.trim().length, where).toBeGreaterThan(3);
        expect(q.solution.length, where).toBeGreaterThan(0);
        expect(q.steps.length, where).toBeGreaterThan(0);
        expect(q.prompt + (q.code ?? "") + q.solution.join(""), where).not.toMatch(/NaN|undefined|Infinity|\[object/);
        for (const s of q.steps) {
          if (s.kind === "choice") {
            expect(s.options.length, where).toBeGreaterThanOrEqual(2);
            expect(new Set(s.options).size, `${where} duplicate options ${s.options}`).toBe(s.options.length);
            expect(s.answer, where).toBeGreaterThanOrEqual(0);
            expect(s.answer, where).toBeLessThan(s.options.length);
          } else if (s.kind === "number") {
            expect(Number.isFinite(s.answer), where).toBe(true);
            for (const t of s.traps ?? []) {
              expect(close(t.value, s.answer, s.tolerance ?? 1e-6), `${where}: trap equals the answer (${t.value})`).toBe(false);
            }
          } else {
            expect([...s.items].sort(), where).toEqual([...s.answer].sort());
            expect(s.items.join("|"), `${where} starts solved`).not.toBe(s.answer.join("|"));
          }
        }
      }
    });
  }

  it("rebuilds the same question from the same seed", () => {
    for (const g of GENERATORS) expect(JSON.stringify(makeQuestion(g, 42))).toBe(JSON.stringify(makeQuestion(g, 42)));
  });
});

describe("spot checks of computed answers", () => {
  const find = (id: string) => GENERATORS.find((g) => g.id === id)!;

  it("weighted sum steps add up", () => {
    for (const seed of SEEDS) {
      const q = makeQuestion(find("nn-sum"), seed);
      const [a, b, z] = q.steps.map((s) => (s.kind === "number" ? s.answer : NaN));
      const bias = Number(q.code!.match(/b {2}= (−?\d+)/)![1].replace("−", "-"));
      expect(z).toBe(a + b + bias);
    }
  });

  it("gradient step goes against the slope", () => {
    for (const seed of SEEDS) {
      const q = makeQuestion(find("gd-slope-then-step"), seed);
      const [slope, nw] = q.steps.map((s) => (s.kind === "number" ? s.answer : NaN));
      const w = Number(q.prompt.match(/Start at w = (−?[\d.]+)/)![1].replace("−", "-"));
      const lr = Number(q.prompt.match(/η = (\d+(?:\.\d+)?)/)![1]);
      expect(nw).toBeCloseTo(w - lr * slope, 9);
    }
  });

  it("convolution total is the sum of the row sums", () => {
    for (const seed of SEEDS) {
      const q = makeQuestion(find("cv-conv-sum"), seed);
      const v = q.steps.map((s) => (s.kind === "number" ? s.answer : NaN));
      expect(v[3]).toBe(v[0] + v[1] + v[2]);
    }
  });
});

describe("rounds, review and question of the day", () => {
  it("builds rounds of the right size for every lab and lens", () => {
    for (const lab of LABS)
      for (const lens of ["explorer", "builder", "engineer"] as const) {
        expect(buildRound(lab.slug, "warmup", lens, 7)).toHaveLength(3);
        expect(buildRound(lab.slug, "core", lens, 7)).toHaveLength(4);
        expect(buildRound(lab.slug, "boss", lens, 7)).toHaveLength(3);
        expect(buildRound(lab.slug, "boss", lens, 7).every((q) => q.lab === lab.slug)).toBe(true);
      }
  });

  it("boss rounds for engineers are mostly hard", () => {
    const qs = LABS.flatMap((l) => buildRound(l.slug, "boss", "engineer", 99));
    expect(qs.filter((q) => q.level === 3).length / qs.length).toBeGreaterThan(0.6);
  });

  it("question of the day is stable per date and changes across dates", () => {
    expect(questionOfTheDay("2026-12-11").id).toBe(questionOfTheDay("2026-12-11").id);
    const ids = new Set(Array.from({ length: 30 }, (_, i) => questionOfTheDay(`2026-12-${String(i + 1).padStart(2, "0")}`).gen));
    expect(ids.size).toBeGreaterThan(10);
  });

  it("review ignores unknown generator ids", () => {
    expect(buildReview(["nope", "nn-sum"], 3)).toHaveLength(1);
  });
});

describe("toy tokenizer", () => {
  it("chops with longest match first", () => {
    const v = new Set(["un", "believ", "able", "play", "ing", "re"]);
    expect(greedyChop("unbelievable", v)).toEqual(["un", "believ", "able"]);
    expect(greedyChop("replaying", v)).toEqual(["re", "play", "ing"]);
    expect(greedyChop("xyz", v)).toEqual(["x", "y", "z"]);
  });
  it("keeps common words whole and chops rare ones", () => {
    expect(tokenize("the robot").map((t) => t.text)).toEqual(["the", "robot"]);
    expect(tokenize("Unbelievable!").map((t) => t.text)).toEqual(["Un", "believ", "able", "!"]);
    expect(tokenize("Unbelievable!").every((t) => t.id > 0)).toBe(true);
  });
  it("counts simple tokens", () => {
    expect(simpleCount("Hello, robot!")).toBe(4);
  });
});

describe("number parsing", () => {
  it("accepts friendly formats", () => {
    expect(parseNumber("−3")).toBe(-3);
    expect(parseNumber("3/4")).toBe(0.75);
    expect(parseNumber("1,500")).toBe(1500);
    expect(parseNumber("₹2.5")).toBe(2.5);
    expect(parseNumber("abc")).toBeNull();
    expect(parseNumber("4/0")).toBeNull();
  });
});

describe("content integrity", () => {
  it("roadmap resources all exist in the library", () => {
    for (const s of ROADMAP) for (const url of s.resources) expect(RESOURCES.some((r) => r.url === url), url).toBe(true);
  });
  it("roadmap labs exist", () => {
    for (const s of ROADMAP) for (const l of s.labs) expect(LABS.some((x) => x.slug === l), l).toBe(true);
  });
  it("resource URLs are https and unique", () => {
    const urls = RESOURCES.map((r) => r.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const u of [...urls, ...PROJECTS.flatMap((g) => g.items.map((p) => p.link?.url).filter(Boolean) as string[])]) expect(u).toMatch(/^https:\/\//);
  });
});
