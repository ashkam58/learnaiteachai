import type { Metadata } from "next";
import Link from "next/link";
import { HeroToy } from "@/components/HeroToy";
import { LabTiles } from "@/components/LabTiles";
import { Mascot } from "@/components/Mascot";
import { JsonLd } from "@/components/JsonLd";
import { IconArrow, IconWhatsApp } from "@/components/Icons";
import { FAQ } from "@/content/faq";
import { PLANS } from "@/content/pricing";
import { PerClassFrom } from "@/components/PricingTable";
import { ALL_LESSONS, MODULES, TOTAL_QUIZ_QUESTIONS } from "@/content/curriculum";
import { RESOURCES } from "@/content/resources";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "LearnFun AI Lab: learn AI by playing with it (free, ages 8 to adult)" },
  description:
    "Interactive, musical AI lessons for kids, teens and adults, plus a free book-aligned curriculum from Python to machine learning with quizzes. Learn 10 minutes a day or join live classes in your time zone, worldwide.",
  alternates: { canonical: "/" },
};

const PATHS = [
  {
    lens: "explorer",
    name: "Explorers",
    ages: "Ages 8–12",
    color: "panel-yellow",
    text: "Sort, drag and paint their way into how AI works. Mostly easy and medium rounds, no typing walls.",
    points: ["What data and labels are", "How a robot finds a rule", "How computers see pictures"],
  },
  {
    lens: "builder",
    name: "Builders",
    ages: "Ages 13–17",
    color: "panel-blue",
    text: "The same labs with the maths switched on: weighted sums, slopes, probabilities. Harder boss rounds and Python.",
    points: ["Neurons and gradient descent", "How ChatGPT-style models read and write", "Real projects for school and portfolios"],
  },
  {
    lens: "engineer",
    name: "Engineers",
    ages: "18+, college, career switch",
    color: "panel-mint",
    text: "Build intuition fast, then follow a step-by-step roadmap of free courses, books and portfolio projects.",
    points: ["A 9-stage AI engineer roadmap", "The best free courses and books", "A live 12-weekend cohort"],
  },
];

