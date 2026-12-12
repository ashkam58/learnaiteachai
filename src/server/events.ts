/**
 * Anonymous learning analytics: validation and storage.
 *
 * What a browser may send (src/lib/track.ts): a random device id plus up to 30 small events
 * such as "part started", "card answered right on the first try", "quiz finished with 80%".
 * Nothing typed by the learner is accepted (no answers, no names), the server clock is used,
 * and IP addresses are never stored (only held in memory for rate limiting).
 */
export const EVENT_KINDS = ["part_start", "card", "part_done", "answer", "quiz_done", "exercise"] as const;
export type EventKind = (typeof EVENT_KINDS)[number];

export interface EventRow {
  kind: EventKind;
  item: string;
  part: string | null;
  card: string | null;
  ok: number | null;
  tries: number | null;
  score: number | null;
  mode: string | null;
}

export const MAX_EVENTS = 30;
const DEVICE_RE = /^[a-z0-9-]{16,64}$/;
const ITEM_RE = /^(lab|lesson):[a-z0-9-]{2,60}$/;
const PART_RE = /^[a-z0-9-]{1,40}$/;
const CARD_RE = /^[a-z0-9#.:_-]{1,100}$/;
const MODE_RE = /^[a-z]{1,12}$/;

const str = (v: unknown, re: RegExp) => (typeof v === "string" && re.test(v) ? v : null);

/** Check a request body. Returns the device id and clean rows, or an error message. */
export function parseEvents(body: unknown, knownItem: (item: string) => boolean): { device: string; rows: EventRow[] } | { error: string } {
  if (!body || typeof body !== "object") return { error: "Bad body" };
  const b = body as { d?: unknown; e?: unknown };
  const device = str(b.d, DEVICE_RE);
  if (!device) return { error: "Bad device" };
  if (!Array.isArray(b.e) || b.e.length === 0 || b.e.length > MAX_EVENTS) return { error: "Bad events" };
  const rows: EventRow[] = [];
  for (const raw of b.e) {
    if (!raw || typeof raw !== "object") continue;
    const e = raw as Record<string, unknown>;
    const kind = EVENT_KINDS.find((k) => k === e.k);
    const item = str(e.i, ITEM_RE);
    if (!kind || !item || !knownItem(item)) continue;
    const ok = e.ok === 1 || e.ok === true ? 1 : e.ok === 0 || e.ok === false ? 0 : null;
    const tries = typeof e.t === "number" && Number.isFinite(e.t) ? Math.max(1, Math.min(9, Math.round(e.t))) : null;
    const score = typeof e.s === "number" && Number.isFinite(e.s) ? Math.max(0, Math.min(1, e.s)) : null;
    rows.push({ kind, item, part: str(e.p, PART_RE), card: str(e.c, CARD_RE), ok, tries, score, mode: str(e.r, MODE_RE) });
  }
  if (!rows.length) return { error: "No valid events" };
  return { device, rows };
}

/** Simple in-memory limits, per IP and per device, over a rolling 10-minute window. */
const WINDOW = 10 * 60 * 1000;
const hits = new Map<string, { n: number; since: number }>();
export function allow(key: string, n: number, max: number, now = Date.now()): boolean {
  if (hits.size > 20_000) for (const [k, v] of hits) if (now - v.since > WINDOW) hits.delete(k);
  const cur = hits.get(key);
  if (!cur || now - cur.since > WINDOW) {
    hits.set(key, { n, since: now });
    return n <= max;
  }
  cur.n += n;
  return cur.n <= max;
}

/** Events older than this are deleted now and then. */
export const KEEP_DAYS = 400;
