import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes, randomInt, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { exec, one } from "./db";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, keylen: number) => Promise<Buffer>;

export type Role = "admin" | "teacher" | "student";
export interface SessionUser {
  id: string;
  role: Role;
  name: string;
  username: string;
  track: string | null;
  timezone: string | null;
}

const COOKIE = "lf_session";
const SESSION_DAYS = 30;

// ---------- passwords ----------

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, saltB64, keyB64] = stored.split("$");
  if (scheme !== "scrypt" || !saltB64 || !keyB64) return false;
  const expected = Buffer.from(keyB64, "base64");
  const actual = await scrypt(password, Buffer.from(saltB64, "base64"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

const WORDS = [
  "tiger", "mango", "rocket", "pixel", "river", "comet", "panda", "lemon", "maple", "orbit", "falcon", "cactus",
  "harbor", "violet", "copper", "breeze", "nebula", "walrus", "saffron", "glacier", "puzzle", "meadow", "ember", "koala",
  "lantern", "pepper", "quartz", "sparrow", "thunder", "velvet", "willow", "zephyr", "bamboo", "canyon", "dolphin", "galaxy",
  "island", "jungle", "kiwi", "lotus", "marble", "nectar", "otter", "parrot", "raven", "sunset", "tulip", "unicorn",
  "vortex", "wombat", "yonder", "zebra", "anchor", "biscuit", "cobalt", "dynamo", "echo", "fable", "gecko", "hazel",
  "igloo", "jigsaw", "kettle", "lagoon",
];

/** Easy to read aloud to a child, hard to guess: three words and three digits (about 2.6 × 10⁸ options). */
export function generatePassword(): string {
  const w = () => WORDS[randomInt(WORDS.length)];
  return `${w()}-${w()}-${w()}-${randomInt(100, 1000)}`;
}

// ---------- sessions ----------

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  const expires = now + SESSION_DAYS * 86_400_000;
  await exec("INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)", [hashToken(token), userId, now, expires]);
  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expires),
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await exec("DELETE FROM sessions WHERE token_hash = ?", [hashToken(token)]);
  store.delete(COOKIE);
}

export async function destroyUserSessions(userId: string) {
  await exec("DELETE FROM sessions WHERE user_id = ?", [userId]);
}

/** The signed-in user for this request, or null. Cached per request. */
export const getUser = cache(async (): Promise<SessionUser | null> => {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  const row = await one<SessionUser & { expires_at: number; last_seen_at: number | null }>(
    `SELECT u.id, u.role, u.name, u.username, u.track, u.timezone, s.expires_at, u.last_seen_at
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND u.active = 1`,
    [hashToken(token)],
  );
  if (!row || row.expires_at < Date.now()) return null;
  if (!row.last_seen_at || Date.now() - row.last_seen_at > 5 * 60_000) {
    await exec("UPDATE users SET last_seen_at = ? WHERE id = ?", [Date.now(), row.id]);
  }
  return { id: row.id, role: row.role, name: row.name, username: row.username, track: row.track, timezone: row.timezone };
});

export async function requireUser(roles: Role[], next = "/login"): Promise<SessionUser> {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (!roles.includes(user.role)) redirect(user.role === "student" ? "/my" : "/teach");
  return user;
}

export const isStaff = (u: SessionUser | null) => !!u && (u.role === "admin" || u.role === "teacher");

// ---------- brute-force protection (per server instance; use a shared store such as Redis at scale) ----------

const attempts = new Map<string, { n: number; until: number }>();

export function loginBlocked(key: string): boolean {
  const a = attempts.get(key);
  return !!a && a.n >= 8 && a.until > Date.now();
}

export function noteLoginFailure(key: string) {
  const a = attempts.get(key);
  const now = Date.now();
  if (!a || a.until < now) attempts.set(key, { n: 1, until: now + 10 * 60_000 });
  else a.n++;
}

export function clearLoginFailures(key: string) {
  attempts.delete(key);
}

// ---------- validation ----------

export const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{2,31}$/;

export function cleanUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function safeNext(next: string | null | undefined, fallback: string): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

export function keysMatch(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}
