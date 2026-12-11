import type { Metadata } from "next";
import Link from "next/link";
import { PROJECTS } from "@/content/projects";

export const metadata: Metadata = {
  title: "AI project ideas for kids, teens and beginners (with steps)",
  description:
    "Build-first AI projects by age: Teachable Machine and Scratch for kids, Python classifiers and digit recognisers for teens, RAG assistants, agents and GPT-from-scratch for adults. Each with steps and a clear finish line.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <div className="wrap section-tight">
      <span className="eyebrow">Imagine → design → build → test → debug → improve</span>
      <h1>AI projects by age</h1>
      <p className="lead">
        Understanding sticks when you make something. Every project below is small enough to finish, has clear steps, and ends with a test that
        tells you it&apos;s really done.
      </p>
      <nav className="row" aria-label="Age groups" style={{ margin: "20px 0 10px" }}>
        {PROJECTS.map((g) => (
          <a key={g.id} href={`#${g.id}`} className="btn btn-sm">
            {g.title} · {g.ages}
          </a>
        ))}
      </nav>
      {PROJECTS.map((g) => (
        <section key={g.id} id={g.id} className="section-tight" aria-labelledby={`${g.id}-h`}>
          <h2 id={`${g.id}-h`}>
            {g.title} <span className="chip" style={{ verticalAlign: "middle" }}>{g.ages}</span>
          </h2>
          <p className="lead">{g.intro}</p>
          <div className="grid grid-2" style={{ marginTop: 18 }}>
            {g.items.map((p) => (
              <article key={p.title} className="panel" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <h3 style={{ margin: 0 }}>{p.title}</h3>
                <div className="row" style={{ gap: 6 }}>
                  <span className="chip chip-blue">{p.time}</span>
                  <span className="chip">{p.tools}</span>
                </div>
                <ol style={{ margin: 0, paddingLeft: "1.3em" }}>
                  {p.steps.map((st) => (
                    <li key={st}>{st}</li>
                  ))}
                </ol>
                <p style={{ margin: 0 }}>
                  <strong>Skills:</strong> {p.skills.join(", ")}
                </p>
                <p className="panel panel-mint" style={{ margin: 0, padding: 12, boxShadow: "none" }}>
                  <strong>Done when:</strong> {p.done}
                </p>
                {p.link && (
                  <a href={p.link.url} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 800, marginTop: "auto" }}>
                    {p.link.label} ↗
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>
      ))}
      <div className="panel panel-yellow">
        <strong>Stuck on a project?</strong> Pro members get project feedback on WhatsApp, and live classes build one project every month.{" "}
        <Link href="/pricing">See plans</Link>.
      </div>
    </div>
  );
}
