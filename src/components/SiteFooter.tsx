import Link from "next/link";
import { LABS } from "@/labs/registry";
import { ALL_LESSONS, MODULES } from "@/content/curriculum";
import { phoneLink, site, whatsappLink } from "@/lib/site";
import { IconWhatsApp } from "./Icons";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="cols">
          <div>
            <p className="brand" style={{ marginBottom: 8 }}>
              <span className="brand-badge">AI LAB</span> LearnFun
            </p>
            <p className="muted" style={{ fontSize: "0.98rem" }}>
              Interactive, musical AI lessons for ages 8 to adult, and live classes with real teachers. Part of{" "}
              <a href={site.mainWebsite}>LearnFun</a>.
            </p>
          </div>
          <div>
            <h2>Season 1 labs</h2>
            <ul>
              {LABS.map((l) => (
                <li key={l.slug}>
                  <Link href={`/learn/${l.slug}`}>{l.title}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Explore</h2>
            <ul>
              <li><Link href="/learn">Today&apos;s practice</Link></li>
              <li><Link href="/curriculum">Curriculum ({MODULES.length} modules, {ALL_LESSONS.length} lessons)</Link></li>
              <li><Link href="/practice">Python typing and coding practice</Link></li>
              <li><Link href="/ask">Ask a teacher or share a project</Link></li>
              <li><Link href="/glossary">AI and Python glossary</Link></li>
              <li><Link href="/live-classes">Live classes worldwide</Link></li>
              <li><Link href="/login">Student and teacher sign in</Link></li>
              <li><Link href="/roadmap">How to become an AI engineer</Link></li>
              <li><Link href="/roadmap/books">Book-by-book study map</Link></li>
              <li><Link href="/resources">Free AI courses and books</Link></li>
              <li><Link href="/projects">AI projects by age</Link></li>
              <li><Link href="/pricing">Live classes and pricing</Link></li>
              <li><Link href="/about">How we teach</Link></li>
              <li><Link href="/dashboard">Parent dashboard</Link></li>
            </ul>
          </div>
          <div>
            <h2>Contact LearnFun</h2>
            <ul>
              <li>
                <a href={whatsappLink("Hi LearnFun! I have a question about the AI classes.")} target="_blank" rel="noopener noreferrer">
                  <IconWhatsApp size={20} />&nbsp;WhatsApp: {site.whatsappDisplay}
                </a>
              </li>
              <li><a href={phoneLink}>Phone: {site.phoneDisplay}</a></li>
              <li><a href={site.mainWebsite}>learnfun.in</a></li>
              <li><Link href="/contact">Contact page</Link></li>
            </ul>
          </div>
        </div>
        <p className="muted" style={{ marginTop: 28, fontSize: "0.9rem" }}>
          © {new Date().getFullYear()} LearnFun. Progress is saved on your own device. Lessons are original; linked courses and
          books belong to their authors.
        </p>
      </div>
    </footer>
  );
}
