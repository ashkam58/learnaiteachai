import "server-only";
import { all, one } from "./db";

export interface StudentRow {
  id: string;
  name: string;
  username: string;
  track: string | null;
  age_group: string | null;
  country: string | null;
  timezone: string | null;
  guardian_name: string | null;
  guardian_contact: string | null;
  notes: string | null;
  active: number;
  created_at: number;
  last_seen_at: number | null;
  completed: number;
  avg_score: number | null;
  answered: number;
  correct: number;
  batches: string | null;
}

const STUDENT_COLUMNS = `
  u.id, u.name, u.username, u.track, u.age_group, u.country, u.timezone, u.guardian_name, u.guardian_contact,
  u.notes, u.active, u.created_at, u.last_seen_at,
  (SELECT COUNT(*) FROM progress p WHERE p.student_id = u.id AND p.completed = 1) AS completed,
  (SELECT AVG(best_score) FROM progress p WHERE p.student_id = u.id AND p.item_id LIKE 'lesson:%') AS avg_score,
  (SELECT COUNT(*) FROM attempts a WHERE a.student_id = u.id) AS answered,
  (SELECT COALESCE(SUM(correct), 0) FROM attempts a WHERE a.student_id = u.id) AS correct,
  (SELECT GROUP_CONCAT(b.name, ', ') FROM batch_members m JOIN batches b ON b.id = m.batch_id WHERE m.student_id = u.id) AS batches`;

export const countAdmins = async () => Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM users WHERE role = 'admin'"))?.n ?? 0);

export const listStudents = () => all<StudentRow>(`SELECT ${STUDENT_COLUMNS} FROM users u WHERE u.role = 'student' ORDER BY u.active DESC, u.name`);

export const getStudent = (id: string) => one<StudentRow>(`SELECT ${STUDENT_COLUMNS} FROM users u WHERE u.role = 'student' AND u.id = ?`, [id]);

export interface ProgressRow {
  item_id: string;
  best_score: number;
  completed: number;
  attempts: number;
  updated_at: number;
}
export const studentProgress = (id: string) => all<ProgressRow>("SELECT item_id, best_score, completed, attempts, updated_at FROM progress WHERE student_id = ?", [id]);

export interface AttemptRow {
  id: number;
  item_id: string;
  qid: string;
  concept: string | null;
  correct: number;
  tries: number;
  hint: number;
  given: string | null;
  expected: string | null;
  prompt: string | null;
  ms: number | null;
  created_at: number;
}
export const studentAttempts = (id: string, limit = 40) =>
  all<AttemptRow>("SELECT * FROM attempts WHERE student_id = ? ORDER BY created_at DESC LIMIT ?", [id, limit]);

export const conceptStats = (id: string) =>
  all<{ concept: string; n: number; right: number; hints: number }>(
    "SELECT concept, COUNT(*) AS n, SUM(correct) AS right, SUM(hint) AS hints FROM attempts WHERE student_id = ? AND concept IS NOT NULL GROUP BY concept ORDER BY (1.0 * SUM(correct) / COUNT(*)) ASC",
    [id],
  );

export interface BatchRow {
  id: string;
  name: string;
  track: string;
  teacher_id: string | null;
  teacher_name: string | null;
  days: string;
  start_time: string;
  duration_min: number;
  timezone: string;
  meeting_url: string | null;
  active: number;
  members: number;
}
export const listBatches = () =>
  all<BatchRow>(
    `SELECT b.*, t.name AS teacher_name, (SELECT COUNT(*) FROM batch_members m WHERE m.batch_id = b.id) AS members
       FROM batches b LEFT JOIN users t ON t.id = b.teacher_id ORDER BY b.active DESC, b.name`,
  );

export const batchesForStudent = (studentId: string) =>
  all<BatchRow>(
    `SELECT b.*, t.name AS teacher_name, 0 AS members FROM batch_members m
       JOIN batches b ON b.id = m.batch_id LEFT JOIN users t ON t.id = b.teacher_id
      WHERE m.student_id = ? AND b.active = 1 ORDER BY b.name`,
    [studentId],
  );

export const batchMemberIds = (batchId: string) =>
  all<{ student_id: string }>("SELECT student_id FROM batch_members WHERE batch_id = ?", [batchId]).then((r) => r.map((x) => x.student_id));

export const listStaff = () =>
  all<{ id: string; name: string; username: string; role: string; active: number; last_seen_at: number | null }>(
    "SELECT id, name, username, role, active, last_seen_at FROM users WHERE role IN ('admin', 'teacher') ORDER BY role, name",
  );

export async function overview() {
  const week = Date.now() - 7 * 86_400_000;
  const r = await one<{ students: number; active_week: number; answers_week: number; right_week: number }>(
    `SELECT
       (SELECT COUNT(*) FROM users WHERE role = 'student' AND active = 1) AS students,
       (SELECT COUNT(*) FROM users WHERE role = 'student' AND last_seen_at > ?) AS active_week,
       (SELECT COUNT(*) FROM attempts WHERE created_at > ?) AS answers_week,
       (SELECT COALESCE(SUM(correct), 0) FROM attempts WHERE created_at > ?) AS right_week`,
    [week, week, week],
  );
  return r ?? { students: 0, active_week: 0, answers_week: 0, right_week: 0 };
}

// ---------- inbox (/ask submissions) ----------

export interface SubmissionRow {
  id: string;
  kind: string;
  name: string;
  contact: string | null;
  sender_role: string | null;
  lesson: string | null;
  link: string | null;
  message: string;
  student_id: string | null;
  student_username: string | null;
  status: string;
  created_at: number;
}

export const listSubmissions = (status: "new" | "done" | "all", kind?: string) => {
  const where: string[] = [];
  const args: string[] = [];
  if (status !== "all") {
    where.push("s.status = ?");
    args.push(status);
  }
  if (kind) {
    where.push("s.kind = ?");
    args.push(kind);
  }
  return all<SubmissionRow>(
    `SELECT s.*, u.username AS student_username FROM submissions s LEFT JOIN users u ON u.id = s.student_id
     ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY s.created_at DESC LIMIT 300`,
    args,
  );
};

export const countNewSubmissions = async () => Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM submissions WHERE status = 'new'"))?.n ?? 0);
