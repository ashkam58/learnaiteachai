"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Mascot } from "./Mascot";
import { IconWhatsApp } from "./Icons";
import { sound } from "@/lib/audio";
import { burst, confetti } from "@/lib/fx";
import { useProgress } from "@/lib/store";
import { syncAttempt } from "@/lib/sync";
import { canListen, canSpeak, listenOnce, speak } from "@/lib/voice";
import { createRng, hashString } from "@/lib/rng";
import type { TeachPlan } from "@/content/teachback";

const KEY = "learnfun-teachback";

/** Who the learner is teaching. Explaining for a specific audience is part of the skill. */
const AUDIENCES = {
  bit: { label: "Bit, a beginner robot", intro: (t: string) => <>Hi, I&apos;m Bit! I&apos;ve never heard of <b>{t}</b>. Can you teach me in two or three sentences, in your own words?</>, hint: "Bit, imagine you… The main idea is… Watch out for…" },
  kid: { label: "a 10-year-old", intro: (t: string) => <>Pretend I&apos;m 10. Explain <b>{t}</b> so I&apos;d get it: short words and one everyday example.</>, hint: "It's a bit like… For example… The tricky part is…" },
  boss: { label: "a busy manager", intro: (t: string) => <>I&apos;m a manager who doesn&apos;t code. In two or three sentences: what is <b>{t}</b>, and why should our team care?</>, hint: "In short… It matters because… The risk is…" },
} as const;
type Audience = keyof typeof AUDIENCES;
const MIN_WORDS = 12;

type Verdict = { judged: "right" | "wrong"; fixPick?: string; points: number };

/**
 * Teach Bit, a beginner robot: explain the lesson in your own words, then catch and fix the
 * mistakes Bit makes when it repeats the lesson back. Ends with a shareable teach-back card.
 */
