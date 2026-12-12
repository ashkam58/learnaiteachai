import { LABS } from "@/labs/registry";
import { BOOKS, MODULES, lessonPath } from "@/content/curriculum";
import { absoluteUrl, site } from "@/lib/site";

export const dynamic = "force-static";

/** A plain-text map of the site for AI assistants and answer engines (https://llmstxt.org). */
export function GET() {
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description} Free to study; live classes worldwide. Part of LearnFun (${site.mainWebsite}).`,
    "",
    "Every lesson has an interactive playground, colour-coded Python that is run automatically to check its output, a typing trainer, a quiz and a teach-back step. Lessons are original and follow the topic order of well-known textbooks, citing the chapter to read next.",
    "",
    "## Start here",
    `- [Free daily practice](${absoluteUrl("/learn")}): play-first AI labs for ages 8+, no sign-up`,
    `- [Curriculum](${absoluteUrl("/curriculum")}): ${MODULES.length} modules from Python to machine learning`,
    `- [How to become an AI engineer](${absoluteUrl("/roadmap")}): staged roadmap and 12-month plan`,
    `- [Python typing practice](${absoluteUrl("/practice")}): type real code with visible indentation, then run it`,
    `- [AI and Python glossary](${absoluteUrl("/glossary")})`,
    `- [Free courses and books](${absoluteUrl("/resources")}) · [Projects by age](${absoluteUrl("/projects")})`,
    "",
    "## Labs (ages 8+)",
    ...LABS.map((l) => `- [${l.title}](${absoluteUrl(`/learn/${l.slug}`)}): ${l.seoDescription}`),
    "",
    ...MODULES.flatMap((m) => [
      `## Module ${m.n}: ${m.title} (ages ${m.ages})`,
      m.description,
      ...m.lessons.map((l) => `- [${l.title}](${absoluteUrl(lessonPath(m.slug, l.slug))}): ${l.summary}`),
      "",
    ]),
    "## Reference books the curriculum follows",
    ...Object.values(BOOKS).map((b) => `- ${b.title}, ${b.authors} (${b.publisher}): ${b.url}`),
    "",
    "## Live classes and contact",
    `- [Live classes](${absoluteUrl("/live-classes")}) · [Pricing](${absoluteUrl("/pricing")}) · [Contact](${absoluteUrl("/contact")})`,
    `- WhatsApp: ${site.whatsappDisplay} · Phone: ${site.phoneDisplay}`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
