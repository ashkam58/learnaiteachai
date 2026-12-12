"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { LABS } from "@/labs/registry";
import { CONCEPTS, GENERATORS, makeQuestion } from "@/practice";
import { fmt } from "@/practice/helpers";
import type { Step } from "@/practice/types";
import { bestStreak, dueReviews, labStars, streakFrom, useHydrated, useProgress, type Attempt } from "@/lib/store";
import { formatDuration, lastDays } from "@/lib/date";
import { randomSeed } from "@/lib/rng";
import { resetDeviceId } from "@/lib/track";

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
const answerOf = (s: Step) => (s.kind === "choice" ? s.options[s.answer] : s.kind === "number" ? fmt(s.answer) + (s.unit ?? "") : s.answer.join(" → "));

/** Parents choose whether this device sends anonymous learning counts (see About → Privacy). */
function StatsSwitch() {
  const share = useProgress((x) => x.settings.shareStats !== false);
  const setSettings = useProgress((x) => x.setSettings);
  const nav = typeof navigator === "undefined" ? undefined : (navigator as Navigator & { globalPrivacyControl?: boolean });
  const browserSaysNo = nav?.globalPrivacyControl === true || nav?.doNotTrack === "1";
  return (
    <div className="toggle-row" style={{ margin: "0 0 12px" }}>
      <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontWeight: 600 }}>
        <input
          type="checkbox"
          checked={share && !browserSaysNo}
          disabled={browserSaysNo}
          onChange={(e) => {
            setSettings({ shareStats: e.target.checked });
            if (!e.target.checked) resetDeviceId();
          }}
          style={{ width: 22, height: 22, marginTop: 2 }}
        />
        <span>
          Share anonymous learning counts (which lesson parts are finished, which questions are answered right) so teachers can improve hard lessons. No names, no typed answers, no IP addresses.
          {browserSaysNo && <span className="muted"> Your browser asks sites not to track it, so nothing is sent.</span>}
        </span>
      </label>
    </div>
  );
}

export function Dashboard() {
  const hydrated = useHydrated();
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState<"progress" | "key">("progress");
  const gate = useMemo(() => ({ a: 6 + Math.floor(Math.random() * 4), b: 6 + Math.floor(Math.random() * 4) }), []);
  const [guess, setGuess] = useState("");

  if (!hydrated) return <div className="panel" style={{ minHeight: 200 }} />;

  if (!unlocked) {
    return (
      <div className="panel" style={{ maxWidth: 560 }}>
        <h2 style={{ fontSize: "1.5rem" }}>Grown-ups only</h2>
        <p>This area shows answers and full solutions, so it is kept apart from the student view. Please answer to continue:</p>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            if (Number(guess) === gate.a * gate.b) setUnlocked(true);
            else setGuess("");
          }}
        >
          <label style={{ fontWeight: 800, fontSize: "1.3rem" }}>
            {gate.a} × {gate.b} ={" "}
            <input className="num-input" style={{ width: 120 }} inputMode="numeric" value={guess} onChange={(e) => setGuess(e.target.value)} aria-label={`${gate.a} times ${gate.b}`} />
          </label>
          <button type="submit" className="btn btn-blue">Open</button>
        </form>
      </div>
    );
  }

  return (
    <>
      <div className="filter-bar" role="tablist" aria-label="Dashboard sections">
        <button type="button" role="tab" aria-selected={tab === "progress"} className="btn btn-sm" aria-pressed={tab === "progress"} onClick={() => setTab("progress")}>
          Progress report
        </button>
        <button type="button" role="tab" aria-selected={tab === "key"} className="btn btn-sm" aria-pressed={tab === "key"} onClick={() => setTab("key")}>
          Teacher answer key
        </button>
        <button type="button" className="btn btn-sm btn-flat" onClick={() => window.print()}>Print</button>
      </div>
      {tab === "progress" ? <Progress /> : <AnswerKey />}
    </>
  );
}

