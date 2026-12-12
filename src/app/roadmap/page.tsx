import type { Metadata } from "next";
import Link from "next/link";
import { ROADMAP, STUDY_PLAN } from "@/content/roadmap";
import { moduleBySlug } from "@/content/curriculum";
import { RESOURCES } from "@/content/resources";
import { labBySlug } from "@/labs/registry";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "How to become an AI engineer in 2027: a free step-by-step roadmap",
  description:
    "A 9-stage roadmap to become an AI engineer: Python, maths, machine learning, deep learning, LLMs, RAG and agents, MLOps and a portfolio, with the best free courses, books and a project for every stage.",
  alternates: { canonical: "/roadmap" },
};

export default function RoadmapPage() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "AI engineer roadmap",
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    itemListElement: ROADMAP.map((s) => ({ "@type": "ListItem", position: s.n + 1, name: s.title, url: absoluteUrl(`/roadmap#stage-${s.n}`) })),
  };

  return (
    <div className="wrap section-tight">
      <span className="eyebrow">Free · updated December 2026</span>
      <h1>How to become an AI engineer</h1>
      <p className="lead">
        A clear order to learn things in, the best free material for each step, and one project per stage that proves you can do it. Teens can
        follow it too: start at stage 0 and take your time.
      </p>
      <div className="panel panel-yellow" style={{ margin: "24px 0 36px" }}>
        <strong>How to use this:</strong> do one stage at a time, finish its project before moving on, and keep a short note of what you learned.
        Total time is roughly 12–18 months part-time. Courses marked free may charge for certificates; you don&apos;t need them.
        <br />
        <strong>Studying from a book?</strong> The <Link href="/roadmap/books">book-by-book map</Link> lists every chapter of our seven core books and the lesson that teaches it here.
      </div>

      <section aria-labelledby="plan-h" style={{ marginBottom: 36 }}>
        <h2 id="plan-h">Your 12-month study plan</h2>
        <p className="lead">About 8–10 hours a week. The first seven months follow LearnFun&apos;s free curriculum, with a quiz after every lesson.</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>When</th><th>What to learn</th><th>LearnFun modules</th><th>You finish with</th></tr>
            </thead>
            <tbody>
              {STUDY_PLAN.map((row) => (
                <tr key={row.when}>
                  <td style={{ whiteSpace: "nowrap", fontWeight: 800 }}>{row.when}</td>
                  <td>{row.focus}</td>
                  <td>
                    {row.modules.length
                      ? row.modules.map((slug) => {
                          const m = moduleBySlug(slug);
                          return m ? (
                            <Link key={slug} href={`/curriculum/${slug}`} style={{ display: "block" }}>
                              Module {m.n}: {m.title}
                            </Link>
                          ) : null;
                        })
                      : row.when === "Weeks 1–2"
                        ? <Link href="/learn">Season 1 labs</Link>
                        : "Roadmap resources below"}
                  </td>
                  <td>{row.outcome}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <nav aria-label="Stages" className="row" style={{ marginBottom: 30 }}>
        {ROADMAP.map((s) => (
          <a key={s.n} href={`#stage-${s.n}`} className="chip" style={{ minHeight: 40 }}>
            {s.n}. {s.title}
          </a>
        ))}
      </nav>

      <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 26 }}>
        {ROADMAP.map((s) => (
          <li key={s.n} id={`stage-${s.n}`} className="roadmap-stage">
            <span className="stage-n" aria-hidden>{s.n}</span>
            <div className="panel">
              <div className="row" style={{ justifyContent: "space-between" }}>
                <h2 style={{ margin: 0, fontSize: "clamp(1.4rem,2.6vw,1.9rem)" }}>
                  <span className="sr-only">Stage {s.n}: </span>
                  {s.title}
                </h2>
                <span className="chip chip-blue">{s.time}</span>
              </div>
              <p className="muted" style={{ margin: "6px 0 10px" }}>{s.who}</p>
              <p>{s.why}</p>
              <div className="grid grid-2" style={{ gap: 18 }}>
                <div>
                  <h3 style={{ fontSize: "1.1rem" }}>You will learn</h3>
                  <ul style={{ margin: 0, paddingLeft: "1.2em" }}>
                    {s.skills.map((k) => (
                      <li key={k}>{k}</li>
                    ))}
                  </ul>
                  {s.modules.length > 0 && (
                    <>
                      <h3 style={{ fontSize: "1.1rem", marginTop: 14 }}>Learn it in our curriculum</h3>
                      <div className="row">
                        {s.modules.map((slug) => (
                          <Link key={slug} href={`/curriculum/${slug}`} className="chip chip-blue" style={{ minHeight: 40 }}>
                            Module {moduleBySlug(slug)?.n}: {moduleBySlug(slug)?.title}
                          </Link>
                        ))}
                      </div>
                    </>
                  )}
                  {s.labs.length > 0 && (
                    <>
                      <h3 style={{ fontSize: "1.1rem", marginTop: 14 }}>Warm up with our labs</h3>
                      <div className="row">
                        {s.labs.map((l) => (
                          <Link key={l} href={`/learn/${l}`} className="chip chip-yellow" style={{ minHeight: 40 }}>
                            {labBySlug(l)?.title}
                          </Link>
                        ))}
                      </div>
                    </>
                  )}
                </div>
                <div>
                  <h3 style={{ fontSize: "1.1rem" }}>Best resources</h3>
                  <ul style={{ margin: 0, paddingLeft: "1.2em" }}>
                    {s.resources.map((url) => {
                      const r = RESOURCES.find((x) => x.url === url);
                      return (
                        <li key={url} style={{ marginBottom: 6 }}>
                          <a href={url} target="_blank" rel="noopener noreferrer">{r?.title ?? url}</a>
                          {r && (
                            <span className="muted">
                              {" "}· {r.by} · {r.free ? "free" : "paid"}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
              <div className="panel panel-mint" style={{ marginTop: 16, padding: 16, boxShadow: "none" }}>
                <strong>Project: {s.project.title}</strong>
                <p style={{ margin: "4px 0 0" }}>Done when: {s.project.done}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div className="panel panel-ink" style={{ marginTop: 40 }}>
        <h2 style={{ color: "var(--paper)" }}>Rather not walk it alone?</h2>
        <p>The AI Engineer cohort follows this roadmap over 12 weekends, with code reviews and four portfolio projects.</p>
        <div className="row">
          <Link href="/pricing" className="btn btn-yellow">See the cohort</Link>
          <a className="btn btn-mint" href={whatsappLink("Hi LearnFun! I'd like details about the next AI Engineer cohort.")} target="_blank" rel="noopener noreferrer">
            Ask on WhatsApp
          </a>
        </div>
      </div>
      <JsonLd data={ld} />
    </div>
  );
}
