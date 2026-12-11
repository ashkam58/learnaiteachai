/**
 * Runs every lesson's Python example and checks the printed output matches the lesson.
 * Needs a Python with numpy, pandas, scikit-learn and matplotlib. Set LESSON_PYTHON to its path
 * (default: .cache/pyenv). Skipped automatically when no such Python exists.
 */
import { describe, expect, it } from "vitest";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ALL_LESSONS } from "@/content/curriculum";
import { TYPING_SNIPPETS } from "@/content/typing";

const root = path.resolve(__dirname, "..");
const py =
  process.env.LESSON_PYTHON ??
  [path.join(root, ".cache/pyenv/Scripts/python.exe"), path.join(root, ".cache/pyenv/bin/python")].find((p) => existsSync(p));
const work = path.join(root, ".cache/snippets");
const run = promisify(execFile);

const norm = (s: string) =>
  s
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .trim();

describe.skipIf(!py)("lesson code examples run and print what the lesson says", () => {
  mkdirSync(work, { recursive: true });
  for (const { module, lesson } of ALL_LESSONS) {
    if (!lesson.code) continue;
    it(`${module.slug}/${lesson.slug}`, async () => {
      const file = path.join(work, `${lesson.slug}.py`);
      writeFileSync(file, lesson.code!.src, "utf8");
      const { stdout: out } = await run(py!, ["-I", file], { cwd: work, encoding: "utf8", timeout: 120_000, env: { ...process.env, PYTHONWARNINGS: "ignore" } });
      if (lesson.code!.output !== undefined) {
        expect(norm(out)).toBe(norm(lesson.code!.output));
      } else {
        console.log(`--- ${lesson.slug} (no expected output recorded) ---\n${out}`);
      }
    }, 130_000);
  }
  for (const snip of TYPING_SNIPPETS) {
    it(`typing/${snip.id}`, async () => {
      const file = path.join(work, `typing-${snip.id}.py`);
      writeFileSync(file, snip.code, "utf8");
      const { stdout: out } = await run(py!, ["-I", file], { cwd: work, encoding: "utf8", timeout: 60_000 });
      expect(norm(out)).toBe(norm(snip.output));
    }, 70_000);
  }
});
