import { getUser } from "@/server/auth";
import { exec } from "@/server/db";
import { KEEP_DAYS, allow, parseEvents } from "@/server/events";
import { itemInfo } from "@/content/curriculum";

export const dynamic = "force-dynamic";

/** Anonymous learning analytics from src/lib/track.ts. See src/server/events.ts for what is accepted. */
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return new Response("Forbidden", { status: 403 });
  const text = await req.text();
  if (text.length > 16_000) return new Response("Too large", { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }
  const parsed = parseEvents(body, (item) => !!itemInfo(item));
  if ("error" in parsed) return new Response(parsed.error, { status: 400 });

  // The IP is used only here, in memory, to stop floods. It is never stored. A whole school can share one IP.
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  if (!allow(`ip:${ip}`, parsed.rows.length, 6000) || !allow(`dev:${parsed.device}`, parsed.rows.length, 800)) {
    return new Response("Slow down", { status: 429 });
  }

  const user = await getUser().catch(() => null);
  const studentId = user?.role === "student" ? user.id : null;
  const now = Date.now();
  const placeholders = parsed.rows.map(() => "(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").join(", ");
  const args = parsed.rows.flatMap((r) => [now, parsed.device, studentId, r.kind, r.item, r.part, r.card, r.ok, r.tries, r.score, r.mode]);
  await exec(`INSERT INTO events (at, device, student_id, kind, item, part, card, ok, tries, score, mode) VALUES ${placeholders}`, args);
  if (Math.random() < 0.01) await exec("DELETE FROM events WHERE at < ?", [now - KEEP_DAYS * 86_400_000]).catch(() => {});
  return new Response(null, { status: 204 });
}
