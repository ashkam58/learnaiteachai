"use client";

import { useMemo, useState } from "react";
import { LabFrame, Slider, type LabProps, type LabStep } from "@/learn/LabFrame";
import { sound } from "@/lib/audio";
import { canSpeak, speak } from "@/lib/voice";
import { IconSpeak } from "@/components/Icons";

const CORPORA: Record<string, string> = {
  "Robot rhymes":
    "the robot can sing . the robot can dance . the cat can sing . the cat likes the robot . the robot likes pizza . the cat can dance all day . a robot can dream . the robot sings all day .",
  "Space log":
    "the rocket goes up . the rocket goes fast . the moon is bright . the stars are bright . the rocket sees the moon . the crew sees the stars . the crew goes home . the moon is far .",
};

const STEPS: LabStep[] = [
  {
    tag: "I do",
    title: "Count the pairs",
    say: "Here's my whole training text. To predict what comes after “robot”, I first need to know what came after it before. Tap every word that comes right after “robot”. A full stop counts too!",
    goal: "Find every word that follows “robot”.",
  },
  {
    tag: "We do",
    title: "Counts become chances",
    say: "Divide each count by the total and you get a probability: the chance of that next word. Pick a word and tell me which next word is most likely.",
    goal: "Pick the most likely next word for 3 different words.",
  },
  {
    tag: "You do",
    title: "Make it talk",
    say: "Now generate! Greedy always takes the tallest bar. Sample rolls a weighted dice. Temperature changes the dice: low is safe and repetitive, high is wild.",
    goal: "Generate a sentence of 6 words or more.",
  },
  {
    tag: "Create",
    title: "Train it on your text",
    say: "Paste or type your own text, at least 15 words: a poem, a story, song lyrics you wrote. The model learns only from what you give it. That's why training data matters so much.",
    goal: "Generate from your own text.",
  },
];

type Model = Map<string, Map<string, number>>;

function words(text: string) {
  return text.toLowerCase().replace(/([.!?,])/g, " $1 ").split(/\s+/).filter(Boolean);
}
function build(ws: string[]): Model {
  const m: Model = new Map();
  for (let i = 0; i + 1 < ws.length; i++) {
    const row = m.get(ws[i]) ?? new Map<string, number>();
    row.set(ws[i + 1], (row.get(ws[i + 1]) ?? 0) + 1);
    m.set(ws[i], row);
  }
  return m;
}
function sorted(row?: Map<string, number>) {
  return row ? [...row.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])) : [];
}

