"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { TRACKS } from "@/content/curriculum";
import { WEEKDAYS, validTimezone } from "@/lib/timezones";
import {
  USERNAME_RE,
  cleanUsername,
  clearLoginFailures,
  createSession,
  destroySession,
  destroyUserSessions,
  generatePassword,
  getUser,
  hashPassword,
  keysMatch,
  loginBlocked,
  noteLoginFailure,
  requireUser,
  safeNext,
  verifyPassword,
} from "./auth";
import { batch, exec, one } from "./db";
import { countAdmins } from "./queries";

export interface FormState {
  error?: string;
  ok?: string;
  created?: { name: string; username: string; password: string };
}

const str = (fd: FormData, k: string, max = 200) => String(fd.get(k) ?? "").trim().slice(0, max);
const optional = (v: string) => (v ? v : null);
const AGE_GROUPS = ["8-12", "13-17", "18+"];

async function usernameTaken(username: string) {
  return !!(await one("SELECT 1 AS x FROM users WHERE username = ?", [username]));
}

// ---------- sign in / out ----------

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const username = cleanUsername(str(fd, "username", 40));
  const password = String(fd.get("password") ?? "");
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const key = `${ip}|${username}`;
  if (loginBlocked(key)) return { error: "Too many tries. Please wait 10 minutes and try again." };
  const user = await one<{ id: string; role: string; password_hash: string; active: number }>(
    "SELECT id, role, password_hash, active FROM users WHERE username = ?",
    [username],
  );
  if (!user || !user.active || !(await verifyPassword(password, user.password_hash))) {
    noteLoginFailure(key);
    return { error: "That username and password don't match. Ask your teacher if you've forgotten them." };
  }
  clearLoginFailures(key);
  await createSession(user.id);
  redirect(safeNext(str(fd, "next", 200), user.role === "student" ? "/my" : "/teach"));
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

export async function setupAction(_: FormState, fd: FormData): Promise<FormState> {
  const setupKey = process.env.ADMIN_SETUP_KEY;
  if (!setupKey) return { error: "Setup is disabled: set ADMIN_SETUP_KEY on the server first." };
  if ((await countAdmins()) > 0) return { error: "An admin already exists. Please sign in." };
  if (!keysMatch(str(fd, "key", 200), setupKey)) return { error: "The setup key is not correct." };
  const name = str(fd, "name", 80);
  const username = cleanUsername(str(fd, "username", 40));
  const password = String(fd.get("password") ?? "");
  if (!name) return { error: "Please enter your name." };
  if (!USERNAME_RE.test(username)) return { error: "Username: 3–32 lowercase letters, numbers, dots, dashes or underscores." };
  if (password.length < 10) return { error: "Choose a password of at least 10 characters." };
  const id = randomUUID();
  await exec("INSERT INTO users (id, role, name, username, password_hash, created_at) VALUES (?, 'admin', ?, ?, ?, ?)", [id, name, username, await hashPassword(password), Date.now()]);
  await createSession(id);
  redirect("/teach");
}

export async function changePasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) return { error: "Please sign in again." };
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  const row = await one<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = ?", [user.id]);
  if (!row || !(await verifyPassword(current, row.password_hash))) return { error: "Your current password is not correct." };
  if (next.length < (user.role === "student" ? 8 : 10)) return { error: `New password must be at least ${user.role === "student" ? 8 : 10} characters.` };
  await exec("UPDATE users SET password_hash = ? WHERE id = ?", [await hashPassword(next), user.id]);
  return { ok: "Password changed." };
}

// ---------- students (teachers and admins) ----------

