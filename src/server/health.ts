import "server-only";
import { all, one } from "./db";

/**
 * "Content health": which lesson parts people finish, which cards trip them up, and whether practice
 * sticks a week later. Everything here is a count over anonymous events (see src/server/events.ts).
 */
export interface PartStat {
  item: string;
  part: string;
  started: number;
  finished: number;
  checkScore: number | null;
  testOuts: number;
}
export interface CardStat {
  item: string;
  part: string;
  card: string;
  n: number;
  firstTry: number;
  check: number;
}
export interface QuitStat {
  item: string;
  part: string;
  card: string;
  n: number;
}
export interface AnswerStat {
  item: string;
  card: string;
  n: number;
  acc: number;
}
export interface ItemScore {
  item: string;
  n: number;
  avg: number;
}

export async function contentHealth(days: number) {
  const since = Date.now() - days * 86_400_000;
  const [totals, starts, dones, cards, quits, answers, quizzes, exercises, retention, retentionByItem] = await Promise.all([
    one<{ devices: number; students: number; events: number }>(
      "SELECT COUNT(DISTINCT device) AS devices, COUNT(DISTINCT student_id) AS students, COUNT(*) AS events FROM events WHERE at >= ?",
      [since],
    ),
    all<{ item: string; part: string; n: number }>(
      "SELECT item, part, COUNT(DISTINCT device) AS n FROM events WHERE kind = 'part_start' AND at >= ? GROUP BY item, part",
      [since],
    ),
    all<{ item: string; part: string; finished: number; score: number; testouts: number }>(
      `SELECT item, part,
              COUNT(DISTINCT CASE WHEN score >= 0.66 AND mode = 'check' THEN device END) AS finished,
              AVG(CASE WHEN mode = 'check' THEN score END) AS score,
              COUNT(DISTINCT CASE WHEN score >= 0.66 AND mode = 'testout' THEN device END) AS testouts
         FROM events WHERE kind = 'part_done' AND at >= ? GROUP BY item, part`,
      [since],
    ),
    all<CardStat>(
      `SELECT item, part, card, COUNT(*) AS n, AVG(ok) AS firstTry, MAX(mode = 'check') AS "check"
         FROM events WHERE kind = 'card' AND at >= ? GROUP BY item, part, card`,
      [since],
    ),
    // For people who started a part and never passed it: the last card they answered (SQLite takes the
    // bare column "card" from the row with MAX(at)).
    all<QuitStat>(
      `SELECT item, part, card, COUNT(*) AS n FROM (
          SELECT device, item, part, card, MAX(at) AS last FROM events
           WHERE kind = 'card' AND at >= ? GROUP BY device, item, part
        ) l
        WHERE NOT EXISTS (
          SELECT 1 FROM events d WHERE d.kind = 'part_done' AND d.score >= 0.66
             AND d.device = l.device AND d.item = l.item AND d.part = l.part
        )
        GROUP BY item, part, card`,
      [since],
    ),
    all<AnswerStat>(
      "SELECT item, card, COUNT(*) AS n, AVG(ok) AS acc FROM events WHERE kind = 'answer' AND at >= ? GROUP BY item, card HAVING COUNT(*) >= 3",
      [since],
    ),
    all<ItemScore>("SELECT item, COUNT(*) AS n, AVG(score) AS avg FROM events WHERE kind = 'quiz_done' AND at >= ? GROUP BY item", [since]),
    all<ItemScore>(
      "SELECT item, COUNT(DISTINCT device) AS n, AVG(ok) AS avg FROM events WHERE kind = 'exercise' AND at >= ? GROUP BY item",
      [since],
    ),
    // Retention: answers to a question a person first met at least 6 days earlier.
    one<{ n: number; acc: number | null }>(
      `WITH firsts AS (SELECT device, card, MIN(at) AS t0 FROM events WHERE kind = 'answer' GROUP BY device, card)
       SELECT COUNT(*) AS n, AVG(e.ok) AS acc FROM events e JOIN firsts f ON e.device = f.device AND e.card = f.card
        WHERE e.kind = 'answer' AND e.at >= ? AND e.at >= f.t0 + 6 * 86400000`,
      [since],
    ),
    all<ItemScore>(
      `WITH firsts AS (SELECT device, card, MIN(at) AS t0 FROM events WHERE kind = 'answer' GROUP BY device, card)
       SELECT e.item AS item, COUNT(*) AS n, AVG(e.ok) AS avg FROM events e JOIN firsts f ON e.device = f.device AND e.card = f.card
        WHERE e.kind = 'answer' AND e.at >= ? AND e.at >= f.t0 + 6 * 86400000 GROUP BY e.item`,
      [since],
    ),
  ]);

  const key = (item: string, part: string) => `${item}|${part}`;
  const doneMap = new Map(dones.map((d) => [key(d.item, d.part), d]));
  const parts: PartStat[] = [...new Set([...starts.map((s) => key(s.item, s.part)), ...dones.map((d) => key(d.item, d.part))])].map((k) => {
    const [item, part] = k.split("|");
    const d = doneMap.get(k);
    return {
      item,
      part,
      started: starts.find((s) => s.item === item && s.part === part)?.n ?? 0,
      finished: Number(d?.finished ?? 0),
      checkScore: d?.score ?? null,
      testOuts: Number(d?.testouts ?? 0),
    };
  });

  return {
    totals: { devices: Number(totals?.devices ?? 0), students: Number(totals?.students ?? 0), events: Number(totals?.events ?? 0) },
    parts,
    cards: cards.map((c) => ({ ...c, n: Number(c.n), firstTry: Number(c.firstTry), check: Number(c.check) })),
    quits: quits.map((q) => ({ ...q, n: Number(q.n) })),
    answers: answers.map((a) => ({ ...a, n: Number(a.n), acc: Number(a.acc) })),
    quizzes: quizzes.map((q) => ({ ...q, n: Number(q.n), avg: Number(q.avg) })),
    exercises: exercises.map((q) => ({ ...q, n: Number(q.n), avg: Number(q.avg) })),
    retention: { n: Number(retention?.n ?? 0), acc: retention?.acc == null ? null : Number(retention.acc) },
    retentionByItem: retentionByItem.map((r) => ({ ...r, n: Number(r.n), avg: Number(r.avg) })),
  };
}
