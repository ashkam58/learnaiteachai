import type { MetadataRoute } from "next";
import { LABS } from "@/labs/registry";
import { ALL_LESSONS, MODULES, lessonPath } from "@/content/curriculum";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: { path: string; priority: number; freq: "daily" | "weekly" | "monthly" }[] = [
    { path: "/", priority: 1, freq: "weekly" },
    { path: "/learn", priority: 0.9, freq: "daily" },
    { path: "/curriculum", priority: 0.9, freq: "weekly" },
    { path: "/live-classes", priority: 0.9, freq: "monthly" },
    { path: "/roadmap", priority: 0.9, freq: "monthly" },
    { path: "/roadmap/books", priority: 0.7, freq: "monthly" },
    { path: "/resources", priority: 0.8, freq: "monthly" },
    { path: "/projects", priority: 0.7, freq: "monthly" },
    { path: "/practice", priority: 0.8, freq: "weekly" },
    { path: "/glossary", priority: 0.7, freq: "monthly" },
    { path: "/pricing", priority: 0.8, freq: "monthly" },
    { path: "/about", priority: 0.5, freq: "monthly" },
    { path: "/contact", priority: 0.6, freq: "monthly" },
  ];
  return [
    ...pages.map((p) => ({ url: absoluteUrl(p.path), lastModified: now, changeFrequency: p.freq, priority: p.priority })),
    ...LABS.map((l) => ({ url: absoluteUrl(`/learn/${l.slug}`), lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...MODULES.map((m) => ({ url: absoluteUrl(`/curriculum/${m.slug}`), lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...ALL_LESSONS.map(({ module, lesson }) => ({ url: absoluteUrl(lessonPath(module.slug, lesson.slug)), lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