export default function NextWordLab({ onComplete }: LabProps) {
  const [step, setStep] = useState(0);
  const [corpusName, setCorpusName] = useState("Robot rhymes");
  const [custom, setCustom] = useState("");
  const text = step === 3 ? custom : CORPORA[corpusName];
  const ws = useMemo(() => words(text), [text]);
  const model = useMemo(() => build(ws), [ws]);

  // step 1
  const rhyme = useMemo(() => words(CORPORA["Robot rhymes"]), []);
  const targets = useMemo(() => rhyme.map((w, i) => (i > 0 && rhyme[i - 1] === "robot" ? i : -1)).filter((i) => i >= 0), [rhyme]);
  const [found, setFound] = useState<number[]>([]);
  const [wobble, setWobble] = useState<number | null>(null);

  // step 2
  const [focusWord, setFocusWord] = useState("the");
  const [answered, setAnswered] = useState<string[]>([]);
  const [msg, setMsg] = useState("");

  // step 3/4
  const [start, setStart] = useState("the");
  const [temp, setTemp] = useState(1);
  const [out, setOut] = useState<string[]>([]);
  const [bestLen, setBestLen] = useState(0);
  const [customDone, setCustomDone] = useState(false);

  const row = sorted(model.get(focusWord));
  const total = row.reduce((s, [, c]) => s + c, 0);

  const generate = (mode: "greedy" | "sample") => {
    const seq = [start];
    for (let k = 0; k < 14; k++) {
      const opts = sorted(model.get(seq[seq.length - 1]));
      if (!opts.length) break;
      let next: string;
      if (mode === "greedy") next = opts[0][0];
      else {
        const weights = opts.map(([, c]) => Math.pow(c, 1 / Math.max(temp, 0.05)));
        let r = Math.random() * weights.reduce((a, b) => a + b, 0);
        next = opts[opts.length - 1][0];
        for (let i = 0; i < opts.length; i++) {
          r -= weights[i];
          if (r <= 0) { next = opts[i][0]; break; }
        }
      }
      seq.push(next);
      if (next === "." && seq.length > 4) break;
    }
    setOut(seq);
    seq.forEach((w, i) => setTimeout(() => sound.kalimba((w.length * 3 + i) % 13, 0.4), i * 110));
    const len = seq.filter((w) => /[a-z]/.test(w)).length;
    setBestLen((b) => Math.max(b, len));
    if (step === 3 && ws.length >= 15) setCustomDone(true);
  };

  const startWords = useMemo(() => {
    const counts = new Map<string, number>();
    for (const w of ws) if (/[a-z]/.test(w)) counts.set(w, (counts.get(w) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([w]) => w);
  }, [ws]);

  const goalMet = [targets.every((t) => found.includes(t)), answered.length >= 3, bestLen >= 6, customDone][step];

  return (
    <LabFrame
      steps={STEPS}
      index={step}
      goalMet={goalMet}
      onNext={() => setStep((s) => s + 1)}
      onBack={() => setStep((s) => Math.max(0, s - 1))}
      onComplete={onComplete}
      status={step === 0 ? `${found.length} of ${targets.length} found` : step === 1 ? `${answered.length} of 3 done` : step === 2 ? `longest sentence: ${bestLen} words` : `${ws.length} words of text`}
    >
      <div className="viz">
        {step === 0 && (
          <div style={{ lineHeight: 2.4 }} aria-label="Training text">
            {rhyme.map((w, i) => {
              const isFound = found.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  data-sfx="none"
                  className="chip"
                  onClick={() => {
                    if (isFound) return;
                    if (targets.includes(i)) {
                      setFound((f) => [...f, i]);
                      sound.correct(found.length + 1);
                    } else {
                      sound.oops();
                      setWobble(i);
                      setTimeout(() => setWobble(null), 400);
                    }
                  }}
                  style={{
                    margin: 3,
                    minHeight: 40,
                    cursor: "pointer",
                    fontSize: "1.05rem",
                    background: isFound ? "var(--mint)" : w === "robot" ? "var(--yellow)" : undefined,
                    transform: wobble === i ? "rotate(-6deg)" : undefined,
                    transition: "transform .1s",
                  }}
                >
                  {w}
                </button>
              );
            })}
            {found.length > 0 && (
              <p className="feedback good" style={{ lineHeight: 1.5 }}>
                After “robot” so far: {Object.entries(found.reduce<Record<string, number>>((m, i) => ({ ...m, [rhyme[i]]: (m[rhyme[i]] ?? 0) + 1 }), {})).map(([w, c]) => `${w} ×${c}`).join(", ")}
              </p>
            )}
          </div>
        )}

        {(step === 1 || step === 2) && (
          <div className="row" style={{ marginBottom: 12 }}>
            <span style={{ fontWeight: 800 }}>Training text:</span>
            {Object.keys(CORPORA).map((c) => (
              <button key={c} type="button" className="btn btn-sm" aria-pressed={corpusName === c} style={corpusName === c ? { ["--btn-bg" as string]: "var(--yellow)" } : undefined} onClick={() => { setCorpusName(c); setOut([]); setFocusWord("the"); setStart("the"); }}>
                {c}
              </button>
            ))}
          </div>
        )}

        {step === 1 && (
          <>
            <p style={{ fontWeight: 800, margin: "0 0 6px" }}>Choose a word:</p>
            <div className="row" style={{ marginBottom: 12 }}>
              {startWords.map((w) => (
                <button key={w} type="button" className="btn btn-sm" aria-pressed={focusWord === w} style={focusWord === w ? { ["--btn-bg" as string]: "var(--blue-soft)" } : undefined} onClick={() => { setFocusWord(w); setMsg(""); }}>
                  {w}
                </button>
              ))}
            </div>
            <p style={{ fontWeight: 800 }}>After “{focusWord}” came… tap the one the model thinks is most likely:</p>
            <div style={{ display: "grid", gap: 8 }}>
              {row.map(([w, c]) => (
                <button
                  key={w}
                  type="button"
                  data-sfx="none"
                  onClick={() => {
                    if (c === row[0][1]) {
                      sound.correct(answered.length + 1);
                      if (!answered.includes(focusWord)) setAnswered((a) => [...a, focusWord]);
                      setMsg(`Yes: “${w}” came ${c} out of ${total} times, so P = ${c}/${total} = ${(c / total).toFixed(2)}.${row.filter((r) => r[1] === c).length > 1 ? " (It's a tie, so either top word is fine.)" : ""}`);
                    } else {
                      sound.oops();
                      setMsg(`“${w}” came ${c} time${c === 1 ? "" : "s"}. Is there a longer bar?`);
                    }
                  }}
                  style={{ display: "grid", gridTemplateColumns: "minmax(70px, 110px) 1fr auto", alignItems: "center", gap: 10, background: "none", border: 0, padding: 0, cursor: "pointer", font: "inherit", textAlign: "left", minHeight: 44 }}
                >
                  <span style={{ fontWeight: 800 }}>{w}</span>
                  <span style={{ height: 30, width: `${(c / total) * 100}%`, minWidth: 6, background: "var(--blue)", border: "var(--border)", borderRadius: 8 }} />
                  <span className="mono">{c}/{total} = {(c / total).toFixed(2)}</span>
                </button>
              ))}
            </div>
            {msg && <p className="feedback try" role="status">{msg}</p>}
            <p className="equation" style={{ marginTop: 12 }}>
              P(next | {focusWord}) = count({focusWord} → next) ÷ {total}
            </p>
          </>
        )}

        {step === 3 && (
          <>
            <label htmlFor="own-text" style={{ fontWeight: 800 }}>Your training text (at least 15 words):</label>
            <textarea
              id="own-text"
              value={custom}
              onChange={(e) => { setCustom(e.target.value.slice(0, 3000)); setOut([]); }}
              rows={5}
              placeholder="My cat likes the sun. The sun likes my cat. My cat sleeps all day..."
              style={{ width: "100%", font: "inherit", fontSize: "1.1rem", padding: 12, border: "var(--border)", borderRadius: 14, marginTop: 6 }}
            />
            {ws.length > 0 && ws.length < 15 && <p className="muted">{15 - ws.length} more words to go.</p>}
          </>
        )}

        {(step === 2 || step === 3) && ws.length >= (step === 3 ? 15 : 1) && (
          <>
            <p style={{ fontWeight: 800, margin: "10px 0 6px" }}>Start word:</p>
            <div className="row">
              {startWords.map((w) => (
                <button key={w} type="button" className="btn btn-sm" aria-pressed={start === w} style={start === w ? { ["--btn-bg" as string]: "var(--blue-soft)" } : undefined} onClick={() => setStart(w)}>
                  {w}
                </button>
              ))}
            </div>
            <div className="controls">
              <Slider label="temperature" value={temp} min={0.2} max={2.5} step={0.1} onChange={setTemp} color="var(--pink)" format={(v) => v.toFixed(1)} />
              <div className="row" style={{ alignItems: "center" }}>
                <button type="button" className="btn btn-blue" onClick={() => generate("greedy")}>Greedy</button>
                <button type="button" className="btn btn-pink" onClick={() => generate("sample")}>🎲 Sample</button>
              </div>
            </div>
            {out.length > 0 && (
              <div className="bubble" style={{ marginTop: 16, fontSize: "clamp(1.3rem,3vw,1.8rem)", fontWeight: 700 }} aria-live="polite">
                {out.join(" ").replace(/ \./g, ".")}
                {canSpeak() && (
                  <button type="button" className="btn btn-sm btn-flat" onClick={() => speak(out.join(" "))} style={{ marginLeft: 8 }}>
                    <IconSpeak size={20} /> Say it
                  </button>
                )}
              </div>
            )}
            <p className="muted" style={{ marginBottom: 0, marginTop: 16 }}>
              Greedy gives the same sentence every time. Run Sample a few times at temperature 0.3, then at 2.0, and compare.
            </p>
          </>
        )}
      </div>
    </LabFrame>
  );
}
