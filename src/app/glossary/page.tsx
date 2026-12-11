import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { allTerms, glossaryId } from "@/content/glossary";
import { absoluteUrl, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "AI and Python glossary: machine learning terms explained simply",
  description:
    "Plain-English definitions of AI, machine learning, data science and Python terms, from variables and recursion to backpropagation, TF-IDF and cross-validation. Each term links to an interactive lesson.",
  alternates: { canonical: "/glossary" },
};

export default function GlossaryPage() {
  const terms = allTerms();
  const letters = [...new Set(terms.map((t) => t.term[0].toUpperCase()))];
  const ld = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    name: "LearnFun AI and Python glossary",
    url: absoluteUrl("/glossary"),
    publisher: { "@type": "Organization", name: site.brand, sameAs: site.mainWebsite },
    hasDefinedTerm: terms.map((t) => ({
      "@type": "DefinedTerm",
      name: t.term,
      description: t.def,
      url: absoluteUrl(`/glossary#${glossaryId(t.term)}`),
    })),
  };
  return (
    <div className="wrap section-tight">
      <span className="eyebrow">{terms.length} terms · plain English</span>
      <h1>AI and Python glossary</h1>
      <p className="lead">
        Every word you meet in our labs and lessons, explained in one or two sentences. Tap a term&apos;s lesson link to see it in action and try it yourself.
      </p>
      <nav aria-label="Jump to letter" className="row" style={{ gap: 6, margin: "18px 0 26px" }}>
        {letters.map((l) => (
          <a key={l} href={`#letter-${l}`} className="chip" style={{ minWidth: 40, minHeight: 40, justifyContent: "center" }}>
            {l}
          </a>
        ))}
      </nav>
      {letters.map((l) => (
        <section key={l} id={`letter-${l}`} aria-labelledby={`h-${l}`} style={{ marginBottom: 26 }}>
          <h2 id={`h-${l}`} className="display" style={{ fontSize: "2.2rem" }}>{l}</h2>
          <dl className="glossary-list">
            {terms
              .filter((t) => t.term[0].toUpperCase() === l)
              .map((t) => (
                <div key={t.term} id={glossaryId(t.term)} className="panel" style={{ padding: "14px 16px" }}>
                  <dt style={{ fontWeight: 900, fontSize: "1.1rem" }}>{t.term}</dt>
                  <dd style={{ margin: "4px 0 6px" }}>{t.def}</dd>
                  <dd style={{ margin: 0 }}>
                    <Link href={t.href} style={{ fontWeight: 700 }}>Learn it: {t.where} →</Link>
                  </dd>
                </div>
              ))}
          </dl>
        </section>
      ))}
      <JsonLd data={ld} />
    </div>
  );
}
