/**
 * Interactive step lessons and Python drills, checked against real Python (public/py/harness.py,
 * the same runner the browser uses):
 *  - every "predict" answer, "out" choice, filled-in blank and Parsons order prints what the card claims
 *  - every run step's answer passes and its starter fails
 *  - every recorded step-through in src/content/steps/traces.json matches a fresh run
 *    (regenerate with: UPDATE_TRACES=1 npx vitest run tests/steps.test.ts)
 *  - every drill generator's answer key matches Python's output across many seeds
 */
import { describe, expect, it } from "vitest";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ALL_LESSONS, lessonBySlug } from "@/content/curriculum";
import { STEP_LESSONS, askFrame, traceKey } from "@/content/steps";
import { fillBlanks, goalMetFor, initialState, reachable, sameOutput, splitBlanks } from "@/content/steps/logic";
import type { StepDef, TraceFrame } from "@/content/steps/types";
import { GENERATORS, makeQuestion } from "@/practice";

const root = path.resolve(__dirname, "..");
const py =
  process.env.LESSON_PYTHON ??
  [path.join(root, ".cache/pyenv/Scripts/python.exe"), path.join(root, ".cache/pyenv/bin/python")].find((p) => existsSync(p));
const work = path.join(root, ".cache/steps");
const tracesFile = path.join(root, "src/content/steps/traces.json");
const run = promisify(execFile);

const allSteps = () =>
  STEP_LESSONS.flatMap((l) => l.parts.flatMap((p) => [...p.steps, ...p.check].map((s) => ({ lesson: l.lesson, part: p.id, s: s as StepDef }))));
const where = (x: { lesson: string; part: string; s: { id: string } }) => `${x.lesson}/${x.part}/${x.s.id}`;

describe("step lessons: structure", () => {
  it("belong to real lessons and have well-formed parts", () => {
    const slugs = new Set(ALL_LESSONS.map((x) => x.lesson.slug));
    for (const l of STEP_LESSONS) {
      expect(slugs.has(l.lesson), l.lesson).toBe(true);
      expect(new Set(l.parts.map((p) => p.id)).size).toBe(l.parts.length);
      for (const p of l.parts) {
        const ids = [...p.steps, ...p.check].map((s) => s.id);
        expect(new Set(ids).size, `${l.lesson}/${p.id} duplicate ids`).toBe(ids.length);
        // every path gets a real part: at least 5 cards for the default (Builder) path
        expect(p.steps.filter((s) => !s.lens || s.lens.includes("builder")).length, `${l.lesson}/${p.id}`).toBeGreaterThanOrEqual(5);
        expect(p.check.length, `${l.lesson}/${p.id} skills check`).toBe(3);
        // most cards must ask the learner to do something
        const doing = p.steps.filter((s) => s.kind !== "read").length;
        expect(doing / p.steps.length, `${l.lesson}/${p.id} too much reading`).toBeGreaterThanOrEqual(0.75);
      }
    }
  });

  it("every card is answerable", () => {
    for (const x of allSteps()) {
      const s = x.s;
      const at = where(x);
      if (s.kind === "choice") expect(s.options.filter((o) => o.ok).length, at).toBe(1);
      if (s.kind === "blank") {
        const gaps = splitBlanks(s.code).filter((p) => typeof p === "number");
        expect(gaps.length, at).toBe(s.blanks.length);
        for (const b of s.blanks) expect(b.options, at).toContain(b.answer);
      }
      if (s.kind === "order") expect(s.lines.length, at).toBeGreaterThanOrEqual(3);
      if (s.kind === "bug") expect(s.line >= 1 && s.line <= s.code.split("\n").length, at).toBe(true);
      if (s.kind === "sort") for (const it of s.items) expect(it.b >= 0 && it.b < s.buckets.length, at).toBe(true);
      if (s.kind === "explore") {
        let ok = false;
        for (const st of reachable(s.visual)) if (goalMetFor(s.visual, s.goal, st)) { ok = true; break; }
        expect(ok, `${at}: goal can't be reached with the controls`).toBe(true);
        // and it must not already be solved when the card opens
        expect(goalMetFor(s.visual, s.goal, initialState(s.visual)), `${at} starts solved`).toBe(false);
      }
    }
  });

  it("drill generators exist for every step lesson", () => {
    for (const l of STEP_LESSONS) {
      const coding = lessonBySlug(l.lesson)?.module.coding !== false;
      expect(GENERATORS.filter((g) => g.lab === `lesson:${l.lesson}`).length, l.lesson).toBeGreaterThanOrEqual(coding ? 6 : 2);
    }
  });

  it("no-code lessons use no code cards", () => {
    for (const x of allSteps()) {
      if (lessonBySlug(x.lesson)?.module.coding !== false) continue;
      expect(["predict", "blank", "trace", "run"], where(x)).not.toContain(x.s.kind);
      if (x.s.kind === "order" || x.s.kind === "bug") expect(x.s.plain, `${where(x)} should be plain text`).toBe(true);
    }
  });
});

