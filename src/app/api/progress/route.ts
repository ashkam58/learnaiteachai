import { getUser } from "@/server/auth";
import { exec } from "@/server/db";
import { itemInfo } from "@/content/curriculum";

export const dynamic = "force-dynamic";

const ITEM_RE = /^(lab|lesson):[a-z0-9-]{2,60}$/;
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : null);

/** Signed-in students' quiz answers and lesson results, saved for their teacher. */
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return new Response("Forbidden", { status: 403 });

  const user = await getUser();
  if (!user || user.role !== "student") return new Response(null, { status: 204 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }
  const itemId = String(body.itemId ?? "");
  if (!ITEM_RE.test(itemId) || !itemInfo(itemId)) return new Response("Unknown item", { status: 400 });
  const now = Date.now();

  if (body.type === "attempt") {
    await exec(
      `INSERT INTO attempts (student_id, item_id, qid, concept, correct, tries, hint, given, expected, prompt, ms, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id,
        itemId,
        clip(body.qid, 120) ?? "?",
        clip(body.concept, 80),
        body.correct ? 1 : 0,
        Math.max(1, Math.min(9, Number(body.tries) || 1)),
        body.hint ? 1 : 0,
        clip(body.given, 300),
        clip(body.expected, 300),
        clip(body.prompt, 500),
        Math.max(0, Math.min(3_600_000, Number(body.ms) || 0)),
        now,
      ],
    );
  } else if (body.type === "item") {
    const score = Math.max(0, Math.min(1, Number(body.score) || 0));
    await exec(
      `INSERT INTO progress (student_id, item_id, best_score, completed, attempts, updated_at) VALUES (?, ?, ?, ?, 1, ?)
       ON CONFLICT(student_id, item_id) DO UPDATE SET
         best_score = MAX(best_score, excluded.best_score),
         completed = MAX(completed, excluded.completed),
         attempts = attempts + 1,
         updated_at = excluded.updated_at`,
      [user.id, itemId, score, body.completed ? 1 : 0, now],
    );
  } else {
    return new Response("Unknown type", { status: 400 });
  }
  return new Response(null, { status: 204 });
}
