import { ALL_LESSONS, lessonBySlug } from "@/content/curriculum";
import { OG_SIZE, ogCard } from "@/lib/ogCard";

export const alt = "LearnFun AI Lab lesson";
export const size = OG_SIZE;
export const contentType = "image/png";
export const generateStaticParams = () => ALL_LESSONS.map(({ module, lesson }) => ({ module: module.slug, lesson: lesson.slug }));

export default async function Image({ params }: { params: Promise<{ module: string; lesson: string }> }) {
  const { lesson: slug } = await params;
  const found = lessonBySlug(slug);
  if (!found) return ogCard({ eyebrow: "Lesson", title: "LearnFun AI Lab", subtitle: "Interactive AI lessons" });
  const { module, lesson } = found;
  return ogCard({
    eyebrow: `Module ${module.n} · ${lesson.minutes} min`,
    title: lesson.title,
    subtitle: lesson.summary,
    accent: module.accent,
    footer: module.title,
  });
}
