import type { Metadata } from "next";
import Link from "next/link";
import { ChangePasswordForm } from "@/components/portal/Forms";
import { NextClass } from "@/components/portal/NextClass";
import { Mascot } from "@/components/Mascot";
import { IconArrow } from "@/components/Icons";
import { requireUser } from "@/server/auth";
import { logoutAction } from "@/server/actions";
import { batchesForStudent, studentAttempts, studentProgress } from "@/server/queries";
import { itemInfo } from "@/content/curriculum";
import { trackProgress } from "@/lib/trackProgress";
import { ago } from "@/lib/date";

export const metadata: Metadata = {
  title: "My classes",
  robots: { index: false, follow: false },
};

export default async function MyPage() {
  const user = await requireUser(["student"], "/my");
  const [rows, batches, attempts] = await Promise.all([studentProgress(user.id), batchesForStudent(user.id), studentAttempts(user.id, 8)]);
  const tp = trackProgress(user.track, rows);
  const quizzes = rows.filter((r) => r.item_id.startsWith("lesson:")).sort((a, b) => b.updated_at - a.updated_at).slice(0, 6);

  return (
    <div className="wrap section-tight stack">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <span className="eyebrow">My classes</span>
        <form action={logoutAction}>
          <button type="submit" className="btn btn-sm">Sign out</button>
        </form>
      </div>
      <div className="panel halftone">
        <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)", marginBottom: 6 }}>Hi {user.name.split(" ")[0]}!</h1>
            {tp ? (
              <p className="lead" style={{ margin: 0 }}>
                {tp.track.title}: <strong>{tp.done}</strong> of {tp.total} done.
              </p>
            ) : (
              <p className="lead" style={{ margin: 0 }}>Your teacher hasn&apos;t picked a track yet. Explore the free labs meanwhile!</p>
            )}
          </div>
          <span className="hide-mobile"><Mascot mood="happy" size={100} /></span>
        </div>
        {tp && (
          <div className="progress-track" style={{ marginTop: 14, height: 24 }} role="progressbar" aria-valuemin={0} aria-valuemax={tp.total} aria-valuenow={tp.done} aria-label="Track progress">
            <div className="progress-fill" style={{ width: `${Math.round(tp.pct * 100)}%` }} />
          </div>
        )}
        {tp?.next && (
          <Link href={tp.next.info.href} className="btn btn-pink btn-lg" style={{ marginTop: 16 }}>
            Continue: {tp.next.info.title} <IconArrow />
          </Link>
        )}
      </div>

      {batches.length > 0 && (
        <section aria-labelledby="live-h">
          <h2 id="live-h" style={{ fontSize: "1.6rem" }}>Live classes</h2>
          <div className="grid grid-2">
            {batches.map((b) => (
              <div key={b.id} className="panel panel-blue">
                <h3 style={{ margin: 0 }}>{b.name}</h3>
                <p style={{ margin: "6px 0", fontWeight: 700 }}>
                  Next class: <NextClass days={b.days} time={b.start_time} timezone={b.timezone} durationMin={b.duration_min} />
                </p>
                <p className="muted" style={{ margin: 0 }}>
                  Every {b.days.replaceAll(",", ", ")} · {b.duration_min} min{b.teacher_name ? ` · with ${b.teacher_name}` : ""}
                </p>
                {b.meeting_url && (
                  <a href={b.meeting_url} target="_blank" rel="noopener noreferrer" className="btn btn-blue" style={{ marginTop: 12 }}>
                    Join the class ↗
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {tp && (
        <section aria-labelledby="path-h">
          <h2 id="path-h" style={{ fontSize: "1.6rem" }}>My learning path</h2>
          <div className="grid grid-2">
            {tp.groups.map((g) => {
              const done = g.items.filter((i) => i.row?.completed).length;
              return (
                <details key={g.name} className="panel" style={{ padding: 16 }} open={g.items.some((i) => i.id === tp.next?.id)}>
                  <summary style={{ cursor: "pointer", fontWeight: 800, minHeight: 40 }}>
                    {g.name} <span className="chip" style={{ marginLeft: 6 }}>{done}/{g.items.length}</span>
                  </summary>
                  <ul style={{ listStyle: "none", padding: 0, margin: "10px 0 0", display: "grid", gap: 6 }}>
                    {g.items.map((it) => (
                      <li key={it.id} className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
                        <span className={`chip ${it.row?.completed ? "chip-mint" : ""}`} style={{ minWidth: 34, justifyContent: "center" }} aria-label={it.row?.completed ? "done" : "to do"}>
                          {it.row?.completed ? "✓" : "·"}
                        </span>
                        <Link href={it.info.href}>{it.info.title}</Link>
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })}
          </div>
        </section>
      )}

      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <section className="panel" aria-labelledby="quiz-h">
          <h2 id="quiz-h" style={{ fontSize: "1.3rem" }}>Recent quiz scores</h2>
          {quizzes.length ? (
            <ul style={{ margin: 0, paddingLeft: "1.2em" }}>
              {quizzes.map((q) => (
                <li key={q.item_id}>
                  {itemInfo(q.item_id)?.title}: <strong>{Math.round(q.best_score * 100)}%</strong> {q.completed ? "✓" : "(70% completes it)"}
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ margin: 0 }}>Take a lesson quiz and your scores appear here.</p>
          )}
          {attempts.length > 0 && <p className="muted" style={{ marginBottom: 0 }}>Last answer {ago(attempts[0].created_at)}.</p>}
        </section>
        <section className="panel" aria-labelledby="pw-h">
          <h2 id="pw-h" style={{ fontSize: "1.3rem" }}>Change my password</h2>
          <ChangePasswordForm />
        </section>
      </div>
    </div>
  );
}
