import Link from "next/link";
import { notFound } from "next/navigation";
import { Field, ResetPasswordForm, inputStyle } from "@/components/portal/Forms";
import { TRACKS, itemInfo, lessonBySlug } from "@/content/curriculum";
import { CONCEPTS } from "@/practice";
import { requireUser } from "@/server/auth";
import { updateStudentAction } from "@/server/actions";
import { batchesForStudent, conceptStats, getStudent, studentAttempts, studentProgress } from "@/server/queries";
import { TIMEZONES } from "@/lib/timezones";
import { trackProgress } from "@/lib/trackProgress";
import { ago } from "@/lib/date";

export const metadata = { title: "Student" };

const conceptName = (c: string) => CONCEPTS[c] ?? lessonBySlug(c)?.lesson.title ?? c;

export default async function StudentPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser(["admin", "teacher"], "/teach");
  const { id } = await params;
  const student = await getStudent(id);
  if (!student) notFound();
  const [rows, attempts, concepts, batches] = await Promise.all([studentProgress(id), studentAttempts(id, 40), conceptStats(id), batchesForStudent(id)]);
  const tp = trackProgress(student.track, rows);
  const weak = concepts.filter((c) => c.n >= 2 && c.right / c.n < 0.6).slice(0, 6);
  const strong = concepts.filter((c) => c.n >= 3 && c.right / c.n >= 0.8).slice(-6);

  return (
    <div className="stack">
      <Link href="/teach" className="muted">← All students</Link>
      <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <h1 style={{ fontSize: "clamp(2rem,4vw,2.8rem)", margin: 0 }}>{student.name}</h1>
          <p className="muted" style={{ margin: 0 }}>
            <span className="mono">{student.username}</span> · last active {ago(student.last_seen_at)} · {student.timezone ?? "UTC"}
            {batches.length ? ` · ${batches.map((b) => b.name).join(", ")}` : ""}
          </p>
        </div>
        {tp && (
          <div className="stat" style={{ fontSize: "1.1rem" }}>
            {tp.track.title}: <b>{tp.done}/{tp.total}</b> ({Math.round(tp.pct * 100)}%)
          </div>
        )}
      </div>

      <div className="grid grid-3">
        <div className="panel panel-mint">
          <h2 style={{ fontSize: "1.2rem" }}>Strong ideas</h2>
          {strong.length ? (
            <ul style={{ margin: 0, paddingLeft: "1.2em" }}>{strong.map((c) => <li key={c.concept}>{conceptName(c.concept)} ({c.right}/{c.n})</li>)}</ul>
          ) : (
            <p style={{ margin: 0 }}>Not enough answers yet.</p>
          )}
        </div>
        <div className="panel panel-pink">
          <h2 style={{ fontSize: "1.2rem" }}>Needs revision</h2>
          {weak.length ? (
            <ul style={{ margin: 0, paddingLeft: "1.2em" }}>{weak.map((c) => <li key={c.concept}>{conceptName(c.concept)} ({c.right}/{c.n} right, {c.hints} hints)</li>)}</ul>
          ) : (
            <p style={{ margin: 0 }}>Nothing flagged.</p>
          )}
        </div>
        <div className="panel panel-yellow">
          <h2 style={{ fontSize: "1.2rem" }}>Next up</h2>
          {tp?.next ? (
            <p style={{ margin: 0 }}>
              <Link href={tp.next.info.href}>{tp.next.info.title}</Link>
              <span className="muted" style={{ display: "block" }}>{tp.next.info.group}</span>
            </p>
          ) : (
            <p style={{ margin: 0 }}>{tp ? "Track complete!" : "No track assigned."}</p>
          )}
        </div>
      </div>

      {tp && (
        <section aria-labelledby="track-h">
          <h2 id="track-h" style={{ fontSize: "1.5rem" }}>Curriculum progress</h2>
          <div className="grid grid-2">
            {tp.groups.map((g) => (
              <div key={g.name} className="panel" style={{ padding: 16 }}>
                <h3 style={{ fontSize: "1.05rem" }}>{g.name}</h3>
                <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 6 }}>
                  {g.items.map((it) => (
                    <li key={it.id} className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
                      <span className={`chip ${it.row?.completed ? "chip-mint" : it.row ? "chip-yellow" : ""}`} style={{ minWidth: 92, justifyContent: "center" }}>
                        {it.row?.completed ? `✓ ${Math.round(it.row.best_score * 100)}%` : it.row ? `${Math.round(it.row.best_score * 100)}%` : "not started"}
                      </span>
                      <Link href={it.info.href}>{it.info.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="answers-h">
        <h2 id="answers-h" style={{ fontSize: "1.5rem" }}>Recent answers</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>When</th><th>Where</th><th>Question</th><th>Answer</th><th>Expected</th><th>Result</th><th>Hint</th><th>Time</th></tr>
            </thead>
            <tbody>
              {attempts.map((a) => (
                <tr key={a.id}>
                  <td style={{ whiteSpace: "nowrap" }}>{ago(a.created_at)}</td>
                  <td>{itemInfo(a.item_id)?.title ?? a.item_id}</td>
                  <td style={{ maxWidth: 320 }}>{(a.prompt ?? "").slice(0, 120)}</td>
                  <td className="mono">{a.given}</td>
                  <td className="mono">{a.expected}</td>
                  <td>{a.correct ? (a.tries === 1 ? "✓ first try" : "✓ after a hint") : "✗ saw solution"}</td>
                  <td>{a.hint ? "yes" : "no"}</td>
                  <td>{a.ms ? `${Math.round(a.ms / 1000)}s` : "—"}</td>
                </tr>
              ))}
              {!attempts.length && (
                <tr><td colSpan={8}>No answers yet. They appear here as soon as the student practises while signed in.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <section className="panel" aria-labelledby="edit-h">
          <h2 id="edit-h" style={{ fontSize: "1.3rem" }}>Profile and track</h2>
          <form action={updateStudentAction} className="stack">
            <input type="hidden" name="id" value={student.id} />
            <Field label="Name"><input name="name" defaultValue={student.name} style={inputStyle} /></Field>
            <Field label="Curriculum track">
              <select name="track" defaultValue={student.track ?? "ai-explorers"} style={inputStyle}>
                {TRACKS.map((t) => <option key={t.id} value={t.id}>{t.title} ({t.ages})</option>)}
              </select>
            </Field>
            <Field label="Age group">
              <select name="age_group" defaultValue={student.age_group ?? ""} style={inputStyle}>
                <option value="">—</option>
                <option value="8-12">8–12</option>
                <option value="13-17">13–17</option>
                <option value="18+">18+</option>
              </select>
            </Field>
            <Field label="Time zone">
              <select name="timezone" defaultValue={student.timezone ?? "UTC"} style={inputStyle}>
                {(TIMEZONES.includes(student.timezone ?? "") ? TIMEZONES : [student.timezone ?? "UTC", ...TIMEZONES]).map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Country"><input name="country" defaultValue={student.country ?? ""} style={inputStyle} /></Field>
            <Field label="Parent / guardian"><input name="guardian_name" defaultValue={student.guardian_name ?? ""} style={inputStyle} /></Field>
            <Field label="Parent contact"><input name="guardian_contact" defaultValue={student.guardian_contact ?? ""} style={inputStyle} /></Field>
            <Field label="Notes"><textarea name="notes" rows={3} defaultValue={student.notes ?? ""} style={{ ...inputStyle, padding: 10 }} /></Field>
            <label className="toggle-row" style={{ justifyContent: "flex-start", gap: 12 }}>
              <input type="checkbox" name="active" className="switch" defaultChecked={!!student.active} /> Account active (unticking signs them out)
            </label>
            <button type="submit" className="btn btn-blue">Save changes</button>
          </form>
        </section>
        <section className="panel" aria-labelledby="pw-h">
          <h2 id="pw-h" style={{ fontSize: "1.3rem" }}>Password</h2>
          <p>Forgotten password? Create a new one and share it with the student or parent.</p>
          <ResetPasswordForm id={student.id} />
        </section>
      </div>
    </div>
  );
}
