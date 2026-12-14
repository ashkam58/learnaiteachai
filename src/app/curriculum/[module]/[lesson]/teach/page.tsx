import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ALL_LESSONS, BOOKS, lessonBySlug, lessonPath } from "@/content/curriculum";
import { teachPlan } from "@/content/teachback";
import { PrintButton } from "@/components/PrintButton";
import { PyCode } from "@/components/PyCode";
import { whatsappLink } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => ALL_LESSONS.map(({ module, lesson }) => ({ module: module.slug, lesson: lesson.slug }));

export async function generateMetadata({ params }: { params: Promise<{ module: string; lesson: string }> }): Promise<Metadata> {
  const { lesson } = await params;
  const found = lessonBySlug(lesson);
  if (!found) return {};
  return {
    title: `Teach “${found.lesson.title}”: 45-minute lesson plan`,
    description: `A printable 45-minute plan for teaching ${found.lesson.title}: objectives, timings, misconceptions, a pair teach-back and an exit ticket with answers.`,
    // The plan is built from the lesson itself, so the lesson is the page search engines should index.
    // noindex alone says that: a canonical pointing at the lesson as well would be a mixed signal.
    robots: { index: false, follow: true },
  };
}

const letter = (i: number) => String.fromCharCode(65 + i);

export default async function TeachKitPage({ params }: { params: Promise<{ module: string; lesson: string }> }) {
  const { module: moduleSlug, lesson: lessonSlug } = await params;
  const found = lessonBySlug(lessonSlug);
  if (!found || found.module.slug !== moduleSlug) notFound();
  const { module: m, lesson: l } = found;
  const path = lessonPath(m.slug, l.slug);
  const plan = teachPlan(l, 0);
  const planted = [0, 1, 2].flatMap((r) => teachPlan(l, r).lines.filter((x) => !x.correct));
  const misconceptions = planted.filter((x, i) => planted.findIndex((y) => y.says === x.says) === i).slice(0, 4);
  const exit = l.quiz.filter((q) => !q.order).slice(0, 3);
  const answerOf = (q: (typeof l.quiz)[number]) => (q.options ? q.options[0] : q.order ? q.order.join(" → ") : `${q.answer}${q.unit ? ` ${q.unit}` : ""}`);

  const blocks: { t: string; min: number; title: string; body: React.ReactNode }[] = [
    {
      t: "Hook",
      min: 5,
      title: "Why it matters",
      body: (
        <>
          <p>Open with why it matters: <em>“{l.why}”</em> Then ask: where have you seen this, or where could it help you? Take two or three answers before explaining anything.</p>
          <p className="muted">Then tell them the mission: by the end, each of them will teach this to a partner (and to Bit, the beginner robot, on the site).</p>
        </>
      ),
    },
    {
      t: "I do",
      min: 10,
      title: "Explain the key ideas",
      body: (
        <ol>
          {l.ideas.map((i) => (
            <li key={i.h}>
              <strong>{i.h}.</strong> {i.p}
            </li>
          ))}
        </ol>
      ),
    },
    {
      t: "We do",
      min: 10,
      title: "Play together",
      body: (
        <p>
          Put the lesson&apos;s playground on the projector (<Link href={`${path}#play`}>{l.title} → Play</Link>) and beat its challenge together. Before each move, ask students to predict what will happen.
        </p>
      ),
    },
    {
      t: "You do",
      min: 10,
      title: "Try it",
      body: (
        <>
          <p>{l.tryIt}</p>
          {l.code && (
            <>
              <p className="muted">Starter code (verified: it prints the output below). Students can type it in the site&apos;s typing trainer first.</p>
              <PyCode src={l.code.src} lineNumbers={false} />
              {l.code.output && <pre className="q-code">{l.code.output}</pre>}
            </>
          )}
        </>
      ),
    },
    {
      t: "Teach back",
      min: 5,
      title: "Pairs teach each other",
      body: (
        <>
          <p>Partner A explains the lesson to partner B in three sentences, without notes. B ticks each key idea they hear, then they swap.</p>
          <p>
            <strong>Checklist:</strong> {plan.keywords.map((k) => `☐ ${k.word}`).join("   ")}
          </p>
        </>
      ),
    },
    {
      t: "Exit ticket",
      min: 5,
      title: "Three quick questions",
      body: (
        <ol>
          {exit.map((q) => (
            <li key={q.q}>
              {q.q}
              {q.code && <pre className="code-block" style={{ margin: "6px 0" }}><code>{q.code}</code></pre>}
              {q.options && (
                <span className="kit-options">
                  {[...q.options].sort().map((o, i) => (
                    <span key={o}>{letter(i)}. {o}</span>
                  ))}
                </span>
              )}
            </li>
          ))}
        </ol>
      ),
    },
  ];

  return (
    <article className="wrap section-tight teach-kit" style={{ maxWidth: 900 }}>
      <nav aria-label="Breadcrumb" className="muted no-print" style={{ fontSize: "0.95rem", marginBottom: 10 }}>
        <Link href="/curriculum">Curriculum</Link> / <Link href={`/curriculum/${m.slug}`}>Module {m.n}</Link> / <Link href={path}>{l.title}</Link> / <span>Teach it</span>
      </nav>
      <span className="eyebrow">Teach-in-a-box · 45 minutes · ages {m.ages}</span>
      <h1 style={{ fontSize: "clamp(1.9rem,4.5vw,3rem)" }}>Teach: {l.title}</h1>
      <p className="lead">{l.summary}</p>
      <div className="row no-print" style={{ margin: "8px 0 22px" }}>
        <PrintButton />
        <Link href={path} className="btn">Open the student lesson</Link>
        <a className="btn btn-mint" href={whatsappLink(`Hi LearnFun! I'm a teacher and would like help teaching "${l.title}" to my class.`)} target="_blank" rel="noopener noreferrer">
          Ask us about classroom support
        </a>
      </div>

      <section className="panel kit-box">
        <h2>Learning objectives</h2>
        <p>By the end, students can explain:</p>
        <ul>
          {l.ideas.map((i) => (
            <li key={i.h}>{i.h.replace(/\.$/, "")}</li>
          ))}
        </ul>
        <p className="muted" style={{ margin: 0 }}>You need: a projector or one device per pair for the playground; paper for the exit ticket. Before class, try the lesson yourself (about {l.minutes} minutes).</p>
      </section>

      <section aria-labelledby="flow-h">
        <h2 id="flow-h">Lesson flow</h2>
        <ol className="kit-flow">
          {blocks.map((b) => (
            <li key={b.t} className="panel">
              <div className="kit-time">
                <strong>{b.t}</strong>
                <span>{b.min} min</span>
              </div>
              <div>
                <h3 style={{ marginTop: 0 }}>{b.title}</h3>
                {b.body}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="panel kit-box" aria-labelledby="mis-h">
        <h2 id="mis-h">Misconceptions to listen for</h2>
        <ul>
          {l.mistakes.map((x) => (
            <li key={x}>{x}</li>
          ))}
          {misconceptions.map((x) => (
            <li key={x.says}>
              For <em>“{x.asked}”</em> a student may answer <em>“{x.says}”</em>. Correct: <strong>{x.fixes![0]}</strong>. {x.why}
            </li>
          ))}
        </ul>
      </section>

      <section className="panel kit-box kit-answers" aria-labelledby="ans-h">
        <h2 id="ans-h">Answer key (teacher only)</h2>
        <ol>
          {l.quiz.map((q) => (
            <li key={q.q}>
              <span>{q.q}</span> <strong>{answerOf(q)}</strong>
              <br />
              <span className="muted">{q.why}</span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="deeper-h">
        <h2 id="deeper-h" style={{ fontSize: "1.3rem" }}>Read deeper (for you)</h2>
        <ul>
          {l.refs.map((r) => (
            <li key={r.book + r.where}>
              {BOOKS[r.book].title} ({BOOKS[r.book].authors}): {r.where}
            </li>
          ))}
        </ul>
        <p className="muted" style={{ fontSize: "0.9rem" }}>The books are referenced for further reading, not reproduced.</p>
      </section>
    </article>
  );
}
