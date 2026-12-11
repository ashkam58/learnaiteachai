import { describe, expect, it } from "vitest";
import { ALL_LESSONS, BOOKS, MODULES, TRACKS, itemInfo, lessonQuestionById, lessonQuestions } from "@/content/curriculum";

describe("curriculum content", () => {
  it("has unique module and lesson slugs", () => {
    expect(new Set(MODULES.map((m) => m.slug)).size).toBe(MODULES.length);
    const slugs = ALL_LESSONS.map((x) => x.lesson.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9-]+$/);
  });

  it("every lesson is complete and cites a real book", () => {
    for (const { lesson } of ALL_LESSONS) {
      expect(lesson.summary.length, lesson.slug).toBeGreaterThan(40);
      expect(lesson.ideas.length, lesson.slug).toBeGreaterThanOrEqual(3);
      expect(lesson.mistakes.length, lesson.slug).toBeGreaterThanOrEqual(2);
      expect(lesson.quiz.length, lesson.slug).toBeGreaterThanOrEqual(4);
      expect(lesson.refs.length, lesson.slug).toBeGreaterThan(0);
      for (const r of lesson.refs) expect(BOOKS[r.book], `${lesson.slug} → ${r.book}`).toBeTruthy();
    }
  });

  it("every quiz item is answerable", () => {
    for (const { lesson } of ALL_LESSONS) {
      lesson.quiz.forEach((q, i) => {
        const where = `${lesson.slug} q${i + 1}`;
        const kinds = [q.options ? 1 : 0, q.answer !== undefined ? 1 : 0, q.order ? 1 : 0].reduce((a, b) => a + b, 0);
        expect(kinds, `${where} must be exactly one of choice / number / order`).toBe(1);
        if (q.options) {
          expect(q.options.length, where).toBeGreaterThanOrEqual(2);
          expect(new Set(q.options).size, `${where} duplicate options`).toBe(q.options.length);
        }
        if (q.answer !== undefined) expect(Number.isFinite(q.answer), where).toBe(true);
        if (q.order) expect(new Set(q.order).size, where).toBe(q.order.length);
        expect(q.why.length, where).toBeGreaterThan(5);
      });
    }
  });

  it("converts quizzes into practice questions whose correct option is the authored one", () => {
    for (const { lesson } of ALL_LESSONS) {
      const qs = lessonQuestions(lesson);
      expect(qs).toHaveLength(lesson.quiz.length);
      qs.forEach((q, i) => {
        const step = q.steps[0];
        if (step.kind === "choice") expect(step.options[step.answer]).toBe(lesson.quiz[i].options![0]);
        expect(lessonQuestionById(q.id)?.prompt).toBe(q.prompt);
      });
    }
  });

  it("tracks only point at real labs and lessons", () => {
    for (const t of TRACKS) {
      expect(t.items.length, t.id).toBeGreaterThan(0);
      for (const item of t.items) expect(itemInfo(item), `${t.id}: ${item}`).toBeTruthy();
    }
  });
});

describe("lesson playgrounds", () => {
  it("every lesson has an interactive playground registered", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../src/widgets/LessonWidget.tsx", import.meta.url), "utf8");
    const keys = [...src.matchAll(/^\s+"?([a-z0-9-]+)"?: w\(/gm)].map((m) => m[1]);
    for (const { lesson } of ALL_LESSONS) expect(keys, lesson.slug).toContain(lesson.slug);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
