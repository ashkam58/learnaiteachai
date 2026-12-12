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
    expect(await all("SELECT * FROM schema_version")).toHaveLength(2);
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
