import { describe, expect, it } from "vitest";
import { ALL_LESSONS, BOOKS, MODULES, TRACKS, itemInfo, lessonBySlug, lessonPath, lessonQuestionById, lessonQuestions } from "@/content/curriculum";
import { LABS } from "@/labs/registry";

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
  it("every lesson has an interactive playground registered, or is a step lesson", async () => {
    const { readFileSync } = await import("node:fs");
    const { stepLessonFor } = await import("@/content/steps");
    const src = readFileSync(new URL("../src/widgets/LessonWidget.tsx", import.meta.url), "utf8");
    const keys = [...src.matchAll(/^\s+"?([a-z0-9-]+)"?: w\(/gm)].map((m) => m[1]);
    for (const { lesson } of ALL_LESSONS) if (!stepLessonFor(lesson.slug)) expect(keys, lesson.slug).toContain(lesson.slug);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("glossary, related lessons and typing practice", () => {
  it("every glossary term links to a real lesson or lab, with no duplicates", async () => {
    const { allTerms } = await import("@/content/glossary");
    const terms = allTerms();
    expect(terms.length).toBeGreaterThan(60);
    const paths = new Set([...ALL_LESSONS.map(({ module, lesson }) => lessonPath(module.slug, lesson.slug)), ...LABS.map((l) => `/learn/${l.slug}`)]);
    for (const t of terms) expect(paths.has(t.href), `${t.term} → ${t.href}`).toBe(true);
    expect(new Set(terms.map((t) => t.term.toLowerCase())).size).toBe(terms.length);
  });

  it("every lesson has at least one related lesson", async () => {
    const { relatedLessons } = await import("@/content/curriculum");
    for (const { lesson } of ALL_LESSONS) expect(relatedLessons(lesson.slug).length, lesson.slug).toBeGreaterThan(0);
  });

  it("typing snippets have unique ids that don't clash with lesson slugs", async () => {
    const { TYPING_SNIPPETS } = await import("@/content/typing");
    const ids = TYPING_SNIPPETS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(lessonBySlug(id)).toBeUndefined();
  });
});

describe("tracks", () => {
  it("the AI engineer track includes every lesson, extras too", () => {
    const eng = TRACKS.find((t) => t.id === "ai-engineer")!;
    for (const { lesson } of ALL_LESSONS) expect(eng.items, lesson.slug).toContain(`lesson:${lesson.slug}`);
  });
});

describe("Teach Bit plans", () => {
  it("every lesson gets 4 statements with 2 planted mistakes that have a real fix", async () => {
    const { teachPlan } = await import("@/content/teachback");
    for (const { lesson } of ALL_LESSONS) {
      for (const round of [0, 1, 2]) {
        const plan = teachPlan(lesson, round);
        const where = `${lesson.slug} round ${round}`;
        expect(plan.lines.length, where).toBe(4);
        const wrong = plan.lines.filter((l) => !l.correct);
        expect(wrong.length, where).toBe(2);
        for (const l of wrong) {
          expect(l.fixes?.length, where).toBe(2);
          expect(l.fixes![0], where).not.toBe(l.says);
          expect(l.fixes![1], where).not.toBe(l.fixes![0]);
          expect(l.why.length, where).toBeGreaterThan(5);
        }
        expect(plan.keywords.length, where).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("rounds give different statements", async () => {
    const { teachPlan } = await import("@/content/teachback");
    let differ = 0;
    for (const { lesson } of ALL_LESSONS) {
      const a = teachPlan(lesson, 0).lines.map((l) => l.says).join("|");
      const b = teachPlan(lesson, 1).lines.map((l) => l.says).join("|");
      if (a !== b) differ++;
    }
    expect(differ).toBeGreaterThan(ALL_LESSONS.length * 0.8);
  });
});

describe("Teach Bit why-question", () => {
  it("most lessons get a valid “But why?” question with three distinct reasons", async () => {
    const { teachPlan } = await import("@/content/teachback");
    let withWhy = 0;
    for (const { lesson } of ALL_LESSONS) {
      const w = teachPlan(lesson, 0).why;
      if (!w) continue;
      withWhy++;
      expect(new Set(w.options).size, lesson.slug).toBe(3);
      expect(w.says.length, lesson.slug).toBeGreaterThan(0);
    }
    expect(withWhy).toBeGreaterThan(ALL_LESSONS.length * 0.9);
  });
});

describe("book-by-book map", () => {
  it("only links lessons that exist, and covers every core book", async () => {
    const { BOOK_MAP, NEXT_LESSONS } = await import("@/content/bookmap");
    const { lessonBySlug, MODULES } = await import("@/content/curriculum");
    for (const b of BOOK_MAP) {
      for (const c of b.chapters) {
        for (const slug of c.lessons) expect(lessonBySlug(slug), `${b.book}: ${c.ch} -> ${slug}`).toBeDefined();
        if (c.status === "covered") expect(c.lessons.length, `${b.book}: ${c.ch}`).toBeGreaterThan(0);
      }
    }
    expect(BOOK_MAP.map((b) => b.book).sort()).toEqual(["brownlee-data-prep", "downey-thinkpython", "goodrich-dsa", "klein-data-analysis", "klein-python-ml", "miller-pythonds", "muller-intro-ml", "zheng-feature-eng"]);
    for (const n of NEXT_LESSONS) expect(MODULES.find((m) => m.n === n.module), n.title).toBeDefined();
  });
});
