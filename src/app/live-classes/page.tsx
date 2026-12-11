import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Mascot } from "@/components/Mascot";
import { IconWhatsApp } from "@/components/Icons";
import { PerClassFrom } from "@/components/PricingTable";
import { MODULES, TRACKS } from "@/content/curriculum";
import { LIVE_CLASS_FLOW, PLANS } from "@/content/pricing";
import { absoluteUrl, phoneLink, site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Live online AI, Python and coding classes for kids, teens and adults (worldwide)",
  description:
    "Small-group and 1:1 live classes in AI, Python, algorithms, data science and machine learning, scheduled in your time zone for families in the US, UK, Canada, Europe, Australia, the Gulf and India. Free demo class.",
  alternates: { canonical: "/live-classes" },
};

const REGIONS = [
  { r: "Americas", z: "US Pacific, Mountain, Central and Eastern; Canada" },
  { r: "UK and Europe", z: "London, Dublin, Paris, Berlin, Madrid" },
  { r: "Middle East and Africa", z: "Dubai, Riyadh, Lagos, Nairobi" },
  { r: "South Asia", z: "India, Nepal, Bangladesh" },
  { r: "Asia-Pacific", z: "Singapore, Hong Kong, Tokyo, Sydney, Auckland" },
];

const FAQ = [
  { q: "How do you handle time zones?", a: "Each batch is scheduled in one time zone, and every student's page shows the next class in their own local time. 1:1 classes are booked at a time that suits you." },
  { q: "Which language are classes in?", a: "English. Teachers speak clearly and slowly for younger learners, and everything is shown on screen as well as said." },
  { q: "What does my child need?", a: "A laptop or tablet with a modern browser, a stable internet connection and headphones. Python is set up together in the first coding class (older tracks only)." },
  { q: "How do I pay?", a: "Prices are shown in your currency on the pricing page. After the free demo we share a secure payment link for your plan." },
  { q: "What will I see as a parent?", a: "Your child gets their own login. Their teacher sees every quiz answer, hint and lesson completed, and you receive a monthly progress report." },
  { q: "Can adults join?", a: "Yes. Adults take 1:1 classes or the 12-weekend AI Engineer cohort, which follows all six curriculum modules and ends with a portfolio." },
];

export default function LiveClassesPage() {
  const group = PLANS.find((p) => p.id === "group")!;
  const ld = [
    ...TRACKS.map((t) => ({
      "@context": "https://schema.org",
      "@type": "Course",
      name: `${t.title}: live online classes`,
      description: t.description,
      url: absoluteUrl("/live-classes"),
      educationalLevel: `Ages ${t.ages}`,
      provider: { "@type": "Organization", name: site.brand, sameAs: site.mainWebsite },
      offers: { "@type": "Offer", price: group.price.USD, priceCurrency: "USD", category: "Subscription" },
      hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: "PT2H/P1W" },
    })),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <div className="wrap section-tight">
      <div className="grid grid-2" style={{ alignItems: "center" }}>
        <div>
          <span className="eyebrow">Live online classes · worldwide</span>
          <h1>Live AI and coding classes, in your time zone</h1>
          <p className="lead">
            Small groups of at most six, or 1:1. Kids play with AI labs, teens learn Python and data science, adults train to become AI engineers. Every
            lesson ends with a quiz your teacher can see.
          </p>
          <p className="big-number" style={{ fontSize: "clamp(2.2rem,6vw,3.6rem)", margin: "10px 0" }}>
            from <PerClassFrom /> a class
          </p>
          <div className="row">
            <a className="btn btn-mint btn-lg" href={whatsappLink("Hi LearnFun! I'd like to book a free live demo class. Learner's age and city:")} target="_blank" rel="noopener noreferrer">
              <IconWhatsApp size={22} /> Book a free demo
            </a>
            <Link href="/pricing" className="btn btn-lg">All plans and prices</Link>
          </div>
        </div>
        <div className="panel panel-blue halftone" style={{ display: "grid", justifyItems: "center", gap: 12 }}>
          <Mascot mood="wow" size={140} />
          <p className="bubble">Every student gets a login, a learning path and quizzes. Teachers see every answer.</p>
        </div>
      </div>

      <section className="section-tight" aria-labelledby="tracks-h">
        <h2 id="tracks-h">What we teach</h2>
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
        <p style={{ marginTop: 16 }}>
          The older tracks follow our <Link href="/curriculum">six-module curriculum</Link>: {MODULES.map((m) => m.title).join(", ")}.
        </p>
      </section>

      <section className="section-tight" aria-labelledby="how-h">
        <h2 id="how-h">How a 60-minute class runs</h2>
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

      <section className="section-tight" aria-labelledby="tz-h">
        <h2 id="tz-h">Families in every time zone</h2>
        <p className="lead">Batches are scheduled around the learners in them. Tell us your city when you book the demo.</p>
        <div className="grid grid-3">
          {REGIONS.map((r) => (
            <div key={r.r} className="panel" style={{ padding: 18 }}>
              <h3 style={{ fontSize: "1.15rem" }}>{r.r}</h3>
              <p style={{ margin: 0 }} className="muted">{r.z}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section-tight" aria-labelledby="track-h">
        <h2 id="track-h">What students and parents get</h2>
        <div className="grid grid-2">
          <ul className="panel panel-yellow" style={{ margin: 0, paddingLeft: "2.2em" }}>
            <li>A personal login with their learning path and next lesson</li>
            <li>The next live class shown in their local time, with the join link</li>
            <li>A quiz after every lesson, with hints and worked solutions</li>
            <li>Spaced review that brings back missed ideas</li>
          </ul>
          <ul className="panel panel-mint" style={{ margin: 0, paddingLeft: "2.2em" }}>
            <li>Teachers see every answer, hint and time spent</li>
            <li>Ideas mastered and ideas that need revision, per student</li>
            <li>A monthly progress report for parents</li>
            <li>Projects every month, from Scratch-style games to deployed ML models</li>
          </ul>
        </div>
      </section>

      <section className="section-tight faq" aria-labelledby="faq-h">
        <h2 id="faq-h">Questions from families abroad</h2>
        {FAQ.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </section>

      <div className="panel panel-ink">
        <h2 style={{ color: "var(--paper)" }}>Book a free demo class</h2>
        <p>
          WhatsApp <a href={whatsappLink("Hi LearnFun! I'd like to book a free live demo class.")} target="_blank" rel="noopener noreferrer">{site.whatsappDisplay}</a> · Phone{" "}
          <a href={phoneLink}>{site.phoneDisplay}</a> · <a href={site.mainWebsite}>learnfun.in</a>
        </p>
      </div>
      <JsonLd data={ld} />
    </div>
  );
}
