"use client";

import type { LabSlug } from "@/labs/registry";
import { labStars, useHydrated, useProgress } from "@/lib/store";

/** Stars for a lab tile (client-only, from saved progress). Kept tiny: no practice code. */
export function LabStars({ slug }: { slug: LabSlug }) {
  const hydrated = useHydrated();
  const p = useProgress((st) => st.labs[slug]);
  const n = hydrated ? labStars(p) : 0;
  return (
    <span className="stars" aria-label={`${n} of 3 stars`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={i < n ? "" : "off"}>★</span>
      ))}
    </span>
  );
}
