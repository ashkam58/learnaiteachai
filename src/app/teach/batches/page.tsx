import { CreateBatchForm } from "@/components/portal/Forms";
import { NextClass } from "@/components/portal/NextClass";
import { TRACKS, trackById } from "@/content/curriculum";
import { requireUser } from "@/server/auth";
import { setBatchMembersAction, toggleBatchAction } from "@/server/actions";
import { batchMemberIds, listBatches, listStudents } from "@/server/queries";

export const metadata = { title: "Live batches" };

export default async function BatchesPage() {
  await requireUser(["admin", "teacher"], "/teach/batches");
  const [batches, students] = await Promise.all([listBatches(), listStudents()]);
  const members = await Promise.all(batches.map((b) => batchMemberIds(b.id)));
  const activeStudents = students.filter((s) => s.active);

  return (
    <div className="stack">
      <h1 style={{ fontSize: "clamp(2rem,4vw,2.8rem)" }}>Live batches</h1>
      <p className="lead">A batch is a live class group: a track, a weekly schedule in one time zone, a meeting link and its students. Students see the next class in their own local time.</p>

      <section className="panel" aria-labelledby="new-batch-h">
        <h2 id="new-batch-h" style={{ fontSize: "1.3rem" }}>Create a batch</h2>
        <CreateBatchForm tracks={TRACKS.map(({ id, title }) => ({ id, title }))} />
      </section>

      {batches.map((b, i) => (
        <section key={b.id} className="panel" style={{ opacity: b.active ? 1 : 0.6 }} aria-labelledby={`b-${b.id}`}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div>
              <h2 id={`b-${b.id}`} style={{ fontSize: "1.4rem", margin: 0 }}>{b.name}</h2>
              <p className="muted" style={{ margin: 0 }}>
                {trackById(b.track)?.title} · {b.days.replaceAll(",", ", ")} at {b.start_time} ({b.timezone}) · {b.duration_min} min · teacher {b.teacher_name ?? "—"}
              </p>
              <p style={{ margin: "6px 0 0", fontWeight: 700 }}>
                Next class (your time): <NextClass days={b.days} time={b.start_time} timezone={b.timezone} durationMin={b.duration_min} />
              </p>
              {b.meeting_url && (
                <p style={{ margin: "4px 0 0" }}>
                  <a href={b.meeting_url} target="_blank" rel="noopener noreferrer">Meeting link ↗</a>
                </p>
              )}
            </div>
            <form action={toggleBatchAction}>
              <input type="hidden" name="batch_id" value={b.id} />
              <button type="submit" className="btn btn-sm">{b.active ? "Pause batch" : "Re-open batch"}</button>
            </form>
          </div>
          <form action={setBatchMembersAction} className="stack" style={{ marginTop: 12 }}>
            <input type="hidden" name="batch_id" value={b.id} />
            <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
              <legend style={{ fontWeight: 800, marginBottom: 8 }}>Students ({members[i].length})</legend>
              <div className="row">
                {activeStudents.map((s) => (
                  <label key={s.id} className="chip" style={{ minHeight: 44, cursor: "pointer" }}>
                    <input type="checkbox" name="students" value={s.id} defaultChecked={members[i].includes(s.id)} /> {s.name}
                  </label>
                ))}
                {!activeStudents.length && <span className="muted">Add students on the Students page first.</span>}
              </div>
            </fieldset>
            {activeStudents.length > 0 && <button type="submit" className="btn btn-sm btn-blue" style={{ justifySelf: "start" }}>Save students</button>}
          </form>
        </section>
      ))}
    </div>
  );
}
