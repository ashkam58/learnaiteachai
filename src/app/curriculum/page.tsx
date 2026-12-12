import type { Metadata } from "next";
import Link from "next/link";
import { BOOKS, MODULES, TOTAL_QUIZ_QUESTIONS, TRACKS, ALL_LESSONS } from "@/content/curriculum";
import { LABS } from "@/labs/registry";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, site } from "@/lib/site";
import { IconArrow } from "@/components/Icons";

export const metadata: Metadata = {
  title: "AI and machine learning curriculum: Python, algorithms, data science and ML (free, with quizzes)",
  description: `A structured, book-aligned curriculum from Python basics to machine learning: ${MODULES.length} modules, ${ALL_LESSONS.length} lessons and ${TOTAL_QUIZ_QUESTIONS} quiz questions, plus interactive AI labs. Free to study; live classes available worldwide.`,
  alternates: { canonical: "/curriculum" },
};

export default function CurriculumPage() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "LearnFun AI and machine learning curriculum",
    itemListElement: MODULES.map((m) => ({
      "@type": "ListItem",
      position: m.n,
      item: {
        "@type": "Course",
        name: m.title,
        description: m.description,
        url: absoluteUrl(`/curriculum/${m.slug}`),
        provider: { "@type": "Organization", name: site.brand, sameAs: site.mainWebsite },
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: 0, priceCurrency: "USD", category: "Free" },
        hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: `P${m.weeks}W` },
      },
    })),
  };

  return (
    <div className="wrap section-tight">
      <span className="eyebrow">Structured curriculum · free to study</span>
      <h1>From your first line of Python to machine learning</h1>
      <p className="lead">
        {MODULES.length} modules, {ALL_LESSONS.length} short lessons and {TOTAL_QUIZ_QUESTIONS} quiz questions, in the order the best textbooks teach
        them, with interactive labs to build intuition first. Study free on your own, or join a live class and your teacher tracks every quiz.
      </p>

      <section className="section-tight" aria-labelledby="tracks-h">
        <h2 id="tracks-h">Choose a track</h2>
        <div className="grid grid-3">
          {TRACKS.map((t) => (
            <div key={t.id} className="panel" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span className="chip">Ages {t.ages}</span>
              <h3 style={{ margin: 0 }}>{t.title}</h3>
              <p style={{ margin: 0 }}>{t.description}</p>
              <p className="muted" style={{ margin: "auto 0 0" }}>{t.items.length} lessons and labs</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="labs-h" className="section-tight">
        <h2 id="labs-h">Start here: Season 1 interactive labs</h2>
        <p className="lead">Seven play-first labs (ages 8+) build the intuition every module relies on.</p>
        <div className="row">
          {LABS.map((l) => (
            <Link key={l.slug} href={`/learn/${l.slug}`} className="chip chip-yellow" style={{ minHeight: 44, fontSize: "1rem" }}>
              Ep {l.episode}: {l.title}
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="modules-h" className="section-tight">
        <h2 id="modules-h">The {MODULES.length} modules</h2>
        <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 22 }}>
          {MODULES.map((m) => (
            <li key={m.slug} className="roadmap-stage">
              <span className="stage-n" aria-hidden>{m.n}</span>
              <div className="panel">
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <h3 style={{ margin: 0, fontSize: "clamp(1.3rem,2.4vw,1.7rem)" }}>
                    <Link href={`/curriculum/${m.slug}`}>{m.title}</Link>
                  </h3>
                  <span className="chip chip-blue">~{m.weeks} weeks · {m.lessons.length} lessons · ages {m.ages}</span>
                </div>
                <p style={{ margin: "8px 0" }}>{m.description}</p>
                <p className="muted" style={{ margin: 0, fontSize: "0.95rem" }}>
                  Lessons: {m.lessons.map((l) => l.title).join(" · ")}
                </p>
                <Link href={`/curriculum/${m.slug}`} className="btn btn-sm" style={{ marginTop: 12 }}>
                  Open module {m.n} <IconArrow size={18} />
                </Link>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="books-h" className="section-tight">
        <h2 id="books-h">Built on the best textbooks</h2>
        <p className="lead">
          Every lesson is an original LearnFun explanation that follows these books&apos; topic order and points you to the matching chapter for deeper
          reading. Three of them are free to read online.
        </p>
        <div className="grid grid-3">
          {Object.values(BOOKS).map((b) => (
            <a key={b.id} className="link-card" href={b.url} target="_blank" rel="noopener noreferrer">
              <span className="row" style={{ gap: 6 }}>
                <span className={`chip ${b.freeOnline ? "chip-mint" : "chip-yellow"}`}>{b.freeOnline ? "Free online" : "Book"}</span>
              </span>
              <span className="t">{b.title}</span>
              <span className="muted" style={{ fontSize: "0.92rem" }}>{b.authors} · {b.publisher}</span>
              <span className="d">Covers: {b.covers}</span>
              <span className="arrow">Official page ↗</span>
            </a>
          ))}
        </div>
      </section>

      <div className="panel panel-ink">
        <h2 style={{ color: "var(--paper)" }}>Learn it with a teacher</h2>
        <p>Live small groups and 1:1 classes follow this curriculum in your time zone. Students get a login; teachers see every quiz answer.</p>
        <div className="row">
          <Link href="/live-classes" className="btn btn-yellow">How live classes work</Link>
          <Link href="/pricing" className="btn btn-mint">Prices in your currency</Link>
        </div>
      </div>
      <JsonLd data={ld} />
    </div>
  );
}
