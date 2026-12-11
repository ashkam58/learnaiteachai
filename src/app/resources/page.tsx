import type { Metadata } from "next";
import Link from "next/link";
import { ResourceBrowser } from "@/components/ResourceBrowser";
import { RESOURCES } from "@/content/resources";

export const metadata: Metadata = {
  title: "Best free AI courses, books and tools for kids, teens and adults",
  description:
    "A hand-picked, link-checked library of the best free AI courses (fast.ai, Karpathy, Hugging Face, Stanford, Harvard CS50), books and playful tools for every age, plus which paid books are worth it.",
  alternates: { canonical: "/resources" },
};

export default function ResourcesPage() {
  const free = RESOURCES.filter((r) => r.free).length;
  return (
    <div className="wrap section-tight">
      <span className="eyebrow">Links checked 11 Dec 2026</span>
      <h1>Free AI courses, books and tools</h1>
      <p className="lead">
        {RESOURCES.length} resources we would give our own students, {free} of them free. Filter by age and type. Not sure where to start? Follow
        the <Link href="/roadmap">AI engineer roadmap</Link>, or begin with our <Link href="/learn">interactive labs</Link>.
      </p>
      <div style={{ marginTop: 24 }}>
        <ResourceBrowser />
      </div>
      <div className="panel panel-yellow" style={{ marginTop: 36 }}>
        <h2 style={{ fontSize: "1.4rem" }}>Our advice on books</h2>
        <p style={{ margin: 0 }}>
          For ages 8–12, hands-on tools beat books: start with Teachable Machine and Quick, Draw!. Teens who like reading will enjoy Janelle
          Shane&apos;s funny book on AI mistakes. Adults: read one free textbook (Understanding Deep Learning or ISL) alongside a course, and buy
          Chip Huyen&apos;s <em>AI Engineering</em> once you start building apps on top of models.
        </p>
      </div>
    </div>
  );
}
