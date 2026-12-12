import { beforeAll, describe, expect, it } from "vitest";
import { rmSync } from "node:fs";
import path from "node:path";
import { nextClass, zonedTimeToUtc } from "@/lib/timezones";

const dbFile = path.resolve(__dirname, "../.cache/test-server.db");

describe("passwords", () => {
  it("hashes and verifies with scrypt", async () => {
    const { hashPassword, verifyPassword } = await import("@/server/auth");
    const h = await hashPassword("correct horse battery");
    expect(h.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("correct horse battery", h)).toBe(true);
    expect(await verifyPassword("wrong", h)).toBe(false);
    expect(await verifyPassword("x", "garbage")).toBe(false);
  });
  it("generates readable, varied student passwords", async () => {
    const { generatePassword } = await import("@/server/auth");
    const set = new Set(Array.from({ length: 200 }, generatePassword));
    expect(set.size).toBeGreaterThan(195);
    for (const p of set) expect(p).toMatch(/^[a-z]+-[a-z]+-[a-z]+-\d{3}$/);
  });
});

describe("database", () => {
  beforeAll(() => {
    rmSync(dbFile, { force: true });
    process.env.DATABASE_URL = `file:${dbFile}`;
  });
  it("migrates, stores users and upserts progress keeping the best score", async () => {
    const { exec, one, all } = await import("@/server/db");
    await exec("INSERT INTO users (id, role, name, username, password_hash, created_at) VALUES ('s1', 'student', 'Asha', 'asha', 'x', 1)");
    const upsert = (score: number, completed: number) =>
      exec(
        `INSERT INTO progress (student_id, item_id, best_score, completed, attempts, updated_at) VALUES ('s1', 'lesson:recursion', ?, ?, 1, 2)
         ON CONFLICT(student_id, item_id) DO UPDATE SET best_score = MAX(best_score, excluded.best_score), completed = MAX(completed, excluded.completed), attempts = attempts + 1`,
        [score, completed],
      );
    await upsert(0.5, 0);
    await upsert(0.8, 1);
    await upsert(0.6, 0);
    const row = await one<{ best_score: number; completed: number; attempts: number }>("SELECT best_score, completed, attempts FROM progress WHERE student_id = 's1'");
    expect(row).toEqual({ best_score: 0.8, completed: 1, attempts: 3 });
    expect(await all("SELECT * FROM schema_version")).toHaveLength(3);
  });
  it("stores /ask submissions and lists them for the inbox, newest first", async () => {
    const { exec } = await import("@/server/db");
    const { listSubmissions, countNewSubmissions } = await import("@/server/queries");
    const add = (id: string, kind: string, status: string, at: number) =>
      exec("INSERT INTO submissions (id, kind, name, message, student_id, status, created_at) VALUES (?, ?, 'Asha', 'How does recursion stop?', 's1', ?, ?)", [id, kind, status, at]);
    await add("q1", "question", "new", 10);
    await add("q2", "project", "new", 20);
    await add("q3", "question", "done", 30);
    expect(await countNewSubmissions()).toBe(2);
    expect((await listSubmissions("new")).map((r) => r.id)).toEqual(["q2", "q1"]);
    expect((await listSubmissions("all", "question")).map((r) => r.id)).toEqual(["q3", "q1"]);
    expect((await listSubmissions("new"))[0].student_username).toBe("asha");
    await expect(add("bad", "spam", "new", 40)).rejects.toThrow();
  });
});

