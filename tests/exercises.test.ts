/**
 * Every coding exercise is run through public/py/harness.py, the same file the browser uses:
 * the answer must pass every check, and the starter code must fail at least one (so nobody
 * "passes" by pressing Check without writing anything). Needs the Python from .cache/pyenv
 * (or LESSON_PYTHON); skipped when there is none.
 */
import { describe, expect, it } from "vitest";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { EXERCISES } from "@/content/exercises";
import { ALL_LESSONS } from "@/content/curriculum";

const root = path.resolve(__dirname, "..");
const py =
  process.env.LESSON_PYTHON ??
  [path.join(root, ".cache/pyenv/Scripts/python.exe"), path.join(root, ".cache/pyenv/bin/python")].find((p) => existsSync(p));
const work = path.join(root, ".cache/exercises");
const run = promisify(execFile);

interface Outcome {
  lesson: string;
  which: "solution" | "starter";
  ok: boolean;
  error: string | null;
  checks: { label: string; pass: boolean; msg?: string }[];
}

const DRIVER = `
import json, os, sys
os.chdir(sys.argv[3])
ns = {}
exec(open(sys.argv[1], encoding="utf-8").read(), ns)
items = json.load(open(sys.argv[2], encoding="utf-8"))
out = []
for it in items:
    for which in ("solution", "starter"):
        r = json.loads(ns["lf_run"](it[which], json.dumps(it["checks"]), False))
        out.append({"lesson": it["lesson"], "which": which, "ok": r["ok"], "error": r["error"], "checks": r["checks"]})
    # the step-through must also work on the answer
    t = json.loads(ns["lf_run"](it["solution"], "[]", True))
    out.append({"lesson": it["lesson"], "which": "trace", "ok": t["ok"] and len(t["steps"]) > 0, "error": t["error"], "checks": []})
print(json.dumps(out))
`;

describe("coding exercises", () => {
  it("every lesson has exactly one exercise, with hints and at least two checks", () => {
    // modules marked coding: false (AI for Everyone) have no programming, so no exercises
    const lessons = new Set(ALL_LESSONS.filter((x) => x.module.coding !== false).map((x) => x.lesson.slug));
    const seen = new Set<string>();
    for (const e of EXERCISES) {
      expect(lessons.has(e.lesson), `unknown lesson ${e.lesson}`).toBe(true);
      expect(seen.has(e.lesson), `duplicate exercise for ${e.lesson}`).toBe(false);
      seen.add(e.lesson);
      expect(e.checks.length, e.lesson).toBeGreaterThanOrEqual(2);
      expect(e.hints.length, e.lesson).toBeGreaterThanOrEqual(2);
      expect(e.starter).not.toBe(e.solution);
    }
    expect([...lessons].filter((l) => !seen.has(l))).toEqual([]);
  });

  describe.skipIf(!py)("run in real Python", () => {
    let results: Outcome[] = [];
    it("runs all exercises", async () => {
      mkdirSync(work, { recursive: true });
      const driver = path.join(work, "driver.py");
      const data = path.join(work, "exercises.json");
      writeFileSync(driver, DRIVER, "utf8");
      writeFileSync(data, JSON.stringify(EXERCISES), "utf8");
      const { stdout } = await run(py!, ["-I", driver, path.join(root, "public/py/harness.py"), data, work], {
        encoding: "utf8",
        timeout: 600_000,
        maxBuffer: 64 * 1024 * 1024,
        env: { ...process.env, MPLBACKEND: "Agg", PYTHONWARNINGS: "ignore" },
      });
      results = JSON.parse(stdout.trim().split("\n").pop()!);
      expect(results.length).toBe(EXERCISES.length * 3);
    }, 610_000);

    it("every answer passes all its checks, and steps through", () => {
      const bad = results
        .filter((r) => r.which !== "starter")
        .filter((r) => !r.ok || r.checks.some((c) => !c.pass))
        .map((r) => `${r.lesson} [${r.which}]: ${r.error ?? r.checks.filter((c) => !c.pass).map((c) => `${c.label}: ${c.msg}`).join("; ")}`);
      expect(bad).toEqual([]);
    });

    it("every starter fails at least one check (or errors)", () => {
      const tooEasy = results.filter((r) => r.which === "starter" && r.ok && r.checks.every((c) => c.pass)).map((r) => r.lesson);
      expect(tooEasy).toEqual([]);
    });
  });
});
