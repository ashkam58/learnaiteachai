import type { Metadata } from "next";
import Link from "next/link";
import { BOOK_MAP, NEXT_LESSONS, type CoverStatus } from "@/content/bookmap";
import { BOOKS, MODULES, lessonBySlug, lessonPath } from "@/content/curriculum";
import { exerciseFor } from "@/content/exercises";

export const metadata: Metadata = {
  title: "Book-by-book study map: every chapter, with an interactive lesson",
  description:
    "Eight Python, data and machine learning books, chapter by chapter, mapped to free interactive lessons with a playground, a coding exercise and a quiz. Honest about what's covered and what's next.",
  alternates: { canonical: "/roadmap/books" },
};

const STATUS: Record<CoverStatus, { label: string; chip: string }> = {
  covered: { label: "Lesson ready", chip: "chip-mint" },
  partly: { label: "Partly", chip: "chip-yellow" },
  planned: { label: "Planned", chip: "chip-blue" },
  later: { label: "Later", chip: "" },
};

const score = (s: CoverStatus) => (s === "covered" ? 1 : s === "partly" ? 0.5 : 0);

export default function BookMapPage() {
  const all = BOOK_MAP.flatMap((b) => b.chapters);
  const overall = Math.round((all.reduce((a, c) => a + score(c.status), 0) / all.length) * 100);

  return (
    <div className="wrap section-tight" style={{ maxWidth: 1060 }}>
      <nav aria-label="Breadcrumb" className="muted" style={{ fontSize: "0.95rem", marginBottom: 10 }}>
        <Link href="/roadmap">AI engineer roadmap</Link> / <span>Book-by-book map</span>
      </nav>
      <span className="eyebrow">{all.length} chapters · {BOOK_MAP.length} books · checked 12 Dec 2026</span>
      <h1>Learn the classic books, one playable lesson at a time</h1>
      <p className="lead">
        These eight books are where our curriculum comes from: Think Python is the spine of Python Foundations. Below is every chapter, and the lesson here that teaches it with a playground, a Python exercise you run in your browser, and a quiz. We
        never copy the books: read them alongside, and use the lessons to practise.
      </p>

      <div className="grid grid-4" style={{ margin: "18px 0 8px" }}>
        {(["covered", "partly", "planned", "later"] as CoverStatus[]).map((s) => (
          <div key={s} className="panel" style={{ padding: 14 }}>
            <span className={`chip ${STATUS[s].chip}`}>{STATUS[s].label}</span>
            <p className="big-number" style={{ fontSize: "2rem", margin: "6px 0 0" }}>{all.filter((c) => c.status === s).length}</p>
            <p className="muted" style={{ margin: 0, fontSize: "0.9rem" }}>chapters</p>
          </div>
        ))}
      </div>
      <p className="muted">
        Chapters with a lesson here: <b>{overall}%</b> (a partly-covered chapter counts as half). A lesson is a short, hands-on introduction to the chapter&apos;s main idea: the book still goes
        deeper, so read them together. The order below follows the learning path: Python and algorithms first, then data, then machine learning.
      </p>

      {BOOK_MAP.map(({ book, chapters }) => {
        const b = BOOKS[book];
        const pct = Math.round((chapters.reduce((a, c) => a + score(c.status), 0) / chapters.length) * 100);
        return (
          <section key={book} className="section-tight" aria-labelledby={`b-${book}`}>
            <h2 id={`b-${book}`} style={{ fontSize: "1.45rem", marginBottom: 4 }}>
              <a href={b.url} target="_blank" rel="noopener noreferrer">{b.title}</a>
            </h2>
            <p className="muted" style={{ margin: "0 0 8px" }}>
              {b.authors} · {b.publisher}
              {b.freeOnline ? " · free to read online" : ""}
            </p>
            <div className="bookmap-bar" role="img" aria-label={`${pct}% covered`}>
              <span style={{ width: `${pct}%` }} />
            </div>
            <div className="table-wrap" style={{ marginTop: 10 }}>
              <table className="bookmap">
                <thead>
                  <tr>
                    <th scope="col">Chapter</th>
                    <th scope="col">Status</th>
                    <th scope="col">Learn it here</th>
                  </tr>
                </thead>
                <tbody>
                  {chapters.map((c) => (
                    <tr key={c.ch}>
                      <td>{c.ch}</td>
                      <td>
                        <span className={`chip ${STATUS[c.status].chip}`}>{STATUS[c.status].label}</span>
                      </td>
                      <td>
                        {c.lessons.length === 0 && <span className="muted">Not yet</span>}
                        {c.lessons.map((slug, i) => {
                          const found = lessonBySlug(slug);
                          if (!found) return null;
                          return (
                            <span key={slug}>
                              {i > 0 && ", "}
                              <Link href={lessonPath(found.module.slug, slug)}>{found.lesson.title}</Link>
                              {exerciseFor(slug) && <span className="muted" title="Has a coding exercise"> ⌨</span>}
                            </span>
                          );
                        })}
                        {c.note && <div className="muted" style={{ fontSize: "0.88rem", marginTop: 2 }}>{c.note}</div>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}

      <section className="section-tight" aria-labelledby="next-h">
        <h2 id="next-h">What we&apos;re building next</h2>
        <p>Each of these closes a gap in the map above. They&apos;re listed in the order we plan to build them.</p>
        <ol className="next-list">
          {NEXT_LESSONS.map((n) => (
            <li key={n.title}>
              <b>{n.title}</b> <span className="chip">Module {n.module}: {MODULES.find((m) => m.n === n.module)?.title}</span>
              <div className="muted" style={{ fontSize: "0.9rem" }}>From: {n.from}</div>
            </li>
          ))}
        </ol>
      </section>

      <section className="panel panel-yellow" aria-labelledby="beyond-h">
        <h2 id="beyond-h" style={{ fontSize: "1.3rem" }}>Beyond these eight</h2>
        <p style={{ margin: 0 }}>
          Module 7 (language models) also draws on Sebastian Raschka, Jay Alammar and Maarten Grootendorst, and Chip Huyen. See every book we recommend, with honest notes on which are free, on the{" "}
          <Link href="/resources">free courses and books</Link> page.
        </p>
      </section>
    </div>
  );
}