interface Job {
  id: string;
  type: "out" | "run" | "trace";
  code?: string;
  starter?: string;
  solution?: string;
  checks?: { label: string; code: string }[];
}

const DRIVER = `
import json, sys
ns = {}
exec(open(sys.argv[1], encoding="utf-8").read(), ns)
jobs = json.load(open(sys.argv[2], encoding="utf-8"))
res = {}
for j in jobs:
    if j["type"] == "out":
        r = json.loads(ns["lf_run"](j["code"], "[]", False))
        res[j["id"]] = {"ok": r["ok"], "error": r["error"], "out": r["out"]}
    elif j["type"] == "run":
        a = json.loads(ns["lf_run"](j["solution"], json.dumps(j["checks"]), False))
        b = json.loads(ns["lf_run"](j["starter"], json.dumps(j["checks"]), False))
        res[j["id"]] = {"solution": a["ok"] and all(c["pass"] for c in a["checks"]), "starter": b["ok"] and all(c["pass"] for c in b["checks"]), "error": a["error"], "checks": a["checks"]}
    else:
        r = json.loads(ns["lf_run"](j["code"], "[]", True))
        frames = []
        for s in r["steps"] or []:
            f = {"line": s["line"], "vars": s["vars"], "out": s["out"]}
            if "ret" in s and s["fn"] == "<module>":
                f["end"] = True
            frames.append(f)
        res[j["id"]] = {"ok": r["ok"] and not r["truncated"], "error": r["error"], "frames": frames}
print(json.dumps(res))
`;

