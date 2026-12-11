import type { Metadata } from "next";
import Link from "next/link";
import { PracticePicker, type PickItem } from "@/components/PracticePicker";
import { ALL_LESSONS, lessonPath } from "@/content/curriculum";
import { TYPING_SNIPPETS } from "@/content/typing";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Python typing practice: learn Python by typing real code (kids to adults)",
  description:
    "Free Python typing practice with colour-coded code and visible indentation. Type real programs line by line, get instant feedback, build speed and accuracy, then run the code and see the output.",
  alternates: { canonical: "/practice" },
};

export default function PracticePage() {
  const levelName = { starter: "Warm-ups (ages 8+)", builder: "Warm-ups (ages 11+)", engineer: "Warm-ups (teens and adults)" };
  const items: PickItem[] = [
    ...TYPING_SNIPPETS.map((s) => ({ id: s.id, title: s.title, group: levelName[s.level], note: `Teaches ${s.teaches}.`, code: s.code, output: s.output })),
    ...ALL_LESSONS.filter((x) => x.lesson.code).map(({ module, lesson }) => ({
      id: lesson.slug,
      title: lesson.title,
      group: `Module ${module.n}`,
      note: `${module.title}: ${lesson.summary}`,
      code: lesson.code!.src,
      output: lesson.code!.output,
    })),
  ];
  const ld = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: "Python typing practice",
    description: "Type real Python programs with colour-coded syntax and visible indentation, then run them.",
    url: absoluteUrl("/practice"),
    learningResourceType: "Interactive exercise",
    isAccessibleForFree: true,
    educationalLevel: "Ages 8 to adult",
    provider: { "@type": "Organization", name: site.brand, sameAs: site.mainWebsite },
  };

  return (
    <div className="wrap section-tight">
      <span className="eyebrow">Type · see · run</span>
      <h1>Python typing practice</h1>
      <p className="lead">
        The fastest way to get comfortable with Python is to type it. Every character is checked as you go, colours show keywords, strings and numbers,
        and dots show exactly how many spaces each line is indented. Finish a program and press Run to see what it prints.
      </p>
      <div className="grid grid-3" style={{ margin: "18px 0 26px" }}>
        {[
          ["Indentation you can see", "Python uses indentation to group code. Untyped spaces show as dots, typed indentation glows, and Tab types 4 spaces."],
          ["Colours that teach", "Pink keywords (if, for, def), mint strings, yellow numbers, orange function names. Soon you read code at a glance."],
          ["Speed and accuracy", "Words per minute, accuracy and combos, with musical feedback. Missed keys never move on, so every line ends up right."],
        ].map(([h, p]) => (
          <div key={h} className="panel" style={{ padding: 16 }}>
            <h2 style={{ fontSize: "1.15rem" }}>{h}</h2>
            <p style={{ margin: 0 }}>{p}</p>
          </div>
        ))}
      </div>
      <PracticePicker items={items} />
      <section className="section-tight" aria-labelledby="all-h">
        <h2 id="all-h">Every lesson example</h2>
        <p className="muted">Each one is also inside its lesson, with an explanation, a playground and a quiz.</p>
        <ul className="row" style={{ listStyle: "none", padding: 0, gap: 8 }}>
          {ALL_LESSONS.filter((x) => x.lesson.code).map(({ module, lesson }) => (
            <li key={lesson.slug}>
              <Link href={lessonPath(module.slug, lesson.slug)} className="chip" style={{ minHeight: 40 }}>
                {lesson.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <JsonLd data={ld} />
    </div>
  );
}
