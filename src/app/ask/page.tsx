import type { Metadata } from "next";
import Link from "next/link";
import { AskForm } from "@/components/AskForm";
import { Mascot } from "@/components/Mascot";
import { ALL_LESSONS } from "@/content/curriculum";
import { ASK_KIND_IDS, type AskKind } from "@/content/ask";
import { getUser } from "@/server/auth";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Ask a teacher or share your project",
  description: "Stuck on a lesson, or finished a project? Send it to a LearnFun teacher.",
  alternates: { canonical: "/ask" },
  robots: { index: false, follow: true },
};

export default async function AskPage({ searchParams }: { searchParams: Promise<{ lesson?: string; kind?: string }> }) {
  const sp = await searchParams;
  const user = await getUser();
  const lessons = ALL_LESSONS.map(({ module, lesson }) => ({ slug: lesson.slug, title: lesson.title, module: `M${module.n}` }));
  const defaultLesson = lessons.some((l) => l.slug === sp.lesson) ? sp.lesson : undefined;
  const defaultKind = ASK_KIND_IDS.includes(sp.kind as AskKind) ? (sp.kind as AskKind) : undefined;

  return (
    <div className="wrap section-tight" style={{ maxWidth: 900 }}>
      <div className="row" style={{ alignItems: "flex-end", flexWrap: "nowrap" }}>
        <div style={{ flex: 1 }}>
          <span className="eyebrow">A real teacher reads every message</span>
          <h1 style={{ fontSize: "clamp(2rem,5vw,3.2rem)" }}>Ask a teacher</h1>
          <p className="lead">Stuck on a lesson, got an error you can&apos;t fix, or built something you&apos;re proud of? Send it here.</p>
        </div>
        <span className="hide-mobile" aria-hidden>
          <Mascot mood="happy" size={110} />
        </span>
      </div>
      <AskForm lessons={lessons} defaultLesson={defaultLesson} defaultKind={defaultKind} signedInName={user?.role === "student" ? user.name : undefined} />
      <p className="muted" style={{ marginTop: 22 }}>
        In a hurry? WhatsApp us on <a href={whatsappLink("Hi LearnFun! I have a question.")} target="_blank" rel="noopener noreferrer">{site.whatsappDisplay}</a>. Or keep learning: <Link href="/curriculum">all lessons</Link>.
      </p>
    </div>
  );
}