describe("learning analytics", () => {
  it("accepts only clean events about real lessons, and never free text", async () => {
    const { parseEvents, MAX_EVENTS } = await import("@/server/events");
    const known = (i: string) => i === "lesson:control-flow" || i === "lab:word-map";
    const device = "0123456789abcdef-abcd";
    expect("error" in parseEvents({ d: "short", e: [{ k: "card", i: "lesson:control-flow" }] }, known)).toBe(true);
    expect("error" in parseEvents({ d: device, e: [] }, known)).toBe(true);
    expect("error" in parseEvents({ d: device, e: Array.from({ length: MAX_EVENTS + 1 }, () => ({ k: "quiz_done", i: "lesson:control-flow", s: 1 })) }, known)).toBe(true);
    const r = parseEvents(
      {
        d: device,
        e: [
          { k: "card", i: "lesson:control-flow", p: "for-loops", c: "range3", ok: 1, t: 1, r: "learn", given: "my secret typed answer" },
          { k: "card", i: "lesson:not-a-lesson", p: "x" },
          { k: "drop_table", i: "lesson:control-flow" },
          { k: "answer", i: "lab:word-map", c: "<script>alert(1)</script>", ok: 0, t: 99, r: "core" },
          { k: "quiz_done", i: "lesson:control-flow", s: 7 },
        ],
      },
      known,
    );
    if ("error" in r) throw new Error(r.error);
    expect(r.rows).toHaveLength(3);
    expect(r.rows[0]).toEqual({ kind: "card", item: "lesson:control-flow", part: "for-loops", card: "range3", ok: 1, tries: 1, score: null, mode: "learn" });
    expect(r.rows[1].card).toBeNull(); // unsafe id dropped
    expect(r.rows[1].tries).toBe(9); // clamped
    expect(r.rows[2].score).toBe(1); // clamped to 0..1
    expect(JSON.stringify(r.rows)).not.toContain("secret");
  });

  it("rate-limits per key over a window", async () => {
    const { allow } = await import("@/server/events");
    expect(allow("test:a", 5, 10, 1000)).toBe(true);
    expect(allow("test:a", 5, 10, 2000)).toBe(true);
    expect(allow("test:a", 1, 10, 3000)).toBe(false);
    expect(allow("test:a", 1, 10, 1000 + 11 * 60 * 1000)).toBe(true); // window passed
  });

  it("works out completion, hardest cards, quit points and week-later retention", async () => {
    const { exec } = await import("@/server/db");
    const { contentHealth } = await import("@/server/health");
    const now = Date.now();
    const day = 86_400_000;
    const ev = (at: number, device: string, kind: string, item: string, part: string | null, card: string | null, ok: number | null, score: number | null, mode: string | null) =>
      exec("INSERT INTO events (at, device, student_id, kind, item, part, card, ok, tries, score, mode) VALUES (?, ?, NULL, ?, ?, ?, ?, ?, 1, ?, ?)", [at, device, kind, item, part, card, ok, score, mode]);
    const L = "lesson:control-flow";
    // three devices start the "decisions" part; A and B pass the check, C gives up after the "colon" card
    for (const d of ["devA", "devB", "devC"]) await ev(now - 1000, d, "part_start", L, "decisions", null, null, null, null);
    for (const d of ["devA", "devB", "devC"]) await ev(now - 900, d, "card", L, "decisions", "boundary", 1, null, "learn");
    for (const d of ["devA", "devB", "devC"]) await ev(now - 800, d, "card", L, "decisions", "colon", 0, null, "learn");
    await ev(now - 500, "devA", "part_done", L, "decisions", null, null, 1, "check");
    await ev(now - 500, "devB", "part_done", L, "decisions", null, null, 2 / 3, "check");
    await ev(now - 400, "devD", "part_done", L, "decisions", null, null, 1, "testout");
    // practice: devA met "py-range-len" 8 days ago and got it right again today; devB got it wrong today (first time)
    await ev(now - 8 * day, "devA", "answer", L, null, "py-range-len", 0, null, "drill");
    await ev(now - 100, "devA", "answer", L, null, "py-range-len", 1, null, "review");
    await ev(now - 100, "devB", "answer", L, null, "py-range-len", 0, null, "drill");
    await ev(now - 90, "devB", "answer", L, null, "py-range-len", 1, null, "drill");

    const h = await contentHealth(30);
    const part = h.parts.find((p) => p.item === L && p.part === "decisions")!;
    expect(part).toMatchObject({ started: 3, finished: 2, testOuts: 1 });
    expect(h.cards.find((c) => c.card === "colon")!.firstTry).toBe(0);
    expect(h.cards.find((c) => c.card === "boundary")!.firstTry).toBe(1);
    expect(h.quits).toEqual([{ item: L, part: "decisions", card: "colon", n: 1 }]);
    expect(h.retention).toEqual({ n: 1, acc: 1 }); // only devA's answer is a week after first meeting it
    expect(h.answers.find((a) => a.card === "py-range-len")).toMatchObject({ n: 4, acc: 0.5 }); // all 4 answers fall inside 30 days
  });
});

describe("class times across time zones", () => {
  it("converts wall-clock time in a zone to UTC", () => {
    // 18:00 in New York on 15 Jan 2027 (EST, UTC−5) is 23:00 UTC
    expect(new Date(zonedTimeToUtc(2027, 1, 15, 18, 0, "America/New_York")).toISOString()).toBe("2027-01-15T23:00:00.000Z");
    // 18:30 in Kolkata (UTC+5:30) is 13:00 UTC
    expect(new Date(zonedTimeToUtc(2027, 1, 15, 18, 30, "Asia/Kolkata")).toISOString()).toBe("2027-01-15T13:00:00.000Z");
  });
  it("finds the next weekly class", () => {
    const now = Date.UTC(2027, 0, 13, 12, 0); // Wednesday 13 Jan 2027, 12:00 UTC
    const ts = nextClass("Sat", "09:30", "Europe/London", 60, now);
    expect(new Date(ts!).toISOString()).toBe("2027-01-16T09:30:00.000Z");
    expect(nextClass("", "09:30", "UTC", 60, now)).toBeNull();
  });
});
