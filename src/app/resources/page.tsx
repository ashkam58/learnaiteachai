import type { Metadata } from "next";
import Link from "next/link";
import { ResourceBrowser } from "@/components/ResourceBrowser";
import { OPEN_SOURCE, RESOURCES } from "@/content/resources";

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
      <span className="eyebrow">Links checked 12 Dec 2026</span>
      <h1>Free AI courses, books and tools</h1>
      <p className="lead">
        {RESOURCES.length} resources we would give our own students, {free} of them free. Filter by age and type. Not sure where to start? Follow
        the <Link href="/roadmap">AI engineer roadmap</Link>, or begin with our <Link href="/learn">interactive labs</Link>.
      </p>
      <div style={{ marginTop: 24 }}>
        <ResourceBrowser />
      </div>
      <section aria-labelledby="oss-h" className="section-tight">
        <h2 id="oss-h">Open-source projects worth learning from</h2>
        <p>
          Code and courses on GitHub we recommend to students and teachers. Licences were read from each project&apos;s own files on 12 Dec 2026.
          Always re-check before reusing anything.
        </p>
        {(
          [
            ["reuse", "Free to reuse (permissive licences)", "Keep the copyright and licence notices when you reuse them."],
            ["share-alike", "Reuse under the same licence (share-alike)", "Anything you adapt must carry the same licence."],
            ["read-only", "Read and learn only", "Great teachers, but their licences don't allow copying into your own product."],
          ] as const
        ).map(([use, h, note]) => (
          <div key={use} style={{ marginTop: 18 }}>
            <h3 style={{ marginBottom: 4 }}>{h}</h3>
            <p className="muted" style={{ marginTop: 0 }}>{note}</p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Project</th><th>What it is</th><th>Licence</th></tr>
                </thead>
                <tbody>
                  {OPEN_SOURCE.filter((r) => r.use === use).map((r) => (
                    <tr key={r.name}>
                      <td><a href={r.url} target="_blank" rel="noopener noreferrer" className="mono" style={{ overflowWrap: "anywhere" }}>{r.name}</a></td>
                      <td>{r.what}</td>
                      <td>{r.license}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </section>

      <div className="panel panel-yellow" style={{ marginTop: 36 }}>
        <h2 style={{ fontSize: "1.4rem" }}>Our advice on books</h2>
        <p style={{ margin: 0 }}>
          For ages 8–12, hands-on tools beat books: start with Teachable Machine and Quick, Draw!. Teens who like reading will enjoy Janelle
          Shane&apos;s funny book on AI mistakes. Adults: read one free textbook (Understanding Deep Learning or ISL) alongside a course, and buy
          Chip Huyen&apos;s <em>AI Engineering</em> once you start building apps on top of models. Teachers: <em>Teaching with AI</em> plus our
          printable lesson plans (under every lesson) make a strong start, and <em>AI Snake Oil</em> helps students question AI claims.
        </p>
      </div>
    </div>
  );
}
