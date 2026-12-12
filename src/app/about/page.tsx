import type { Metadata } from "next";
import Link from "next/link";
import { Mascot } from "@/components/Mascot";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "How we teach AI: hands-on, visual, step by step",
  description:
    "LearnFun's method for teaching AI to children and adults: concrete, pictorial, abstract; I do, we do, you do; step-by-step checking; productive failure; spaced review; and music that carries meaning.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  { t: "Concrete → pictorial → abstract", d: "Learners first move things (fruit, sliders, pixels), then see a diagram, and only then meet the formula. The formula names something they already understand." },
  { t: "I do → we do → you do → create", d: "Each lab starts with a slow-motion demo, then a guided try, then an independent challenge, then something open-ended to make." },
  { t: "Predict before you press", d: "Labs ask “what will happen?” before showing it. A wrong prediction followed by the real answer teaches more than reading the answer." },
  { t: "Step-by-step checking", d: "Multi-step questions are checked one step at a time, so the learner and the parent see exactly which step went wrong." },
  { t: "Mistakes are information", d: "No red crosses. A first miss gets a targeted nudge and a hint; a second miss gets the full worked solution. The idea then returns in review." },
  { t: "Fresh numbers, same idea", d: "Every question is generated from a template, so practice never becomes memorising answers, and rounds can be replayed for mastery." },
  { t: "Spaced retrieval", d: "Ideas you miss come back after 1, 3 and 7 days, and each day has a short Question of the Day and recap cards." },
  { t: "Sound that means something", d: "Pitch follows accuracy, loss and brightness; correct streaks climb a scale. Music is optional and everything works silently." },
];

export default function AboutPage() {
  return (
    <div className="wrap section-tight">
      <div className="grid grid-2" style={{ alignItems: "center" }}>
        <div>
          <span className="eyebrow">Our method</span>
          <h1>Make learning visible. Make thinking interactive.</h1>
          <p className="lead">
            LearnFun AI Lab is built by <a href={site.mainWebsite}>LearnFun</a>, where children learn mathematics and programming by doing. We
            teach AI the same way: learners play with an idea, see why it works, and practise until they can explain it.
          </p>
        </div>
        <div className="panel panel-yellow halftone" style={{ display: "grid", justifyItems: "center" }}>
          <Mascot mood="happy" size={150} />
          <p className="bubble" style={{ marginTop: 12 }}>I&apos;m Pixel. I make mistakes on purpose so you can find out why.</p>
        </div>
      </div>

      <section className="section-tight" aria-labelledby="principles">
        <h2 id="principles">Eight principles in every lesson</h2>
        <div className="grid grid-2" style={{ marginTop: 18 }}>
          {PRINCIPLES.map((p, i) => (
            <div key={p.t} className="panel">
              <h3><span className="chip chip-yellow" style={{ marginRight: 8 }}>{i + 1}</span>{p.t}</h3>
              <p style={{ margin: 0 }}>{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section-tight" aria-labelledby="skills">
        <h2 id="skills">What learners take away</h2>
        <p className="lead">Beyond AI facts, every lab trains thinking skills that carry over to maths, coding and life:</p>
        <div className="row" style={{ marginTop: 10 }}>
          {["Pattern recognition", "Logical reasoning", "Breaking problems down", "Algorithms", "Mathematical modelling", "Testing and debugging", "Explaining your thinking", "Healthy scepticism about AI"].map((k) => (
            <span key={k} className="chip chip-blue" style={{ fontSize: "1rem", minHeight: 40 }}>{k}</span>
          ))}
        </div>
      </section>

      <section className="panel" aria-labelledby="privacy">
        <h2 id="privacy" style={{ fontSize: "1.5rem" }}>Privacy, honestly</h2>
        <ul style={{ margin: 0, paddingLeft: "1.2em" }}>
          <li>No account needed, no ads, no third-party tracking pixels or cookies.</li>
          <li>Progress is stored in your browser (localStorage). You can export or delete it from the parent dashboard.</li>
          <li>
            To improve lessons, the site counts anonymous learning events: which lesson parts are started and finished, and whether questions were answered right. They are tied to a random id made in your browser, not to a name (except for students signed in to a LearnFun class, whose teacher already sees their progress), and we never store anything typed into an answer or your IP address. Browsers set to &ldquo;do not track&rdquo; send nothing, and a parent can switch it off on the <Link href="/dashboard">parent dashboard</Link>. Counts are deleted after about 13 months.
          </li>
          <li>Read-aloud uses your device&apos;s own voices. The optional microphone in the Token lab uses your browser&apos;s speech service.</li>
        </ul>
      </section>

      <div className="row" style={{ marginTop: 30 }}>
        <Link href="/learn" className="btn btn-pink btn-lg">Try a lesson</Link>
        <Link href="/contact" className="btn btn-lg">Contact LearnFun</Link>
      </div>
    </div>
  );
}
