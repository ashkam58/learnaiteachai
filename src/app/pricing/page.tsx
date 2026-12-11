import type { Metadata } from "next";
import { PricingTable } from "@/components/PricingTable";
import { LIVE_CLASS_FLOW, PLANS } from "@/content/pricing";
import { FAQ } from "@/content/faq";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, site, whatsappLink, phoneLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Live AI classes and plans: free labs, Pro, small groups, 1:1 and AI engineer cohort",
  description:
    "Simple global pricing in your currency: free AI labs and lessons, Pro from US$9 a month, live small-group classes from about US$12 a class (₹375 in India), 1:1 classes and a 12-weekend AI engineer cohort. Free demo class.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "LearnFun AI Lab plans",
    itemListElement: PLANS.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Service",
        name: `LearnFun AI Lab: ${p.name}`,
        description: p.features.join(". "),
        provider: { "@type": "Organization", name: site.brand, url: site.mainWebsite },
        url: absoluteUrl("/pricing"),
        offers: { "@type": "Offer", price: p.price.USD, priceCurrency: "USD" },
      },
    })),
  };

  return (
    <div className="wrap section-tight">
      <span className="eyebrow">Plans and live classes</span>
      <h1>Learn free. Add a teacher when you want one.</h1>
      <p className="lead">
        Everything interactive on this site is free. Paid plans add people: a weekly clinic, live classes, project reviews and reports for parents.
      </p>
      <div style={{ marginTop: 26 }}>
        <PricingTable />
      </div>

      <section className="section-tight" aria-labelledby="class-flow">
        <h2 id="class-flow">What happens in a 60-minute live class</h2>
        <div className="comic-strip" style={{ marginTop: 28 }}>
          {LIVE_CLASS_FLOW.map((s, i) => (
            <div key={s.t} className={`panel ${["panel-yellow", "panel-blue", "panel-pink", "panel-mint", ""][i]}`}>
              <span className="num">{i + 1}</span>
              <h3 style={{ marginTop: 14 }}>{s.t}</h3>
              <p style={{ margin: 0 }}>{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section-tight faq" aria-labelledby="pricing-faq">
        <h2 id="pricing-faq">Questions</h2>
        {FAQ.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </section>

      <div className="panel panel-ink">
        <h2 style={{ color: "var(--paper)" }}>Talk to us</h2>
        <p>
          WhatsApp <a href={whatsappLink("Hi LearnFun! I have a question about AI class plans.")} target="_blank" rel="noopener noreferrer">{site.whatsappDisplay}</a> · Phone{" "}
          <a href={phoneLink}>{site.phoneDisplay}</a> · <a href={site.mainWebsite}>learnfun.in</a>
        </p>
      </div>
      <JsonLd data={ld} />
    </div>
  );
}
