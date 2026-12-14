import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ALL_LESSONS, BOOKS, lessonBySlug, lessonPath, lessonQuestions, neighbours, relatedLessons } from "@/content/curriculum";
import { labBySlug } from "@/labs/registry";
import { JsonLd } from "@/components/JsonLd";
import { Mascot } from "@/components/Mascot";
import { LessonQuiz } from "@/learn/LessonQuiz";
import { LessonWidget } from "@/widgets/LessonWidget";
import { Reveal } from "@/components/Reveal";
import { PyCode } from "@/components/PyCode";
import { TypePractice } from "@/components/TypePractice";
import { TeachRobo } from "@/components/TeachRobo";
import { CodeExercise } from "@/components/CodeExercise";
import { FabShy } from "@/components/FabShy";
import { exerciseFor } from "@/content/exercises";
import { teachPlan } from "@/content/teachback";
import { stepLessonFor, tracesFor } from "@/content/steps";
import { StepPlayer } from "@/learn/steps/StepPlayer";
import { Drill } from "@/learn/Drill";
import { CONCEPTS, GENERATORS } from "@/practice";
import { absoluteUrl, site } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return ALL_LESSONS.map(({ module, lesson }) => ({ module: module.slug, lesson: lesson.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ module: string; lesson: string }> }): Promise<Metadata> {
  const { module, lesson } = await params;
  const found = lessonBySlug(lesson);
  if (!found || found.module.slug !== module) return {};
  const title = `${found.lesson.title} (${found.module.title})`;
  return {
    title,
    description:
      found.module.coding === false
        ? `${found.lesson.summary} An interactive lesson with no coding: hands-on visuals, practice and a ${found.lesson.quiz.length}-question quiz.`
        : `${found.lesson.summary} A short lesson with a playground, a Python example, a coding exercise you run in your browser, and a ${found.lesson.quiz.length}-question quiz.`,
    alternates: { canonical: lessonPath(module, lesson) },
    openGraph: { title, description: found.lesson.summary, url: lessonPath(module, lesson), type: "article" },
  };
}