export function TeachRobo({ slug, title, plans, url }: { slug: string; title: string; plans: TeachPlan[]; url: string }) {
  const [round, setRound] = useState(0);
  const plan = plans[round % plans.length];
  const [phase, setPhase] = useState<"teach" | "check" | "why" | "done">("teach");
  const [audience, setAudience] = useState<Audience>("bit");
  const [pasteNote, setPasteNote] = useState(false);
  const [whyPick, setWhyPick] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [idx, setIdx] = useState(0);
  const [verdicts, setVerdicts] = useState<Verdict[]>([]);
  const [listening, setListening] = useState(false);
  const [copied, setCopied] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const startedAt = useRef(Date.now());
  const addXp = useProgress((s) => s.addXp);

  // Browser-only abilities, read after mount so server and client render the same markup.
  const [can, setCan] = useState({ listen: false, speak: false, share: false });
  useEffect(() => {
    setCan({ listen: canListen(), speak: canSpeak(), share: typeof navigator.share === "function" });
    return () => stopRef.current?.();
  }, []);

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lower = text.toLowerCase();
  const covered = plan.keywords.filter((k) => k.stems.some((s) => lower.includes(s)));
  const line = plan.lines[idx];
  const verdict = verdicts[idx];
  const fixOrder = useMemo(() => (line?.fixes ? createRng(hashString(`${slug}${round}${idx}`)).shuffle(line.fixes) : []), [line, slug, round, idx]);
  const whyPoint = plan.why && whyPick === plan.why.options[0] ? 1 : 0;
  const score = verdicts.reduce((s, v) => s + v.points, 0) + whyPoint;
  const total = plan.lines.length + (plan.why ? 1 : 0);
  const whyOrder = useMemo(() => (plan.why ? createRng(hashString(`${slug}why${round}`)).shuffle(plan.why.options) : []), [plan, slug, round]);
  const stamp = score >= total - 1;

  const mic = () => {
    if (listening) {
      stopRef.current?.();
      return;
    }
    const stop = listenOnce(
      (t) => setText((prev) => `${prev}${prev && !prev.endsWith(" ") ? " " : ""}${t}`.slice(0, 300)),
      () => {
        setListening(false);
        stopRef.current = null;
      },
    );
    if (stop) {
      stopRef.current = stop;
      setListening(true);
    }
  };

  const startCheck = () => {
    setPhase("check");
    setIdx(0);
    setVerdicts([]);
    sound.whoosh();
  };

  const judge = (j: "right" | "wrong") => {
    if (verdict) return;
    if (line.correct) {
      const ok = j === "right";
      setVerdicts([...verdicts.slice(0, idx), { judged: j, points: ok ? 1 : 0 }]);
      if (ok) sound.correct(1);
      else sound.oops();
    } else if (j === "right") {
      setVerdicts([...verdicts.slice(0, idx), { judged: j, points: 0 }]);
      sound.oops();
    } else {
      setVerdicts([...verdicts.slice(0, idx), { judged: j, points: 0 }]);
      sound.pop();
    }
  };

  const pickFix = (f: string) => {
    if (!verdict || verdict.fixPick || !line.fixes) return;
    const ok = f === line.fixes[0];
    setVerdicts([...verdicts.slice(0, idx), { ...verdict, fixPick: f, points: ok ? 1 : 0 }]);
    if (ok) {
      sound.correct(2);
      burst("BUG FIXED!", "mint");
    } else sound.oops();
  };

  const lineDone = verdict && (line.correct || verdict.judged === "right" || verdict.fixPick);

  const finish = () => {
    setPhase("done");
    const final = score;
    const earned = final >= total - 1;
    if (earned) {
      sound.levelUp();
      confetti();
      burst(final === total ? "PERFECT TEACHER!" : "READY TO TEACH!", "yellow");
    }
    try {
      const all = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, { best: number; stamped: boolean }>;
      const prev = all[slug];
      if (earned && !prev?.stamped) addXp(20);
      all[slug] = { best: Math.max(prev?.best ?? 0, final), stamped: Boolean(prev?.stamped || earned) };
      localStorage.setItem(KEY, JSON.stringify(all));
    } catch {
      /* storage unavailable */
    }
    syncAttempt({
      lab: `lesson:${slug}`,
      qid: `${slug}#teach`,
      concept: slug,
      correct: earned,
      tries: 1,
      hint: false,
      given: text.trim().slice(0, 300),
      expected: `Taught ${AUDIENCES[audience].label} · judged ${final}/${total} · key ideas ${covered.length}/${plan.keywords.length}`,
      prompt: `Teach-back: explain “${title}” to ${AUDIENCES[audience].label} in your own words, then fix Bit's mistakes and explain why`,
      ms: Date.now() - startedAt.current,
    });
  };

  const next = () => {
    if (idx + 1 < plan.lines.length) {
      setIdx(idx + 1);
      sound.pop();
    } else if (plan.why) {
      setPhase("why");
      sound.whoosh();
    } else finish();
  };

  const pickWhy = (o: string) => {
    if (whyPick || !plan.why) return;
    setWhyPick(o);
    if (o === plan.why.options[0]) {
      sound.correct(2);
      burst("GREAT REASON!", "mint");
    } else sound.oops();
  };

  const again = () => {
    setRound(round + 1);
    setPhase("check");
    setIdx(0);
    setVerdicts([]);
    setWhyPick(null);
    startedAt.current = Date.now();
  };

  const shareText = `I just taught “${title}” to ${AUDIENCES[audience].label} on LearnFun AI Lab and got ${score} of ${total} teach-back checks right. My explanation: “${text.trim()}” Can you teach it better? ${url}?ref=teachback`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };
  const nativeShare = async () => {
    try {
      await navigator.share({ title: `I taught ${title}`, text: shareText, url: `${url}?ref=teachback` });
    } catch {
      /* cancelled */
    }
  };

  return (
    <section className="panel teach" aria-labelledby="teach-h">
      <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
        <div className="row" style={{ gap: 10 }}>
          <span className="chip chip-mint display" style={{ fontSize: "1.1rem", letterSpacing: "0.06em" }}>TEACH</span>
          <h2 id="teach-h" style={{ margin: 0, fontSize: "1.5rem" }}>Teach Bit</h2>
        </div>
        {phase !== "teach" && <span className="stat">round <b>{round + 1}</b></span>}
      </div>

      {phase === "teach" && (
        <>
          <div className="row" role="group" aria-label="Who are you teaching?" style={{ gap: 6, marginBottom: 10 }}>
            <span style={{ fontWeight: 800 }}>Teach it to:</span>
            {(Object.keys(AUDIENCES) as Audience[]).map((a) => (
              <button key={a} type="button" className="btn btn-sm" aria-pressed={audience === a} style={audience === a ? { ["--btn-bg" as string]: "var(--yellow)" } : undefined} onClick={() => setAudience(a)} data-sfx="none">
                {AUDIENCES[a].label}
              </button>
            ))}
          </div>
          <div className="row" style={{ alignItems: "flex-end", flexWrap: "nowrap" }}>
            <span aria-hidden><Mascot mood="think" size={84} title="Bit, a beginner robot" /></span>
            <p className="bubble" style={{ flex: 1, margin: 0 }}>
              {AUDIENCES[audience].intro(title)} Try not to scroll up: teaching from memory is how it sticks.
            </p>
          </div>
          <label htmlFor={`teach-${slug}`} className="sr-only">Your explanation for Bit</label>
          <textarea
            id={`teach-${slug}`}
            className="teach-input"
            rows={4}
            maxLength={300}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onPaste={(e) => {
              e.preventDefault();
              setPasteNote(true);
              sound.oops();
            }}
            placeholder={AUDIENCES[audience].hint}
          />
          {pasteNote && <p className="feedback try" role="status" style={{ margin: "8px 0 0" }}>Pasting is turned off here: explaining from memory is what makes it stick. (Typing or 🎤 both work.)</p>}
          <div className="row" style={{ justifyContent: "space-between", marginTop: 8 }}>
            <div className="row" style={{ gap: 6 }} aria-label="Key ideas mentioned">
              {plan.keywords.map((k) => {
                const hit = covered.includes(k);
                return (
                  <span key={k.word} className={`chip${hit ? " chip-mint" : ""}`} title={k.idea}>
                    {hit ? "✓" : "○"} {k.word}
                  </span>
                );
              })}
            </div>
            <span className="muted" style={{ fontSize: "0.9rem" }}>{words} words · {300 - text.length} characters left</span>
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <button type="button" className="btn btn-mint" onClick={startCheck} disabled={words < MIN_WORDS}>
              🎓 Teach Bit
            </button>
            {can.listen && (
              <button type="button" className="btn" onClick={mic} aria-pressed={listening}>
                {listening ? "■ Stop" : "🎤 Say it"}
              </button>
            )}
            {words < MIN_WORDS && <span className="muted">Write at least {MIN_WORDS} words ({MIN_WORDS - words} to go).</span>}
          </div>
        </>
      )}

      {phase === "check" && line && (
        <>
          <p className="muted" style={{ margin: "0 0 8px", fontWeight: 700 }}>
            Bit repeats the lesson back. Some of it is wrong on purpose. Statement {idx + 1} of {plan.lines.length}.
          </p>
          <div className="teach-dots" aria-hidden>
            {plan.lines.map((_, i) => (
              <span key={i} className={i < idx ? (verdicts[i]?.points ? "ok" : "bad") : i === idx ? "on" : ""} />
            ))}
          </div>
          <p style={{ margin: "10px 0 6px", fontWeight: 700 }}>{line.asked.startsWith("Explain") ? `Bit tries to explain ${line.asked.slice(8)}:` : line.asked.endsWith("?") ? `Bit was asked: ${line.asked}` : `Bit finishes the sentence: “${line.asked} …”`}</p>
          {line.code && <pre className="code-block" style={{ margin: "0 0 10px" }}><code>{line.code}</code></pre>}
          <div className="row" style={{ alignItems: "flex-end", flexWrap: "nowrap" }}>
            <span aria-hidden><Mascot mood={verdict ? (line.correct ? "happy" : "oops") : "happy"} size={72} title="Bit" /></span>
            <p className="bubble" style={{ flex: 1, margin: 0 }} aria-live="polite">
              {line.says}
              {can.speak && (
                <button type="button" className="btn btn-sm" style={{ marginLeft: 10, minHeight: 34 }} onClick={() => speak(line.says)} aria-label="Hear Bit say it" data-sfx="none">
                  🔊
                </button>
              )}
            </p>
          </div>
          {!verdict && (
            <div className="row" style={{ marginTop: 14 }}>
              <button type="button" className="btn btn-mint" onClick={() => judge("right")}>✓ That&apos;s right</button>
              <button type="button" className="btn btn-pink" onClick={() => judge("wrong")}>✗ That&apos;s wrong</button>
            </div>
          )}
          {verdict && !line.correct && verdict.judged === "wrong" && (
            <div style={{ marginTop: 14 }}>
              <p style={{ fontWeight: 800, margin: "0 0 8px" }}>Good catch! What should Bit have said?</p>
              <div className="row">
                {fixOrder.map((f) => {
                  const picked = verdict.fixPick === f;
                  const isRight = f === line.fixes![0];
                  return (
                    <button
                      key={f}
                      type="button"
                      className="btn"
                      disabled={Boolean(verdict.fixPick) && !picked && !isRight}
                      style={verdict.fixPick ? { ["--btn-bg" as string]: isRight ? "var(--mint)" : picked ? "var(--pink)" : undefined } : undefined}
                      onClick={() => pickFix(f)}
                    >
                      {f}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {lineDone && (
            <p className={`feedback ${verdict.points ? "show" : "try"}`} role="status" style={{ marginTop: 14 }}>
              {line.correct
                ? verdict.points
                  ? `Yes, Bit got this one right. ${line.why}`
                  : `Actually, Bit was right here. ${line.why}`
                : verdict.judged === "right"
                  ? `Bit slipped a mistake past you. The right answer: “${line.fixes![0]}”. ${line.why}`
                  : verdict.points
                    ? `Fixed! ${line.why}`
                    : `Close: the right answer is “${line.fixes![0]}”. ${line.why}`}
            </p>
          )}
          {lineDone && (
            <button type="button" className="btn btn-blue" style={{ marginTop: 12 }} onClick={next}>
              {idx + 1 < plan.lines.length ? "Next statement →" : plan.why ? "Bit has a question →" : "See how I did"}
            </button>
          )}
        </>
      )}

      {phase === "why" && plan.why && (
        <>
          <div className="row" style={{ alignItems: "flex-end", flexWrap: "nowrap" }}>
            <span aria-hidden><Mascot mood="think" size={72} title="Bit" /></span>
            <p className="bubble" style={{ flex: 1, margin: 0 }}>
              You said I was right that <b>{plan.why.asked.endsWith("?") ? `“${plan.why.asked}” → ${plan.why.says}` : `“${plan.why.asked} … ${plan.why.says}”`}</b>. But <b>why</b>? Which reason is the real one?
            </p>
          </div>
          <div className="stack" style={{ gap: 8, marginTop: 14 }}>
            {whyOrder.map((o) => {
              const isRight = o === plan.why!.options[0];
              const picked = whyPick === o;
              return (
                <button
                  key={o}
                  type="button"
                  className="btn"
                  style={{ justifyContent: "flex-start", textAlign: "left", whiteSpace: "normal", padding: "10px 16px", ...(whyPick ? { ["--btn-bg" as string]: isRight ? "var(--mint)" : picked ? "var(--pink)" : undefined } : {}) }}
                  disabled={Boolean(whyPick) && !picked && !isRight}
                  onClick={() => pickWhy(o)}
                >
                  {o}
                </button>
              );
            })}
          </div>
          {whyPick && (
            <>
              <p className={`feedback ${whyPoint ? "show" : "try"}`} role="status" style={{ marginTop: 12 }}>
                {whyPoint ? "Exactly. Knowing why is what lets you teach it to someone else." : `The real reason: ${plan.why.options[0]}`}
              </p>
              <button type="button" className="btn btn-blue" style={{ marginTop: 12 }} onClick={finish}>See how I did</button>
            </>
          )}
        </>
      )}

      {phase === "done" && (
        <>
          <div className="row" style={{ alignItems: "center", gap: 16 }}>
            <span aria-hidden><Mascot mood={stamp ? "wow" : "think"} size={90} title="Bit" /></span>
            <div>
              {stamp ? (
                <span className="teach-stamp">{score === total ? "PERFECT TEACHER" : "READY TO TEACH"}</span>
              ) : (
                <span className="chip chip-pink">Not quite yet</span>
              )}
              <p style={{ margin: "8px 0 0", fontWeight: 700 }}>
                You got {score} of {total} teach-back checks right (Bit's statements{plan.why ? " and the “why”" : ""}) and covered {covered.length} of {plan.keywords.length} key ideas.
                {stamp ? " Bit understands it now!" : " Teach Bit again: you'll get different statements."}
              </p>
            </div>
          </div>
          <figure className="teach-card" aria-label="Your teach-back card">
            <figcaption style={{ marginBottom: 6, fontWeight: 800, fontSize: "0.85rem", letterSpacing: "0.08em", textTransform: "uppercase" }}>My teach-back · {title} · for {AUDIENCES[audience].label}</figcaption>
            <blockquote style={{ margin: 0, fontSize: "1.08rem" }}>“{text.trim()}”</blockquote>
            <p className="muted" style={{ margin: "8px 0 0", fontSize: "0.9rem" }}>
              {score}/{total} checks right · key ideas: {plan.keywords.map((k) => (covered.includes(k) ? `✓ ${k.word}` : `○ ${k.word}`)).join("  ")}
            </p>
          </figure>
          <div className="row" style={{ marginTop: 12 }}>
            <a className="btn btn-mint" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer">
              <IconWhatsApp size={20} /> Challenge a friend
            </a>
            <button type="button" className="btn" onClick={copy}>{copied ? "✓ Copied" : "Copy card"}</button>
            {can.share && (
              <button type="button" className="btn" onClick={nativeShare}>Share…</button>
            )}
            <button type="button" className="btn btn-yellow" onClick={again}>↻ Teach Bit again</button>
            <button type="button" className="btn btn-sm" onClick={() => { setPhase("teach"); setVerdicts([]); setIdx(0); }}>Edit my explanation</button>
          </div>
        </>
      )}
    </section>
  );
}