export async function createStudentAction(_: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireUser(["admin", "teacher"], "/teach");
  const name = str(fd, "name", 80);
  const username = cleanUsername(str(fd, "username", 40));
  const track = str(fd, "track", 40);
  const ageGroup = str(fd, "age_group", 10);
  const timezone = str(fd, "timezone", 60) || "UTC";
  const batchId = str(fd, "batch", 60);
  const password = str(fd, "password", 100) || generatePassword();
  if (!name) return { error: "Please enter the student's name." };
  if (!USERNAME_RE.test(username)) return { error: "Username: 3–32 lowercase letters, numbers, dots, dashes or underscores (no spaces)." };
  if (await usernameTaken(username)) return { error: `The username “${username}” is taken. Try adding a number.` };
  if (!TRACKS.some((t) => t.id === track)) return { error: "Choose a curriculum track." };
  if (ageGroup && !AGE_GROUPS.includes(ageGroup)) return { error: "Choose an age group." };
  if (!validTimezone(timezone)) return { error: "Choose a valid time zone." };
  if (password.length < 8) return { error: "Passwords need at least 8 characters (leave it blank to generate one)." };
  const id = randomUUID();
  const now = Date.now();
  const statements = [
    {
      sql: `INSERT INTO users (id, role, name, username, password_hash, track, age_group, country, timezone, guardian_name, guardian_contact, notes, created_by, created_at)
            VALUES (?, 'student', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id, name, username, await hashPassword(password), track, optional(ageGroup), optional(str(fd, "country", 60)), timezone,
        optional(str(fd, "guardian_name", 80)), optional(str(fd, "guardian_contact", 120)), optional(str(fd, "notes", 1000)), staff.id, now,
      ],
    },
  ];
  if (batchId) statements.push({ sql: "INSERT OR IGNORE INTO batch_members (batch_id, student_id, added_at) SELECT id, ?, ? FROM batches WHERE id = ?", args: [id, now, batchId] });
  await batch(statements);
  revalidatePath("/teach");
  return { ok: "Student added.", created: { name, username, password } };
}

export async function updateStudentAction(fd: FormData) {
  await requireUser(["admin", "teacher"], "/teach");
  const id = str(fd, "id", 60);
  const track = str(fd, "track", 40);
  const timezone = str(fd, "timezone", 60) || "UTC";
  const ageGroup = str(fd, "age_group", 10);
  if (!TRACKS.some((t) => t.id === track) || !validTimezone(timezone) || (ageGroup && !AGE_GROUPS.includes(ageGroup))) return;
  const active = fd.get("active") === "on" ? 1 : 0;
  await exec(
    `UPDATE users SET name = ?, track = ?, age_group = ?, country = ?, timezone = ?, guardian_name = ?, guardian_contact = ?, notes = ?, active = ?
      WHERE id = ? AND role = 'student'`,
    [
      str(fd, "name", 80) || "Student", track, optional(ageGroup), optional(str(fd, "country", 60)), timezone,
      optional(str(fd, "guardian_name", 80)), optional(str(fd, "guardian_contact", 120)), optional(str(fd, "notes", 1000)), active, id,
    ],
  );
  if (!active) await destroyUserSessions(id);
  revalidatePath(`/teach/students/${id}`);
  revalidatePath("/teach");
}

export async function resetStudentPasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser(["admin", "teacher"], "/teach");
  const id = str(fd, "id", 60);
  const student = await one<{ name: string; username: string }>("SELECT name, username FROM users WHERE id = ? AND role = 'student'", [id]);
  if (!student) return { error: "Student not found." };
  const password = generatePassword();
  await exec("UPDATE users SET password_hash = ? WHERE id = ?", [await hashPassword(password), id]);
  await destroyUserSessions(id);
  return { ok: "New password created. Share it with the student or parent now: it won't be shown again.", created: { ...student, password } };
}

// ---------- batches (live-class groups) ----------

export async function createBatchAction(_: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireUser(["admin", "teacher"], "/teach/batches");
  const name = str(fd, "name", 80);
  const track = str(fd, "track", 40);
  const days = fd.getAll("days").map(String).filter((d) => (WEEKDAYS as readonly string[]).includes(d));
  const startTime = str(fd, "start_time", 5);
  const timezone = str(fd, "timezone", 60) || "UTC";
  const duration = Math.min(240, Math.max(15, Number(fd.get("duration_min") ?? 60) || 60));
  const meeting = str(fd, "meeting_url", 300);
  if (!name) return { error: "Name the batch, e.g. “Saturday Explorers (US Pacific)”." };
  if (!TRACKS.some((t) => t.id === track)) return { error: "Choose a curriculum track." };
  if (!days.length) return { error: "Pick at least one class day." };
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)) return { error: "Start time must look like 18:30." };
  if (!validTimezone(timezone)) return { error: "Choose a valid time zone." };
  if (meeting && !/^https:\/\/\S+$/.test(meeting)) return { error: "The meeting link must start with https://" };
  await exec(
    `INSERT INTO batches (id, name, track, teacher_id, days, start_time, duration_min, timezone, meeting_url, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [randomUUID(), name, track, staff.id, days.join(","), startTime, duration, timezone, optional(meeting), Date.now()],
  );
  revalidatePath("/teach/batches");
  return { ok: `Batch “${name}” created. Add students below.` };
}

export async function setBatchMembersAction(fd: FormData) {
  await requireUser(["admin", "teacher"], "/teach/batches");
  const batchId = str(fd, "batch_id", 60);
  const ids = fd.getAll("students").map(String).slice(0, 500);
  const now = Date.now();
  await batch([
    { sql: "DELETE FROM batch_members WHERE batch_id = ?", args: [batchId] },
    ...ids.map((sid) => ({
      sql: "INSERT OR IGNORE INTO batch_members (batch_id, student_id, added_at) SELECT ?, id, ? FROM users WHERE id = ? AND role = 'student'",
      args: [batchId, now, sid],
    })),
  ]);
  revalidatePath("/teach/batches");
  revalidatePath("/teach");
}

export async function toggleBatchAction(fd: FormData) {
  await requireUser(["admin", "teacher"], "/teach/batches");
  await exec("UPDATE batches SET active = 1 - active WHERE id = ?", [str(fd, "batch_id", 60)]);
  revalidatePath("/teach/batches");
}

// ---------- team (admins only) ----------

export async function createTeacherAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser(["admin"], "/teach/team");
  const name = str(fd, "name", 80);
  const username = cleanUsername(str(fd, "username", 40));
  const role = str(fd, "role", 10) === "admin" ? "admin" : "teacher";
  if (!name) return { error: "Please enter a name." };
  if (!USERNAME_RE.test(username)) return { error: "Username: 3–32 lowercase letters, numbers, dots, dashes or underscores." };
  if (await usernameTaken(username)) return { error: `The username “${username}” is taken.` };
  const password = generatePassword();
  await exec("INSERT INTO users (id, role, name, username, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)", [
    randomUUID(), role, name, username, await hashPassword(password), Date.now(),
  ]);
  revalidatePath("/teach/team");
  return { ok: `${role === "admin" ? "Admin" : "Teacher"} added. Ask them to change this password after signing in.`, created: { name, username, password } };
}
