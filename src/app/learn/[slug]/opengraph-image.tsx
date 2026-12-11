import { LABS, labBySlug } from "@/labs/registry";
import { OG_SIZE, ogCard } from "@/lib/ogCard";

export const alt = "LearnFun AI Lab interactive lab";
export const size = OG_SIZE;
export const contentType = "image/png";
export const generateStaticParams = () => LABS.map((l) => ({ slug: l.slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lab = labBySlug(slug);
  if (!lab) return ogCard({ eyebrow: "Lab", title: "LearnFun AI Lab", subtitle: "Interactive AI lessons" });
  return ogCard({ eyebrow: `Lab · ages ${lab.ages}`, title: lab.title, subtitle: lab.seoDescription, accent: "yellow", footer: "Play · practise · daily review" });
}