describe.skipIf(!py)("step lessons and drills: real Python", () => {
  const SEEDS = 40;
  const jobs: Job[] = [];
  const expectOut = new Map<string, string[]>(); // job id -> acceptable outputs
  const traceJobs = new Map<string, { at: string; ask?: { line: number | "end"; hit?: number; name: string } }>();

  for (const x of allSteps()) {
    const s = x.s;
    const id = where(x);
    if (s.kind === "predict") {
      jobs.push({ id, type: "out", code: s.code });
      expectOut.set(id, [s.answer, ...(s.accept ?? [])]);
    } else if (s.kind === "choice" && s.out && s.code) {
      jobs.push({ id, type: "out", code: s.code });
      expectOut.set(id, [s.options.find((o) => o.ok)!.t]);
    } else if (s.kind === "blank" && s.expect !== undefined) {
      jobs.push({ id, type: "out", code: fillBlanks(s.code, s.blanks.map((b) => b.answer)) });
      expectOut.set(id, [s.expect]);
    } else if (s.kind === "order" && s.expect !== undefined) {
      jobs.push({ id, type: "out", code: [...(s.given ?? []), ...s.lines].join("\n") });
      expectOut.set(id, [s.expect]);
    } else if (s.kind === "run") {
      jobs.push({ id, type: "run", starter: s.starter, solution: s.solution, checks: s.checks });
    } else if (s.kind === "trace") {
      const k = traceKey(s.code);
      if (!traceJobs.has(k)) jobs.push({ id: `trace:${k}`, type: "trace", code: s.code });
      traceJobs.set(k, { at: id, ask: s.ask });
    }
  }
  // Python drills print their answer; no-code drills (AI for Everyone) show tables instead
  const pyGens = GENERATORS.filter((g) => g.lab.startsWith("lesson:") && lessonBySlug(g.lab.slice(7))?.module.coding !== false);
  const genExpect = new Map<string, { kind: "number"; v: number } | { kind: "choice"; v: string }>();
  for (const g of pyGens)
    for (let seed = 1; seed <= SEEDS; seed++) {
      const q = makeQuestion(g, seed * 7919);
      const st = q.steps[0];
      const id = `gen:${q.id}`;
      jobs.push({ id, type: "out", code: q.code! });
      genExpect.set(id, st.kind === "number" ? { kind: "number", v: st.answer } : { kind: "choice", v: st.kind === "choice" ? st.options[st.answer] : "" });
    }

  let res: Record<string, { ok?: boolean; error?: string | null; out?: string; frames?: TraceFrame[]; solution?: boolean; starter?: boolean; checks?: unknown }> = {};

  it("runs every program", async () => {
    mkdirSync(work, { recursive: true });
    const driver = path.join(work, "driver.py");
    const data = path.join(work, "jobs.json");
    writeFileSync(driver, DRIVER, "utf8");
    writeFileSync(data, JSON.stringify(jobs), "utf8");
    const { stdout } = await run(py!, ["-I", driver, path.join(root, "public/py/harness.py"), data], {
      encoding: "utf8",
      timeout: 300_000,
      maxBuffer: 64 * 1024 * 1024,
      env: { ...process.env, PYTHONWARNINGS: "ignore", PYTHONIOENCODING: "utf-8" },
    });
    res = JSON.parse(stdout.trim().split("\n").pop()!);
    expect(Object.keys(res).length).toBe(jobs.length);
  }, 310_000);

  it("every card's claimed output is what Python prints", () => {
    const bad: string[] = [];
    for (const [id, want] of expectOut) {
      const r = res[id];
      if (!r?.ok) bad.push(`${id}: ${r?.error}`);
      else if (!want.some((w) => sameOutput(r.out ?? "", w))) bad.push(`${id}: printed ${JSON.stringify(r.out)}, card says ${JSON.stringify(want[0])}`);
    }
    expect(bad).toEqual([]);
  });

  it("every run step: the answer passes and the starter fails", () => {
    const bad = jobs
      .filter((j) => j.type === "run")
      .flatMap((j) => [...(!res[j.id]?.solution ? [`${j.id}: answer fails ${JSON.stringify(res[j.id]?.checks ?? res[j.id]?.error)}`] : []), ...(res[j.id]?.starter ? [`${j.id}: starter already passes`] : [])]);
    expect(bad).toEqual([]);
  });

  it("recorded step-throughs match Python, and every trace question has an answer", () => {
    const fresh: Record<string, TraceFrame[]> = {};
    for (const [k, t] of traceJobs) {
      const r = res[`trace:${k}`];
      expect(r?.ok, `${t.at}: ${r?.error}`).toBe(true);
      fresh[k] = r!.frames!;
      if (t.ask) {
        const i = askFrame(fresh[k], t.ask);
        expect(i, `${t.at}: ask points at no step`).toBeGreaterThanOrEqual(0);
        expect(fresh[k][i].vars[t.ask.name], `${t.at}: ${t.ask.name} has no value there`).toBeDefined();
      }
    }
    const sorted = Object.fromEntries(Object.keys(fresh).sort().map((k) => [k, fresh[k]]));
    if (process.env.UPDATE_TRACES) writeFileSync(tracesFile, JSON.stringify(sorted, null, 1) + "\n", "utf8");
    const stored = JSON.parse(readFileSync(tracesFile, "utf8"));
    expect(stored, "traces.json is stale: run UPDATE_TRACES=1 npx vitest run tests/steps.test.ts").toEqual(sorted);
  });

  it(`every drill answer key matches Python (${SEEDS} seeds per generator)`, () => {
    const bad: string[] = [];
    for (const [id, want] of genExpect) {
      const r = res[id];
      const out = (r?.out ?? "").trim();
      if (!r?.ok) bad.push(`${id}: ${r?.error}`);
      else if (want.kind === "number" ? Math.abs(Number(out) - want.v) > 1e-9 : out !== want.v) bad.push(`${id}: Python printed ${out}, key says ${want.v}`);
    }
    expect(bad).toEqual([]);
  });
});
