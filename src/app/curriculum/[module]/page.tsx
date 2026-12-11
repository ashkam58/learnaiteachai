import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BOOKS, MODULES, lessonPath, moduleBySlug } from "@/content/curriculum";
import { JsonLd } from "@/components/JsonLd";
import { LessonCheck } from "@/components/LessonCheck";
import { IconArrow } from "@/components/Icons";
import { absoluteUrl, site } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return MODULES.map((m) => ({ module: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ module: string }> }): Promise<Metadata> {
  const m = moduleBySlug((await params).module);
  if (!m) return {};
  return {
    title: m.seoTitle,
    description: m.description,
    alternates: { canonical: `/curriculum/${m.slug}` },
    openGraph: { title: m.seoTitle, description: m.description, url: `/curriculum/${m.slug}` },
  };
}

export default async function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  const m = moduleBySlug((await params).module);
  if (!m) notFound();
  const next = MODULES.find((x) => x.n === m.n + 1);
  const minutes = m.lessons.reduce((t, l) => t + l.minutes, 0);

  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "Course",
      name: m.title,
      description: m.description,
      url: absoluteUrl(`/curriculum/${m.slug}`),
      provider: { "@type": "Organization", name: site.brand, sameAs: site.mainWebsite },
      isAccessibleForFree: true,
      teaches: m.outcomes,
      educationalLevel: `Ages ${m.ages}`,
      offers: { "@type": "Offer", price: 0, priceCurrency: "USD", category: "Free" },
      hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: `PT${minutes}M` },
      syllabusSections: m.lessons.map((l) => ({ "@type": "Syllabus", name: l.title, description: l.summary, timeRequired: `PT${l.minutes}M` })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Curriculum", item: absoluteUrl("/curriculum") },
        { "@type": "ListItem", position: 2, name: m.title, item: absoluteUrl(`/curriculum/${m.slug}`) },
      ],
    },
  ];

  return (
    <div className="wrap section-tight">
      <nav aria-label="Breadcrumb" className="muted" style={{ fontSize: "0.95rem", marginBottom: 10 }}>
        <Link href="/curriculum">Curriculum</Link> / <span>Module {m.n}</span>
      </nav>
      <span className="eyebrow">Module {m.n} · ~{m.weeks} weeks · ages {m.ages}</span>
      <h1>{m.title}</h1>
      <p className="lead">{m.description}</p>

      <div className="grid grid-2" style={{ marginTop: 24, alignItems: "start" }}>
        <div className="panel panel-mint">
          <h2 style={{ fontSize: "1.3rem" }}>By the end you can</h2>
          <ul style={{ margin: 0, paddingLeft: "1.2em" }}>{m.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
        </div>
        <div className="panel panel-yellow">
          <h2 style={{ fontSize: "1.3rem" }}>Module project: {m.project.title}</h2>
          <p style={{ margin: 0 }}>{m.project.brief}</p>
        </div>
      </div>

      <section className="section-tight" aria-labelledby="lessons-h">
        <h2 id="lessons-h">Lessons</h2>
        <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 14 }}>
          {m.lessons.map((l, i) => (
            <li key={l.slug}>
              <Link href={lessonPath(m.slug, l.slug)} className="link-card" style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
                <span className="stage-n" style={{ width: 52, height: 52, fontSize: "1.5rem", flex: "none" }} aria-hidden>{i + 1}</span>
                <span style={{ display: "grid", gap: 4, flex: 1 }}>
                  <span className="t">{l.title}</span>
                  <span className="d">{l.summary}</span>
                  <span className="muted" style={{ fontSize: "0.88rem" }}>~{l.minutes} min · interactive playground · {l.quiz.length}-question quiz{l.lab ? " · plus a Season 1 lab" : ""}</span>
                </span>
                <LessonCheck slug={l.slug} />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="books-h">
        <h2 id="books-h" style={{ fontSize: "1.5rem" }}>Reference books for this module</h2>
        <ul>
          {m.books.map((b) => (
            <li key={b}>
              <a href={BOOKS[b].url} target="_blank" rel="noopener noreferrer">{BOOKS[b].title}</a> by {BOOKS[b].authors}
              {BOOKS[b].freeOnline ? " (free online)" : ""}
            </li>
          ))}
        </ul>
      </section>

      <div className="row" style={{ marginTop: 26 }}>
        <Link href={lessonPath(m.slug, m.lessons[0].slug)} className="btn btn-pink btn-lg">
          Start lesson 1 <IconArrow />
        </Link>
        {next && <Link href={`/curriculum/${next.slug}`} className="btn btn-lg">Next module: {next.title}</Link>}
      </div>
      <JsonLd data={ld} />
    </div>
  );
}