export default async function LessonPage({ params }: { params: Promise<{ module: string; lesson: string }> }) {
  const { module: moduleSlug, lesson: lessonSlug } = await params;
  const found = lessonBySlug(lessonSlug);
  if (!found || found.module.slug !== moduleSlug) notFound();
  const { module: m, lesson: l } = found;
  const { prev, next } = neighbours(l.slug);
  const lab = l.lab ? labBySlug(l.lab) : undefined;
  const index = m.lessons.findIndex((x) => x.slug === l.slug);
  const path = lessonPath(m.slug, l.slug);
  const ex = exerciseFor(l.slug);
  const steps = stepLessonFor(l.slug);
  const drillKinds = [...new Set(GENERATORS.filter((g) => g.lab === `lesson:${l.slug}`).map((g) => CONCEPTS[g.concept] ?? g.concept))];
  const journey: [string, string][] = [
    steps ? ["#learn", "Learn it"] : ["#play", "Play"],
    ["#ideas-h", steps ? "Cheat sheet" : "Key ideas"],
    ...(l.code ? ([["#code-h", "Example"], ["#type", "Type it"]] as [string, string][]) : []),
    ...(ex ? ([["#code-it", "Code it"]] as [string, string][]) : []),
    ...(drillKinds.length ? ([["#drill", "Drill"]] as [string, string][]) : []),
    ["#mistakes-h", "Mistakes"],
    ["#quiz", "Quiz"],
    ["#teach", "Teach Bit"],
  ];

  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: l.title,
      description: l.summary,
      url: absoluteUrl(path),
      learningResourceType: "Lesson",
      educationalLevel: `Ages ${m.ages}`,
      timeRequired: `PT${l.minutes}M`,
      inLanguage: "en",
      isAccessibleForFree: true,
      teaches: l.ideas.map((i) => i.h),
      isPartOf: { "@type": "Course", name: m.title, url: absoluteUrl(`/curriculum/${m.slug}`) },
      provider: { "@type": "Organization", name: site.brand, sameAs: site.mainWebsite },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Curriculum", item: absoluteUrl("/curriculum") },
        { "@type": "ListItem", position: 2, name: m.title, item: absoluteUrl(`/curriculum/${m.slug}`) },
        { "@type": "ListItem", position: 3, name: l.title, item: absoluteUrl(path) },
      ],
    },
  ];

  return (
    <article className="wrap section-tight" style={{ maxWidth: 980 }}>
      <nav aria-label="Breadcrumb" className="muted" style={{ fontSize: "0.95rem", marginBottom: 10 }}>
        <Link href="/curriculum">Curriculum</Link> / <Link href={`/curriculum/${m.slug}`}>Module {m.n}: {m.title}</Link> / <span>Lesson {index + 1}</span>
      </nav>
      <span className="eyebrow">Module {m.n} · lesson {index + 1} of {m.lessons.length} · ~{l.minutes} min</span>
      <h1 style={{ fontSize: "clamp(2rem,5vw,3.4rem)" }}>{l.title}</h1>
      <p className="lead">{l.summary}</p>
      <p className="teach-promise">
        <span aria-hidden>🎓</span>
        <span>
          <strong>Your mission:</strong> at the end you&apos;ll teach this to Bit, a beginner robot who makes mistakes on purpose. Read it as if you&apos;ll be the teacher. <a href="#teach">Go to Teach Bit</a>
        </span>
      </p>

      <nav aria-label="Lesson journey" className="row" style={{ gap: 6, margin: "6px 0 14px" }}>
        {journey.map(([href, label], i) => (
          <a key={href} href={href} className={`chip ${["chip-pink", "chip-blue", "chip-yellow", "chip-mint"][i % 4]}`} style={{ minHeight: 40, textDecoration: "none", color: "var(--ink)" }}>
            {i + 1} · {label}
          </a>
        ))}
      </nav>

      <div className="row" style={{ alignItems: "flex-end", flexWrap: "nowrap", margin: "18px 0 28px" }}>
        <p className="bubble step-say" style={{ flex: 1, margin: 0 }}>
          <strong>Why it matters: </strong>
          {l.why}
        </p>
        <span className="hide-mobile" aria-hidden>
          <Mascot mood="think" size={90} />
        </span>
      </div>

      {steps ? (
        <section id="learn" aria-label="Learn it step by step" style={{ marginBottom: 34 }}>
          <FabShy>
            <StepPlayer data={steps} traces={tracesFor(steps)} />
          </FabShy>
        </section>
      ) : (
        <section id="play" aria-labelledby="play-h" style={{ marginBottom: 34 }}>
          <h2 id="play-h" className="sr-only">Play first</h2>
          <LessonWidget slug={l.slug} />
        </section>
      )}

      <section aria-labelledby="ideas-h">
        <h2 id="ideas-h">{steps ? "Cheat sheet" : "Key ideas"}</h2>
        {steps && <p className="muted" style={{ marginTop: -6 }}>The whole lesson on one screen, for revision before a test or a class.</p>}
        <div className="grid grid-2">
          {l.ideas.map((idea, i) => (
            <Reveal key={idea.h} delay={i * 90}>
              <div className={`panel ${["panel-blue", "panel-yellow", "panel-mint", "panel-pink"][i % 4]}`} style={{ padding: 18, height: "100%" }}>
                <h3 style={{ fontSize: "1.15rem" }}>
                  <span className="chip" style={{ marginRight: 8 }}>{i + 1}</span>
                  {idea.h}
                </h3>
                <p style={{ margin: 0 }}>{idea.p}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {l.code && (
        <section aria-labelledby="code-h" className="section-tight">
          <h2 id="code-h">{l.code.title}</h2>
          <PyCode src={l.code.src} />
          {l.code.output && (
            <>
              <p style={{ fontWeight: 800, margin: "12px 0 6px" }}>Output</p>
              <pre className="q-code">{l.code.output}</pre>
            </>
          )}
          <p className="muted" style={{ fontSize: "0.92rem" }}>Every example on this site is run automatically to check that the output shown is what Python prints.</p>
          <div id="type" style={{ marginTop: 22 }}>
            <TypePractice id={`lesson:${l.slug}`} code={l.code.src} output={l.code.output} title="Type it yourself, then run it" />
          </div>
        </section>
      )}

      {ex && (
        <FabShy id="code-it" className="section-tight">
          <CodeExercise ex={ex} />
        </FabShy>
      )}

      {drillKinds.length > 0 && (
        <section id="drill" className="section-tight" aria-label="Drill">
          <FabShy>
            <Drill lesson={l.slug} kinds={drillKinds} />
          </FabShy>
        </section>
      )}

      <Reveal>
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <section className="panel panel-pink" aria-labelledby="mistakes-h">
          <h2 id="mistakes-h" style={{ fontSize: "1.3rem" }}>Common mistakes</h2>
          <ul style={{ margin: 0, paddingLeft: "1.2em" }}>{l.mistakes.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
        <section className="panel panel-mint" aria-labelledby="try-h">
          <h2 id="try-h" style={{ fontSize: "1.3rem" }}>Try it yourself</h2>
          <p style={{ margin: 0 }}>{l.tryIt}</p>
          {lab && (
            <p style={{ margin: "12px 0 0" }}>
              <strong>Interactive lab:</strong> <Link href={`/learn/${lab.slug}`}>{lab.title}</Link>, {lab.bigIdea.toLowerCase()}
            </p>
          )}
        </section>
      </div>
      </Reveal>

      <section id="quiz" className="section-tight" aria-labelledby="quiz-h">
        <h2 id="quiz-h" className="sr-only">Quiz</h2>
        <FabShy>
        <LessonQuiz slug={l.slug} path={path} questions={lessonQuestions(l)} next={next ? { title: next.lesson.title, href: lessonPath(next.module.slug, next.lesson.slug) } : undefined} />
        </FabShy>
      </section>

      <div id="teach" style={{ margin: "34px 0" }}>
        <TeachRobo slug={l.slug} title={l.title} plans={[0, 1, 2].map((r) => teachPlan(l, r))} url={absoluteUrl(path)} />
      </div>

      <aside className="panel panel-yellow ask-strip" aria-label="Ask a teacher">
        <p style={{ margin: 0 }}>
          <strong>Stuck, or made something you&apos;re proud of?</strong> Send your question or project to a LearnFun teacher.
        </p>
        <div className="row">
          {/* nofollow: these lead to forms that are kept out of search, so crawlers needn't fetch one per lesson. */}
          <Link className="btn btn-sm" href={`/ask?lesson=${l.slug}&kind=question`} rel="nofollow">Ask a question</Link>
          <Link className="btn btn-sm btn-mint" href={`/ask?lesson=${l.slug}&kind=project`} rel="nofollow">Share my work</Link>
        </div>
      </aside>

      <section aria-labelledby="read-h">
        <h2 id="read-h" style={{ fontSize: "1.4rem" }}>Read deeper</h2>
        <ul>
          {l.refs.map((r) => (
            <li key={r.book + r.where}>
              <a href={r.url ?? BOOKS[r.book].url} target="_blank" rel="noopener noreferrer">{BOOKS[r.book].title}</a> ({BOOKS[r.book].authors}{BOOKS[r.book].freeOnline ? ", free online" : ""}): {r.where}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="related-h" className="section-tight">
        <h2 id="related-h" style={{ fontSize: "1.4rem" }}>Related lessons</h2>
        <div className="grid grid-3">
          {relatedLessons(l.slug).map(({ module: rm, lesson: rl }) => (
            <Link key={rl.slug} href={lessonPath(rm.slug, rl.slug)} className="panel link-card" style={{ padding: 16 }}>
              <span className="muted" style={{ fontSize: "0.85rem", fontWeight: 700 }}>Module {rm.n} · {rl.minutes} min</span>
              <strong style={{ fontSize: "1.08rem" }}>{rl.title}</strong>
              <span style={{ fontSize: "0.92rem" }}>{rl.summary}</span>
            </Link>
          ))}
        </div>
        <p style={{ marginTop: 14 }}>
          <Link href={`${path}/teach`} rel="nofollow">Teacher? Printable 45-minute plan for this lesson</Link> ·{" "}
          {l.code && <><Link href={`/practice?snippet=${l.slug}`} rel="nofollow">Practise typing this lesson&apos;s code</Link> · </>}
          <Link href="/glossary">AI and Python glossary</Link>
        </p>
      </section>

      <nav className="row" aria-label="Lesson navigation" style={{ justifyContent: "space-between", marginTop: 28 }}>
        {prev ? (
          <Link href={lessonPath(prev.module.slug, prev.lesson.slug)} className="btn">← {prev.lesson.title}</Link>
        ) : (
          <span />
        )}
        {next && <Link href={lessonPath(next.module.slug, next.lesson.slug)} className="btn btn-blue">{next.lesson.title} →</Link>}
      </nav>
      <JsonLd data={ld} />
    </article>
  );
}
