"use client";

import { useHydrated, useProgress } from "@/lib/store";

/** ✓ next to lessons this device has completed. */
export function LessonCheck({ slug }: { slug: string }) {
  const hydrated = useHydrated();
  const p = useProgress((s) => s.lessons[slug]);
  if (!hydrated || !p) return null;
  return (
    <span className={`chip ${p.completedAt ? "chip-mint" : "chip-yellow"}`} title="Your best quiz score">
      {p.completedAt ? "✓" : ""} {Math.round(p.best * 100)}%
    </span>
  );
}
