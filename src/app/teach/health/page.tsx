import type { Metadata } from "next";
import Link from "next/link";
import { contentHealth } from "@/server/health";
import { STEP_LESSONS } from "@/content/steps";
import { itemInfo, lessonBySlug } from "@/content/curriculum";
import { GENERATORS } from "@/practice";

export const metadata: Metadata = { title: "Content health" };
export const dynamic = "force-dynamic";

const RANGES = [7, 30, 90] as const;
const pct = (v: number | null | undefined) => (v == null || Number.isNaN(v) ? "–" : `${Math.round(v * 100)}%`);
const GEN_LABEL = new Map(GENERATORS.map((g) => [g.id, g.label]));

function Low({ n }: { n: number }) {
  return n < 10 ? <span className="chip" title="Fewer than 10 people: treat as a hint, not a finding">few</span> : null;
}

/** "variables-and-types#q3" → the quiz question; "py-slice" → the drill template's name. */
function questionLabel(item: string, card: string): string {
  if (GEN_LABEL.has(card)) return GEN_LABEL.get(card)!;
  const [slug, q] = card.split("#q");
  const found = lessonBySlug(slug);
  if (found && q) return found.lesson.quiz[Number(q) - 1]?.q ?? card;
  return card;
}

export default async function HealthPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const sp = await searchParams;
  const days = RANGES.find((r) => String(r) === sp.days) ?? 30;
  const h = await contentHealth(days);
  const empty = h.totals.events === 0;

  // step lessons in teaching order, with readable names
  const partRows = STEP_LESSONS.flatMap((l) =>
    l.parts.map((p) => {
      const item = `lesson:${l.lesson}`;
      const stat = h.parts.find((x) => x.item === item && x.part === p.id);
      const quit = h.quits.filter((q) => q.item === item && q.part === p.id).sort((a, b) => b.n - a.n)[0];
      const quitStep = quit ? [...p.steps, ...p.check].find((s) => s.id === quit.card) : undefined;
      return { l, p, item, stat, quit, quitName: quitStep ? quitStep.title ?? ("q" in quitStep && quitStep.q ? quitStep.q : quitStep.id) : null };
    }),
  );
  const cardName = (item: string, part: string, card: string) => {
    const l = STEP_LESSONS.find((x) => `lesson:${x.lesson}` === item);
    const p = l?.parts.find((x) => x.id === part);
    const s = p && [...p.steps, ...p.check].find((x) => x.id === card);
    return { lesson: itemInfo(item)?.title ?? item, part: p?.title ?? part, card: s ? s.title ?? ("q" in s && s.q ? s.q : s.id) : card };
  };
  const hardCards = h.cards.filter((c) => c.n >= 3).sort((a, b) => a.firstTry - b.firstTry || b.n - a.n).slice(0, 15);
  const hardAnswers = [...h.answers].sort((a, b) => a.acc - b.acc || b.n - a.n).slice(0, 15);

  return (
    <div className="stack" style={{ gap: 22 }}>
      <div>
        <h1 style={{ fontSize: "clamp(1.8rem,4vw,2.6rem)", margin: 0 }}>Content health</h1>
        <p className="lead" style={{ margin: "6px 0 0" }}>
          Which parts learners finish, which cards trip them up, and whether practice sticks a week later. Counts are anonymous: a random id per device, no names, no IP addresses.
        </p>
        <nav className="filter-bar" aria-label="Time range" style={{ marginTop: 10 }}>
          {RANGES.map((r) => (
            <Link key={r} href={`/teach/health?days=${r}`} className={`btn btn-sm${r === days ? " btn-yellow" : ""}`} aria-current={r === days ? "page" : undefined}>
              Last {r} days
            </Link>
          ))}
        </nav>
      </div>

      <div className="grid grid-4">
        <div className="panel" style={{ padding: 14 }}>
          <span className="muted">Devices learning</span>
          <p className="big-number" style={{ margin: 0 }}>{h.totals.devices}</p>
        </div>
        <div className="panel" style={{ padding: 14 }}>
          <span className="muted">Signed-in students</span>
          <p className="big-number" style={{ margin: 0 }}>{h.totals.students}</p>
        </div>
        <div className="panel" style={{ padding: 14 }}>
          <span className="muted">Answers and steps recorded</span>
          <p className="big-number" style={{ margin: 0 }}>{h.totals.events}</p>
        </div>
        <div className="panel" style={{ padding: 14 }}>
          <span className="muted">Right a week later</span>
          <p className="big-number" style={{ margin: 0 }}>{pct(h.retention.acc)}</p>
          <span className="muted" style={{ fontSize: "0.85rem" }}>
            {h.retention.n} answers to questions first seen 6+ days earlier <Low n={h.retention.n} />
          </span>
        </div>
      </div>

      {empty && (
        <p className="panel panel-yellow" style={{ padding: 16, margin: 0 }}>
          No learning data in this period yet. Share a lesson with your students: numbers appear here a few seconds after they answer. Browsers set to &ldquo;do not track&rdquo;, and devices where a parent turned sharing off, send nothing.
        </p>
      )}

      <section aria-labelledby="parts-h">
        <h2 id="parts-h" style={{ fontSize: "1.4rem" }}>Do people finish each part?</h2>
        <p className="muted" style={{ marginTop: -6 }}>Finished means passed the 3-question skills check. Below 60% usually means the part is too long or a card is confusing: look at where people stop.</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Lesson and part</th>
                <th>Started</th>
                <th>Finished</th>
                <th>Completion</th>
                <th>Check score</th>
                <th>Tested out</th>
                <th>Most people who gave up stopped at</th>
              </tr>
            </thead>
            <tbody>
              {partRows.map(({ l, p, stat, quit, quitName }) => {
                const done = stat && stat.started ? stat.finished / stat.started : null;
                return (
                  <tr key={`${l.lesson}-${p.id}`}>
                    <td>
                      <strong>{lessonBySlug(l.lesson)?.lesson.title}</strong>
                      <br />
                      <span className="muted">{p.title}</span>
                    </td>
                    <td>{stat?.started ?? 0}</td>
                    <td>{stat?.finished ?? 0}</td>
                    <td>
                      {done == null ? "–" : <span className={`chip ${done >= 0.6 ? "chip-mint" : "chip-pink"}`}>{pct(Math.min(1, done))}</span>} {stat && <Low n={stat.started} />}
                    </td>
                    <td>{stat?.checkScore == null ? "–" : `${(stat.checkScore * 3).toFixed(1)} / 3`}</td>
                    <td>{stat?.testOuts ?? 0}</td>
                    <td>{quit ? `${quitName} (${quit.n})` : "–"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="cards-h">
        <h2 id="cards-h" style={{ fontSize: "1.4rem" }}>Hardest cards</h2>
        <p className="muted" style={{ marginTop: -6 }}>Share of learners who got the card right first time. A card almost nobody gets right first time needs a clearer question, a hint, or an easier card before it.</p>
        {hardCards.length === 0 ? (
          <p className="muted">Not enough answers yet (a card needs at least 3).</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Card</th>
                  <th>Where</th>
                  <th>Answered</th>
                  <th>Right first time</th>
                </tr>
              </thead>
              <tbody>
                {hardCards.map((c) => {
                  const n = cardName(c.item, c.part, c.card);
                  return (
                    <tr key={`${c.item}-${c.part}-${c.card}`}>
                      <td>
                        {n.card} {c.check ? <span className="chip chip-pink">skills check</span> : null}
                      </td>
                      <td className="muted">
                        {n.lesson} · {n.part}
                      </td>
                      <td>
                        {c.n} <Low n={c.n} />
                      </td>
                      <td>{pct(c.firstTry)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="answers-h">
        <h2 id="answers-h" style={{ fontSize: "1.4rem" }}>Hardest practice and quiz questions</h2>
        {hardAnswers.length === 0 ? (
          <p className="muted">Not enough answers yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Question</th>
                  <th>Where</th>
                  <th>Answered</th>
                  <th>Right</th>
                </tr>
              </thead>
              <tbody>
                {hardAnswers.map((a) => (
                  <tr key={`${a.item}-${a.card}`}>
                    <td>{questionLabel(a.item, a.card)}</td>
                    <td className="muted">{itemInfo(a.item)?.title ?? a.item}</td>
                    <td>
                      {a.n} <Low n={a.n} />
                    </td>
                    <td>{pct(a.acc)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <section className="panel" style={{ padding: 16 }} aria-labelledby="quiz-h">
          <h2 id="quiz-h" style={{ fontSize: "1.2rem" }}>Lesson quizzes</h2>
          {h.quizzes.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>None finished yet.</p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: "1.1em" }}>
              {[...h.quizzes].sort((a, b) => a.avg - b.avg).map((q) => (
                <li key={q.item}>
                  {itemInfo(q.item)?.title ?? q.item}: average {pct(q.avg)} over {q.n} attempts <Low n={q.n} />
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="panel" style={{ padding: 16 }} aria-labelledby="ex-h">
          <h2 id="ex-h" style={{ fontSize: "1.2rem" }}>Coding exercises</h2>
          {h.exercises.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>No checks run yet.</p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: "1.1em" }}>
              {[...h.exercises].sort((a, b) => a.avg - b.avg).map((q) => (
                <li key={q.item}>
                  {itemInfo(q.item)?.title ?? q.item}: {q.n} people tried, {pct(q.avg)} of checks passed <Low n={q.n} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="panel" style={{ padding: 16 }} aria-labelledby="ret-h">
        <h2 id="ret-h" style={{ fontSize: "1.2rem" }}>Remembered a week later, by topic</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          The most honest number here: answers to questions the same device first met at least 6 days earlier. Above 70% means the practice is sticking.
        </p>
        {h.retentionByItem.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>Needs at least a week of use.</p>
        ) : (
          <ul style={{ margin: 0, paddingLeft: "1.1em" }}>
            {[...h.retentionByItem].sort((a, b) => a.avg - b.avg).map((r) => (
              <li key={r.item}>
                {itemInfo(r.item)?.title ?? r.item}: {pct(r.avg)} right over {r.n} answers <Low n={r.n} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
