import Link from "next/link";
import { LABS } from "@/labs/registry";
import { LabStars } from "./LabStars";

/** The Season 1 map: server-rendered links (good for SEO) with client-side stars. */
export function LabTiles({ showStars = true }: { showStars?: boolean }) {
  return (
    <div className="grid grid-3">
      {LABS.map((l) => (
        <Link key={l.slug} href={`/learn/${l.slug}`} className="tile" data-accent={l.accent}>
          <span className="ep">EP {l.episode}</span>
          <h3>{l.title}</h3>
          <p>{l.bigIdea}</p>
          <div className="meta">
            <span className="chip">Ages {l.ages}</span>
            <span className="chip">~{l.minutes} min</span>
            {showStars && <LabStars slug={l.slug} />}
          </div>
        </Link>
      ))}
    </div>
  );
}
