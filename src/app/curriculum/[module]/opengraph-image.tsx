import { MODULES, moduleBySlug } from "@/content/curriculum";
import { OG_SIZE, ogCard } from "@/lib/ogCard";

export const alt = "LearnFun AI Lab curriculum module";
export const size = OG_SIZE;
export const contentType = "image/png";
export const generateStaticParams = () => MODULES.map((m) => ({ module: m.slug }));

export default async function Image({ params }: { params: Promise<{ module: string }> }) {
  const { module: slug } = await params;
  const m = moduleBySlug(slug);
  if (!m) return ogCard({ eyebrow: "Curriculum", title: "LearnFun AI Lab", subtitle: "Interactive AI lessons" });
  return ogCard({ eyebrow: `Module ${m.n} · ${m.lessons.length} lessons`, title: m.title, subtitle: m.description, accent: m.accent, footer: `Ages ${m.ages} · about ${m.weeks} weeks` });
}
