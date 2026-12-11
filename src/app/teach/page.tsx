import Link from "next/link";
import { AddStudentForm } from "@/components/portal/Forms";
import { TRACKS, trackById } from "@/content/curriculum";
import { all } from "@/server/db";
import { listBatches, listStudents, overview } from "@/server/queries";
import { requireUser } from "@/server/auth";
import { ago } from "@/lib/date";

export const metadata = { title: "Students" };

export default async function TeachHome() {
  await requireUser(["admin", "teacher"], "/teach");
  const [students, batches, stats, done] = await Promise.all([
    listStudents(),
    listBatches(),
    overview(),
    all<{ student_id: string; item_id: string }>("SELECT student_id, item_id FROM progress WHERE completed = 1"),
  ]);
  const doneBy = new Map<string, Set<string>>();
  for (const d of done) {
    if (!doneBy.has(d.student_id)) doneBy.set(d.student_id, new Set());
    doneBy.get(d.student_id)!.add(d.item_id);
  }

  return (
    <div className="stack">
      <h1 style={{ fontSize: "clamp(2rem,4vw,2.8rem)" }}>Students</h1>
      <div className="grid grid-4">
        {[
          ["Active students", stats.students],
          ["Signed in this week", stats.active_week],
          ["Answers this week", stats.answers_week],
          ["Right this week", stats.answers_week ? `${Math.round((stats.right_week / stats.answers_week) * 100)}%` : "—"],
        ].map(([k, v]) => (
          <div key={String(k)} className="panel" style={{ padding: 16 }}>
            <p className="muted" style={{ margin: 0, fontWeight: 700, fontSize: "0.9rem" }}>{k}</p>
            <p className="big-number" style={{ fontSize: "2.2rem", margin: 0 }}>{v}</p>
          </div>
        ))}
      </div>

      <section className="panel" aria-labelledby="add-h">
        <h2 id="add-h" style={{ fontSize: "1.3rem" }}>Add a student</h2>
        <AddStudentForm tracks={TRACKS.map(({ id, title, ages }) => ({ id, title, ages }))} batches={batches.filter((b) => b.active).map(({ id, name }) => ({ id, name }))} />
      </section>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Track</th>
              <th>Progress</th>
              <th>Quiz average</th>
              <th>Answers</th>
              <th>Batch</th>
              <th>Last active</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => {
              const track = trackById(s.track);
              const doneHere = track ? track.items.filter((i) => doneBy.get(s.id)?.has(i)).length : 0;
              const pct = track ? Math.round((doneHere / track.items.length) * 100) : 0;
              return (
                <tr key={s.id} style={{ opacity: s.active ? 1 : 0.5 }}>
                  <td>
                    <Link href={`/teach/students/${s.id}`} style={{ fontWeight: 800 }}>{s.name}</Link>
                    <div className="muted mono" style={{ fontSize: "0.85rem" }}>{s.username}{s.active ? "" : " · paused"}</div>
                  </td>
                  <td>{track?.title ?? "—"}</td>
                  <td style={{ minWidth: 140 }}>
                    <div className="progress-track" style={{ height: 14 }} aria-label={`${pct}% complete`}>
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="muted" style={{ fontSize: "0.85rem" }}>{doneHere}/{track?.items.length ?? 0} done</span>
                  </td>
                  <td>{s.avg_score == null ? "—" : `${Math.round(s.avg_score * 100)}%`}</td>
                  <td>{s.answered ? `${s.answered} (${Math.round((s.correct / s.answered) * 100)}% right)` : "—"}</td>
                  <td>{s.batches ?? "—"}</td>
                  <td>{ago(s.last_seen_at)}</td>
                </tr>
              );
            })}
            {!students.length && (
              <tr>
                <td colSpan={7}>No students yet. Add your first one above: they get a username and password to sign in at /login.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