function Progress() {
  const s = useProgress();
  const fileRef = useRef<HTMLInputElement>(null);
  const [importMsg, setImportMsg] = useState("");
  const at = s.attempts;
  const firstTry = at.filter((a) => a.correct && a.tries === 1).length;
  const totalTime = Object.values(s.labs).reduce((t, l) => t + (l?.timeMs ?? 0), 0);
  const active = lastDays(28).filter((d) => (s.days[d] ?? 0) > 0).length;
  const due = dueReviews(s.review);

  const byConcept = useMemo(() => {
    const m = new Map<string, Attempt[]>();
    for (const a of at) m.set(a.concept, [...(m.get(a.concept) ?? []), a]);
    return m;
  }, [at]);
  const mastered: string[] = [];
  const revise: string[] = [];
  for (const [c, list] of byConcept) {
    const acc = list.filter((a) => a.correct).length / list.length;
    const last = list[list.length - 1];
    if (list.length >= 3 && acc >= 0.8 && last.correct) mastered.push(c);
    else if (acc < 0.6 || due.some((g) => GENERATORS.find((x) => x.id === g)?.concept === c)) revise.push(c);
  }
  const traps = useMemo(() => {
    const m = new Map<string, number>();
    for (const a of at) if (a.trap) m.set(a.trap, (m.get(a.trap) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [at]);
  const weakest = [...byConcept.entries()]
    .map(([c, l]) => ({ c, acc: l.filter((a) => a.correct).length / l.length, n: l.length }))
    .filter((x) => x.n >= 2)
    .sort((a, b) => a.acc - b.acc)[0];
  const nextLab = LABS.find((l) => labStars(s.labs[l.slug]) < 3);

  const exportData = () => {
    const { settings, name, xp, dailyGoal, days, labs, attempts, review, qotdDone, lessons } = useProgress.getState();
    const blob = new Blob([JSON.stringify({ settings, name, xp, dailyGoal, days, labs, attempts, review, qotdDone, lessons, exportedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `learnfun-ai-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="stack">
      <div className="grid grid-4">
        {[
          ["Total XP", s.xp],
          ["Current streak", plural(streakFrom(s.days, s.dailyGoal), "day")],
          ["Best streak", plural(bestStreak(s.days, s.dailyGoal), "day")],
          ["Active days (4 weeks)", `${active} / 28`],
          ["Time in labs and rounds", formatDuration(totalTime)],
          ["Questions attempted", at.length],
          ["Right first try", at.length ? `${Math.round((firstTry / at.length) * 100)}%` : "—"],
          ["Hints used", at.filter((a) => a.hint).length],
        ].map(([k, v]) => (
          <div key={k as string} className="panel" style={{ padding: 16 }}>
            <p className="muted" style={{ margin: 0, fontWeight: 700, fontSize: "0.9rem" }}>{k}</p>
            <p className="big-number" style={{ fontSize: "2.2rem", margin: 0 }}>{v}</p>
          </div>
        ))}
      </div>

      <div className="panel panel-yellow">
        <h2 style={{ fontSize: "1.4rem" }}>Recommendations</h2>
        <ul style={{ margin: 0, paddingLeft: "1.2em" }}>
          {due.length > 0 && <li>{due.length} idea{due.length === 1 ? " is" : "s are"} due for review today: start with the Review card on the Today page.</li>}
          {weakest && weakest.acc < 0.8 && (
            <li>
              Weakest idea so far: <strong>{CONCEPTS[weakest.c] ?? weakest.c}</strong> ({Math.round(weakest.acc * 100)}% of {weakest.n} answers right). Replay its lab and
              ask your child to explain one step out loud.
            </li>
          )}
          {nextLab && <li>Next episode to work on: <Link href={`/learn/${nextLab.slug}`}>{nextLab.title}</Link>.</li>}
          {at.length === 0 && <li>No answers yet. Start with <Link href="/learn">today&apos;s practice</Link>; this page fills in as your child learns.</li>}
        </ul>
      </div>

      <h2 style={{ fontSize: "1.5rem", marginTop: 20 }}>Progress by lab</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Lab</th><th>Stars</th><th>Lab done</th><th>Warm-up</th><th>Core</th><th>Boss</th><th>Questions</th><th>Right</th><th>Time</th></tr>
          </thead>
          <tbody>
            {LABS.map((l) => {
              const p = s.labs[l.slug];
              const qs = at.filter((a) => a.lab === l.slug);
              const pct = (v?: number) => (v === undefined ? "—" : `${Math.round(v * 100)}%`);
              return (
                <tr key={l.slug}>
                  <td><Link href={`/learn/${l.slug}`}>{l.title}</Link></td>
                  <td>{"★".repeat(labStars(p))}{"☆".repeat(3 - labStars(p))}</td>
                  <td>{p?.explored ? "✓" : "—"}</td>
                  <td>{pct(p?.rounds.warmup)}</td>
                  <td>{pct(p?.rounds.core)}</td>
                  <td>{pct(p?.rounds.boss)}</td>
                  <td>{qs.length}</td>
                  <td>{qs.length ? `${Math.round((qs.filter((q) => q.correct).length / qs.length) * 100)}%` : "—"}</td>
                  <td>{p ? formatDuration(p.timeMs) : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid grid-3" style={{ marginTop: 20 }}>
        <div className="panel panel-mint">
          <h3>Ideas mastered</h3>
          <p className="muted" style={{ marginTop: 0, fontSize: "0.9rem" }}>3+ answers, 80%+ right, last one right.</p>
          {mastered.length ? <ul style={{ margin: 0, paddingLeft: "1.2em" }}>{mastered.map((c) => <li key={c}>{CONCEPTS[c] ?? c}</li>)}</ul> : <p style={{ margin: 0 }}>None yet.</p>}
        </div>
        <div className="panel panel-pink">
          <h3>Needs revision</h3>
          <p className="muted" style={{ marginTop: 0, fontSize: "0.9rem" }}>Under 60% right, or due for review.</p>
          {revise.length ? <ul style={{ margin: 0, paddingLeft: "1.2em" }}>{revise.map((c) => <li key={c}>{CONCEPTS[c] ?? c}</li>)}</ul> : <p style={{ margin: 0 }}>Nothing flagged.</p>}
        </div>
        <div className="panel panel-blue">
          <h3>Common mistakes</h3>
          <p className="muted" style={{ marginTop: 0, fontSize: "0.9rem" }}>Wrong answers that matched a known misconception.</p>
          {traps.length ? (
            <ul style={{ margin: 0, paddingLeft: "1.2em" }}>{traps.map(([t, n]) => <li key={t}>{t} <strong>×{n}</strong></li>)}</ul>
          ) : (
            <p style={{ margin: 0 }}>None recorded.</p>
          )}
        </div>
      </div>

      <h2 style={{ fontSize: "1.5rem", marginTop: 20 }}>Recent answers</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>When</th><th>Lab · idea</th><th>Question</th><th>Answer given</th><th>Expected</th><th>Result</th><th>Tries</th><th>Hint</th><th>Time</th></tr>
          </thead>
          <tbody>
            {at.slice(-25).reverse().map((a) => (
              <tr key={a.qid + a.at}>
                <td style={{ whiteSpace: "nowrap" }}>{new Date(a.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                <td>{LABS.find((l) => l.slug === a.lab)?.title ?? (a.lab.startsWith("lesson:") ? "Lesson quiz" : a.lab)} · {CONCEPTS[a.concept] ?? a.concept}</td>
                <td style={{ maxWidth: 320 }}>{a.prompt.length > 110 ? a.prompt.slice(0, 110) + "…" : a.prompt}</td>
                <td className="mono">{a.given}</td>
                <td className="mono">{a.expected}</td>
                <td>{a.correct ? (a.tries === 1 ? "✓ first try" : "✓ after a hint") : "✗ shown solution"}</td>
                <td>{a.tries}</td>
                <td>{a.hint ? "yes" : "no"}</td>
                <td>{formatDuration(a.ms)}</td>
              </tr>
            ))}
            {!at.length && (
              <tr><td colSpan={9}>No answers recorded on this device yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="panel" style={{ marginTop: 20 }}>
        <h2 style={{ fontSize: "1.3rem" }}>Your data</h2>
        <p style={{ marginTop: 0 }}>Progress lives only in this browser. Export it to keep a backup or move to another device.</p>
        <StatsSwitch />
        <div className="row">
          <button type="button" className="btn" onClick={exportData}>Export progress (.json)</button>
          <button type="button" className="btn" onClick={() => fileRef.current?.click()}>Import progress</button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const ok = useProgress.getState().importData(await f.text());
              setImportMsg(ok ? "Progress imported." : "That file isn't a LearnFun progress export.");
              e.target.value = "";
            }}
          />
          <button
            type="button"
            className="btn btn-pink"
            onClick={() => {
              if (window.confirm("Delete all progress on this device? This cannot be undone. Export first if you want a backup.")) s.resetAll();
            }}
          >
            Reset all progress
          </button>
        </div>
        {importMsg && <p role="status" style={{ marginBottom: 0 }}>{importMsg}</p>}
      </div>
    </div>
  );
}

function AnswerKey() {
  const [seeds, setSeeds] = useState<Record<string, number>>({});
  return (
    <div className="stack">
      <p className="lead">
        Every practice question is generated from one of these {GENERATORS.length} templates, so learners see new numbers each time. Each template
        below shows one worked example; press “Another example” for a new variation with its full solution.
      </p>
      {LABS.map((l) => (
        <section key={l.slug} aria-labelledby={`key-${l.slug}`} className="stack">
          <h2 id={`key-${l.slug}`} style={{ fontSize: "1.5rem", marginTop: 24 }}>
            Ep {l.episode}: {l.title}
          </h2>
          {GENERATORS.filter((g) => g.lab === l.slug).map((g) => {
            const q = makeQuestion(g, seeds[g.id] ?? 2026);
            return (
              <details key={g.id} className="panel" style={{ padding: "14px 18px" }}>
                <summary style={{ cursor: "pointer", fontWeight: 800, minHeight: 44, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span className={`chip ${g.level === 1 ? "chip-mint" : g.level === 2 ? "chip-yellow" : "chip-pink"}`}>{["", "Easy", "Medium", "Hard"][g.level]}</span>
                  {g.label}
                  <span className="muted" style={{ fontWeight: 600 }}>· {CONCEPTS[g.concept] ?? g.concept}</span>
                </summary>
                <p style={{ whiteSpace: "pre-line", fontWeight: 700 }}>{q.prompt}</p>
                {q.code && <pre className="q-code">{q.code}</pre>}
                <ol>
                  {q.steps.map((st, i) => (
                    <li key={i}>
                      {st.prompt && <span>{st.prompt} </span>}
                      {st.kind === "choice" && <span className="muted">(options: {st.options.join(" / ")}) </span>}
                      <strong>Answer: {answerOf(st)}</strong>
                      {st.kind === "number" && st.traps?.length ? (
                        <span className="muted"> · common slip: {st.traps.map((t) => `${fmt(t.value)} (${t.why})`).join("; ")}</span>
                      ) : null}
                    </li>
                  ))}
                </ol>
                <div className="feedback show">
                  <strong>Worked solution</strong>
                  <ol className="solution">
                    {q.solution.map((x, i) => (
                      <li key={i}>{x}</li>
                    ))}
                  </ol>
                  <p style={{ margin: "8px 0 0" }}><strong>Hint given to learners:</strong> {q.hint}</p>
                </div>
                <button type="button" className="btn btn-sm" style={{ marginTop: 10 }} onClick={() => setSeeds((x) => ({ ...x, [g.id]: randomSeed() }))}>
                  Another example
                </button>
              </details>
            );
          })}
        </section>
      ))}
    </div>
  );
}
