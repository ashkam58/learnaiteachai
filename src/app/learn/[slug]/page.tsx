import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LABS, labBySlug, nextLab } from "@/labs/registry";
import { LessonPlayer } from "@/learn/LessonPlayer";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, site } from "@/lib/site";
import { generatorsFor } from "@/practice";
import { PyCode } from "@/components/PyCode";
import { TypePractice } from "@/components/TypePractice";

export const dynamicParams = false;

export function generateStaticParams() {
  return LABS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const lab = labBySlug(slug);
  if (!lab) return {};
  const url = `/learn/${lab.slug}`;
  return {
    title: lab.seoTitle,
    description: lab.seoDescription,
    alternates: { canonical: url },
    openGraph: { title: lab.seoTitle, description: lab.seoDescription, url, type: "article" },
    twitter: { title: lab.seoTitle, description: lab.seoDescription },
  };
}

export default async function LabPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lab = labBySlug(slug);
  if (!lab) notFound();
  const next = nextLab(lab.slug);
  const gens = generatorsFor(lab.slug);
  const levels = [1, 2, 3].map((lv) => gens.filter((g) => g.level === lv).length);

  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "Course",
      name: `${lab.title}: ${lab.bigIdea}`,
      description: lab.seoDescription,
      url: absoluteUrl(`/learn/${lab.slug}`),
      provider: { "@type": "Organization", name: site.brand, sameAs: site.mainWebsite },
      educationalLevel: `Ages ${lab.ages}`,
      isAccessibleForFree: true,
      inLanguage: "en",
      teaches: lab.objectives,
      offers: { "@type": "Offer", price: 0, priceCurrency: "INR", category: "Free" },
      hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: `PT${lab.minutes}M` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Learn", item: absoluteUrl("/learn") },
        { "@type": "ListItem", position: 3, name: lab.title, item: absoluteUrl(`/learn/${lab.slug}`) },
      ],
    },
  ];

  return (
    <>
      <LessonPlayer slug={lab.slug} />

      <article className="wrap section-tight hide-in-focus" aria-labelledby="about-lab">
        <nav aria-label="Breadcrumb" className="muted" style={{ fontSize: "0.95rem", marginBottom: 10 }}>
          <Link href="/">Home</Link> / <Link href="/learn">Learn</Link> / <span>{lab.title}</span>
        </nav>
        <div className="grid grid-2" style={{ alignItems: "start" }}>
          <div className="stack">
            <span className="eyebrow">Episode {lab.episode} · ages {lab.ages} · ~{lab.minutes} min</span>
            <h2 id="about-lab">
              {lab.title}: {lab.bigIdea}
            </h2>
            <p className="lead">{lab.summary}</p>
            <h3>What you will be able to do</h3>
            <ul>
              {lab.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
            <h3>How the lesson works</h3>
            <p>
              You play with the idea first, see it as a picture, and only then name it with maths. After the lab come three practice rounds
              with fresh numbers every time: a warm-up ({levels[0]} easy question types), a core round ({levels[1]} medium types) and a boss
              round ({levels[2]} hard types). Wrong answers get a hint, then a worked solution, and come back in your review a day later.
            </p>
          </div>
          <div className="stack">
            <div className="panel panel-yellow">
              <h3>Key words</h3>
              <dl style={{ margin: 0 }}>
                {lab.glossary.map((g) => (
                  <div key={g.term} style={{ marginBottom: 10 }}>
                    <dt style={{ fontWeight: 800 }}>{g.term}</dt>
                    <dd style={{ margin: 0 }}>{g.def}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        <section className="section-tight" aria-labelledby="eng-corner">
          <h2 id="eng-corner">Engineer&apos;s corner</h2>
          <p className="muted">For teens and adults: the same idea as maths and Python.</p>
          <p className="equation" style={{ whiteSpace: "normal" }}>{lab.formula}</p>
          <PyCode src={lab.code} />
          <div style={{ marginTop: 20 }}>
            <TypePractice id={`lab:${lab.slug}`} code={lab.code} title="Type the Engineer's corner code" />
          </div>
        </section>

        <section aria-labelledby="further">
          <h2 id="further">Go further (free)</h2>
          <div className="grid grid-3">
            {lab.furtherReading.map((r) => (
              <a key={r.url} className="link-card" href={r.url} target="_blank" rel="noopener noreferrer">
                <span className="t">{r.title}</span>
                <span className="d">{r.note}</span>
                <span className="arrow">Open ↗</span>
              </a>
            ))}
          </div>
          <div className="row" style={{ marginTop: 28 }}>
            {next && (
              <Link href={`/learn/${next.slug}`} className="btn btn-blue">
                Next episode: {next.title} →
              </Link>
            )}
            <Link href="/roadmap" className="btn">
              The full AI engineer roadmap
            </Link>
          </div>
        </section>
      </article>
      <JsonLd data={ld} />
    </>
  );
}