export default function Home() {
  const group = PLANS.find((p) => p.id === "group")!;
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="rise">
            <span className="eyebrow">Free daily AI lessons · ages 8 to adult</span>
            <h1>
              Learn AI by <span className="pop-word">playing</span> with it.
            </h1>
            <p className="lead">
              Bite-size labs where you drag, build and <em>hear</em> how machines learn. Ten minutes a day, from “what is data?” all the way
              to building your own language model.
            </p>
            <div className="row" style={{ marginTop: 22 }}>
              <Link href="/learn" className="btn btn-pink btn-lg">
                Start today&apos;s lesson <IconArrow />
              </Link>
              <a className="btn btn-lg" href={whatsappLink("Hi LearnFun! I'd like to book a free AI demo class.")} target="_blank" rel="noopener noreferrer">
                <IconWhatsApp size={22} /> Book a free live demo
              </a>
            </div>
            <div className="trust-row">
              <span>No sign-up needed</span>
              <span>Works on phones</span>
              <span>Music on, or off</span>
              <span>Parent dashboard</span>
            </div>
          </div>
          <div className="rise" style={{ animationDelay: "0.12s" }}>
            <HeroToy />
          </div>
        </div>
      </section>

      <section className="section-tight" aria-labelledby="daily">
        <div className="wrap">
          <h2 id="daily">A day at the AI Lab</h2>
          <p className="lead">The same short, satisfying loop every day, so learning becomes a habit.</p>
          <div className="comic-strip" style={{ marginTop: 30 }}>
            {[
              { t: "Question of the Day", d: "One question, the same for everyone today. Compare answers at dinner.", c: "panel-yellow" },
              { t: "Play the lab", d: "Move sliders, drag words, paint pixels. Predict first, then see what happens.", c: "panel-blue" },
              { t: "Three rounds", d: "Warm-up, core and a boss round. New numbers every time, hints when stuck.", c: "panel-pink" },
              { t: "Keep the streak", d: "Missed ideas come back after 1, 3 and 7 days. Stars, XP and music mark progress.", c: "panel-mint" },
            ].map((s, i) => (
              <div key={s.t} className={`panel ${s.c}`}>
                <span className="num">{i + 1}</span>
                <h3 style={{ marginTop: 14 }}>{s.t}</h3>
                <p style={{ margin: 0 }}>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="paths">
        <div className="wrap">
          <span className="eyebrow">One lab, three depths</span>
          <h2 id="paths">Pick who is learning</h2>
          <p className="lead">Low floor, high ceiling: an 8-year-old and an engineer can open the same lab. The practice and the maths adapt.</p>
          <div className="grid grid-3" style={{ marginTop: 26 }}>
            {PATHS.map((p) => (
              <div key={p.lens} className={`panel ${p.color}`} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <span className="chip">{p.ages}</span>
                <h3 style={{ margin: 0, fontSize: "1.7rem" }}>{p.name}</h3>
                <p style={{ margin: 0 }}>{p.text}</p>
                <ul style={{ margin: 0, paddingLeft: "1.2em" }}>
                  {p.points.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <Link href={`/learn?lens=${p.lens}`} className="btn" style={{ marginTop: "auto" }}>
                  Start as {p.name.slice(0, -1)} <IconArrow size={20} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-tight" aria-labelledby="season1">
        <div className="wrap">
          <span className="eyebrow">Season 1 · free</span>
          <h2 id="season1">How machines learn, in seven episodes</h2>
          <p className="lead">Data → neurons → learning → vision → language. Each episode builds on the last.</p>
          <div style={{ marginTop: 26 }}>
            <LabTiles />
          </div>
        </div>
      </section>

      <section className="section-tight" aria-labelledby="curr">
        <div className="wrap">
          <span className="eyebrow">Free structured curriculum</span>
          <h2 id="curr">Then go deeper: Python to machine learning</h2>
          <p className="lead">
            {MODULES.length} modules, {ALL_LESSONS.length} short lessons and {TOTAL_QUIZ_QUESTIONS} quiz questions that follow the topic order of the best
            textbooks, with every code example tested.
          </p>
          <div className="grid grid-3" style={{ marginTop: 22 }}>
            {MODULES.map((m) => (
              <Link key={m.slug} href={`/curriculum/${m.slug}`} className="tile" data-accent={m.accent}>
                <span className="ep">MODULE {m.n}</span>
                <h3>{m.title}</h3>
                <p>{m.short}</p>
                <div className="meta">
                  <span className="chip">{m.lessons.length} lessons</span>
                  <span className="chip">~{m.weeks} weeks</span>
                </div>
              </Link>
            ))}
          </div>
          <div className="row" style={{ marginTop: 26 }}>
            <Link href="/curriculum" className="btn btn-blue btn-lg">See the full curriculum</Link>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="method">
        <div className="wrap grid grid-2" style={{ alignItems: "center" }}>
          <div>
            <span className="eyebrow">For parents and teachers</span>
            <h2 id="method">Understanding first. Formulas last.</h2>
            <p className="lead">Every lesson follows the same proven path, so children build real understanding instead of memorising words like “neural network”.</p>
            <ul className="stack" style={{ paddingLeft: "1.2em" }}>
              <li><strong>Concrete → pictorial → abstract.</strong> Move it, see it, then name it.</li>
              <li><strong>I do → we do → you do.</strong> A slow-motion demo, a guided try, then independent practice.</li>
              <li><strong>Step-by-step checking.</strong> Multi-step questions check each step, so we know exactly where thinking went off track.</li>
              <li><strong>Mistakes are information.</strong> Friendly nudges, then a worked solution, then the idea returns in review.</li>
              <li><strong>You see the thinking.</strong> The parent dashboard shows answers, hints, time, mastered ideas and common mistakes, not just a score.</li>
            </ul>
            <div className="row" style={{ marginTop: 16 }}>
              <Link href="/about" className="btn">How we teach</Link>
              <Link href="/dashboard" className="btn btn-yellow">See the parent dashboard</Link>
            </div>
          </div>
          <div className="panel panel-blue halftone" style={{ display: "grid", justifyItems: "center", gap: 12, textAlign: "center" }}>
            <Mascot mood="think" size={130} />
            <div className="bubble" style={{ maxWidth: 420 }}>
              “Interesting! Let&apos;s investigate.” is what Pixel says when an answer is wrong. Then it points at the exact step to look at again.
            </div>
          </div>
        </div>
      </section>

      <section className="section-tight" aria-labelledby="live">
        <div className="wrap">
          <div className="panel panel-ink" style={{ display: "grid", gap: 18 }}>
            <div className="grid grid-2" style={{ alignItems: "center" }}>
              <div>
                <span className="eyebrow" style={{ color: "var(--ink)" }}>Live classes · worldwide</span>
                <h2 id="live" style={{ color: "var(--paper)" }}>Want a teacher in the loop?</h2>
                <p style={{ fontSize: "1.15rem" }}>
                  Small live groups of at most six, 1:1 classes, or a 12-weekend AI Engineer cohort for adults. Every live plan starts with a free demo.
                </p>
              </div>
              <div style={{ textAlign: "center" }}>
                <p className="display" style={{ fontSize: "clamp(3rem,8vw,5rem)", margin: 0, color: "var(--yellow)" }}>
                  <PerClassFrom />
                </p>
                <p style={{ margin: 0, fontWeight: 700 }}>per live class in a small group (8 a month)</p>
              </div>
            </div>
            <div className="row">
              <Link href="/live-classes" className="btn btn-yellow btn-lg">How live classes work</Link>
              <Link href="/pricing" className="btn btn-lg">Prices in your currency</Link>
              <a className="btn btn-mint btn-lg" href={whatsappLink(group.whatsapp)} target="_blank" rel="noopener noreferrer">
                <IconWhatsApp size={22} /> Book a free demo
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="free">
        <div className="wrap grid grid-2" style={{ alignItems: "start" }}>
          <div>
            <span className="eyebrow">Want to work in AI?</span>
            <h2 id="free">The free AI engineer roadmap</h2>
            <p className="lead">
              Nine stages from curiosity to your first role, with the best free courses (fast.ai, Karpathy, Hugging Face, Stanford, Harvard CS50), the
              books worth buying, and a portfolio project at every stage.
            </p>
            <div className="row">
              <Link href="/roadmap" className="btn btn-blue">Open the roadmap</Link>
              <Link href="/resources" className="btn">Browse {RESOURCES.length} hand-picked resources</Link>
              <Link href="/projects" className="btn">Project ideas by age</Link>
            </div>
          </div>
          <div className="faq" aria-labelledby="faq-h">
            <h2 id="faq-h" style={{ fontSize: "1.6rem" }}>Parents ask</h2>
            {FAQ.slice(0, 6).map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <JsonLd data={faqLd} />
    </>
  );
}
