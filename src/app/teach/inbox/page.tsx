import Link from "next/link";
import { requireUser } from "@/server/auth";
import { listSubmissions } from "@/server/queries";
import { deleteSubmissionAction, setSubmissionStatusAction } from "@/server/submissions";
import { ASK_KINDS, askKindLabel } from "@/content/ask";
import { lessonBySlug, lessonPath } from "@/content/curriculum";
import { ago } from "@/lib/date";

export const metadata = { title: "Inbox" };

function contactLink(contact: string) {
  if (contact.includes("@")) return `mailto:${contact}`;
  const digits = contact.replace(/\D/g, "");
  return `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`;
}

export default async function InboxPage({ searchParams }: { searchParams: Promise<{ status?: string; kind?: string }> }) {
  const user = await requireUser(["admin", "teacher"], "/teach/inbox");
  const sp = await searchParams;
  const status = sp.status === "done" || sp.status === "all" ? sp.status : "new";
  const kind = ASK_KINDS.some((k) => k.id === sp.kind) ? sp.kind : undefined;
  const rows = await listSubmissions(status, kind);
  const href = (s: string, k?: string) => `/teach/inbox?status=${s}${k ? `&kind=${k}` : ""}`;

  return (
    <div className="stack">
      <h1 style={{ fontSize: "clamp(2rem,4vw,2.8rem)" }}>Inbox</h1>
      <p className="muted" style={{ marginTop: -8 }}>
        Questions, projects and enquiries sent from the <Link href="/ask">Ask a teacher</Link> page and the strip at the end of every lesson.
      </p>
      <nav className="filter-bar" aria-label="Filter messages" style={{ margin: 0 }}>
        {(["new", "done", "all"] as const).map((s) => (
          <Link key={s} href={href(s, kind)} className={`btn btn-sm${status === s ? " btn-yellow" : ""}`} aria-current={status === s ? "page" : undefined}>
            {s === "new" ? "To do" : s === "done" ? "Done" : "All"}
          </Link>
        ))}
        <span className="muted" style={{ alignSelf: "center" }}>·</span>
        <Link href={href(status)} className={`btn btn-sm${!kind ? " btn-mint" : ""}`}>Every kind</Link>
        {ASK_KINDS.map((k) => (
          <Link key={k.id} href={href(status, k.id)} className={`btn btn-sm${kind === k.id ? " btn-mint" : ""}`}>
            {k.emoji} {k.id}
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <p className="panel">Nothing here. {status === "new" ? "You're all caught up." : ""}</p>
      ) : (
        <ul className="inbox">
          {rows.map((r) => {
            const lesson = r.lesson ? lessonBySlug(r.lesson) : undefined;
            return (
              <li key={r.id} className={`panel inbox-item${r.status === "new" ? " is-new" : ""}`}>
                <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
                  <strong>
                    {ASK_KINDS.find((k) => k.id === r.kind)?.emoji} {askKindLabel(r.kind)}
                  </strong>
                  <span className="muted" title={new Date(r.created_at).toISOString()}>{ago(r.created_at)}</span>
                </div>
                <p style={{ margin: "6px 0" }}>
                  From <b>{r.name}</b>
                  {r.sender_role ? ` (${r.sender_role})` : ""}
                  {r.student_id && (
                    <>
                      {" · "}
                      <Link href={`/teach/students/${r.student_id}`}>student @{r.student_username}</Link>
                    </>
                  )}
                  {r.contact && (
                    <>
                      {" · "}
                      <a href={contactLink(r.contact)} target="_blank" rel="noopener noreferrer">{r.contact}</a>
                    </>
                  )}
                  {lesson && (
                    <>
                      {" · "}
                      <Link href={lessonPath(lesson.module.slug, lesson.lesson.slug)}>{lesson.lesson.title}</Link>
                    </>
                  )}
                </p>
                <pre className="inbox-msg">{r.message}</pre>
                {r.link && (
                  <p style={{ margin: "6px 0 0" }}>
                    Link: <a href={r.link} target="_blank" rel="noopener noreferrer nofollow ugc">{r.link}</a>
                  </p>
                )}
                <div className="row" style={{ marginTop: 10 }}>
                  <form action={setSubmissionStatusAction}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="status" value={r.status === "new" ? "done" : "new"} />
                    <button type="submit" className={`btn btn-sm${r.status === "new" ? " btn-mint" : ""}`}>
                      {r.status === "new" ? "✓ Mark done" : "↺ Move back to to-do"}
                    </button>
                  </form>
                  {user.role === "admin" && (
                    <form action={deleteSubmissionAction}>
                      <input type="hidden" name="id" value={r.id} />
                      <button type="submit" className="btn btn-sm" title="Delete for good (spam)">Delete</button>
                    </form>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
