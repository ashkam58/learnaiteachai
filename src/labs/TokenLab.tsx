"use client";

import { useEffect, useMemo, useState } from "react";
import { LabFrame, type LabProps, type LabStep } from "@/learn/LabFrame";
import { tokenize } from "@/practice/tokenizer";
import { sound } from "@/lib/audio";
import { canListen, listenOnce } from "@/lib/voice";
import { IconMic } from "@/components/Icons";

const MINI_VOCAB = ["un", "re", "happi", "ness", "play", "ing", "er", "s", "able", "believ", "help", "ful"];
const CHOP_WORDS = ["unhappiness", "replaying", "unbelievable"];
const DECODE = [
  "robots love pizza",
  "the cat can dance",
  "we learn ai today",
  "my dog is happy",
  "i like music",
  "you can play games",
  "the robot is fast",
  "we love math",
];

const STEPS: LabStep[] = [
  {
    tag: "I do",
    title: "Chop a word",
    say: "Models don't keep every word in the world. They keep a smaller box of pieces, called tokens. Tap the gaps between letters to cut each word into pieces from the box.",
    goal: "Cut all 3 words into pieces that are all in the box.",
  },
  {
    tag: "We do",
    title: "The token chopper",
    say: "Here's the full chopper. Type anything, or tap the mic and say it. Common words stay whole, rare words get chopped. Every piece has an ID number.",
    goal: "Find a new word (not one already here) that chops into 3 or more tokens, and make the text exactly 10 tokens long.",
  },
  {
    tag: "You do",
    title: "Read like a robot",
    say: "A language model never sees letters, only these ID numbers. Can you decode them? Use the ID table if you need it.",
    goal: "Decode 3 messages.",
  },
];

const PALETTE = ["#dfe7ff", "#ffe1eb", "#fff3c4", "#d6f7ea"];

export default function TokenLab({ onComplete }: LabProps) {
  const [step, setStep] = useState(0);

  // step 1: cutting words
  const [cuts, setCuts] = useState<Record<string, number[]>>({});
  const vocab = useMemo(() => new Set(MINI_VOCAB), []);
  const piecesOf = (w: string) => {
    const c = [0, ...(cuts[w] ?? []).slice().sort((a, b) => a - b), w.length];
    return c.slice(0, -1).map((s, i) => w.slice(s, c[i + 1]));
  };
  const wordOk = (w: string) => piecesOf(w).every((p) => vocab.has(p));
  const toggleCut = (w: string, i: number) => {
    sound.snap();
    setCuts((c) => {
      const cur = c[w] ?? [];
      return { ...c, [w]: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i] };
    });
  };
  const allChopped = CHOP_WORDS.every(wordOk);

  // step 2: playground
  const [text, setText] = useState("Unbelievable! The robots are replaying games.");
  const [showIds, setShowIds] = useState(true);
  const [listening, setListening] = useState<null | (() => void)>(null);
  const tokens = useMemo(() => tokenize(text), [text]);
  const words = useMemo(() => text.match(/[A-Za-z]+/g) ?? [], [text]);
  const longWord = words.find((w) => tokenize(w).length >= 3 && !["unbelievable", "replaying"].includes(w.toLowerCase()));
  const [foundLong, setFoundLong] = useState<string | null>(null);
  const [found10, setFound10] = useState(false);
  useEffect(() => {
    if (step !== 1) return;
    if (longWord) setFoundLong(longWord);
    if (tokens.length === 10) setFound10(true);
  }, [tokens.length, longWord, step]);
  useEffect(() => {
    const last = tokens[tokens.length - 1];
    if (last && step === 1) sound.kalimba(last.id % 13, 0.25);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tokens.length]);

  const mic = () => {
    if (listening) {
      listening();
      setListening(null);
      return;
    }
    const stop = listenOnce(
      (t) => setText(t),
      () => setListening(null),
    );
    if (stop) setListening(() => stop);
  };

  // step 3: decoding
  const [round, setRound] = useState(0);
  const [solved, setSolved] = useState(0);
  const [msg, setMsg] = useState("");
  const puzzle = useMemo(() => {
    const i = (round * 3) % DECODE.length;
    const answer = DECODE[i];
    const options = [answer, DECODE[(i + 1) % DECODE.length], DECODE[(i + 5) % DECODE.length]].sort(() => Math.random() - 0.5);
    return { answer, ids: tokenize(answer).map((t) => t.id), options };
  }, [round]);
  const table = useMemo(() => {
    const m = new Map<number, string>();
    for (const o of puzzle.options) for (const t of tokenize(o)) m.set(t.id, t.text.toLowerCase());
    return [...m.entries()].sort((a, b) => a[0] - b[0]);
  }, [puzzle]);
  const pick = (o: string) => {
    if (o === puzzle.answer) {
      sound.correct(solved + 1);
      setSolved((s) => s + 1);
      setMsg(`Yes! ${puzzle.ids.join(" ")} = “${o}”.`);
      setRound((r) => r + 1);
    } else {
      sound.oops();
      setMsg("Not that one. Look up the first ID in the table and compare.");
    }
  };

  const goalMet = [allChopped, !!foundLong && found10, solved >= 3][step];

  return (
    <LabFrame
      steps={STEPS}
      index={step}
      goalMet={goalMet}
      onNext={() => setStep((s) => s + 1)}
      onBack={() => setStep((s) => Math.max(0, s - 1))}
      onComplete={onComplete}
      status={
        step === 0
          ? `${CHOP_WORDS.filter(wordOk).length} of 3 words chopped`
          : step === 1
            ? `${foundLong ? `✓ “${foundLong}”` : "□ 3+ token word"} · ${found10 ? "✓" : "□"} 10-token sentence (now ${tokens.length})`
            : `${solved} of 3 decoded`
      }
    >
      <div className="viz">
        {step === 0 && (
          <>
            <p style={{ marginTop: 0, fontWeight: 700 }}>The box of pieces:</p>
            <div className="row" style={{ marginBottom: 16 }}>
              {MINI_VOCAB.map((v) => (
                <span key={v} className="chip chip-yellow" style={{ fontFamily: "var(--font-mono)", fontSize: "1rem" }}>{v}</span>
              ))}
            </div>
            {CHOP_WORDS.map((w) => {
              const pieces = piecesOf(w);
              const ok = wordOk(w);
              return (
                <div key={w} style={{ marginBottom: 18 }}>
                  <div className="row" style={{ gap: 0, fontFamily: "var(--font-mono)", fontSize: "clamp(1.4rem,4vw,2.2rem)", fontWeight: 700, flexWrap: "nowrap", overflowX: "auto" }}>
                    {w.split("").map((ch, i) => (
                      <span key={i} style={{ display: "inline-flex", alignItems: "center" }}>
                        <span>{ch}</span>
                        {i < w.length - 1 && (
                          <button
                            type="button"
                            aria-label={`Cut after letter ${i + 1}`}
                            aria-pressed={(cuts[w] ?? []).includes(i + 1)}
                            onClick={() => toggleCut(w, i + 1)}
                            data-sfx="none"
                            style={{
                              width: 22,
                              height: 48,
                              border: 0,
                              cursor: "pointer",
                              background: (cuts[w] ?? []).includes(i + 1) ? "#ff3d7f" : "transparent",
                              borderRadius: 6,
                              margin: "0 1px",
                              boxShadow: (cuts[w] ?? []).includes(i + 1) ? "inset 0 0 0 2px #16131a" : "inset 0 0 0 1px #16131a22",
                            }}
                          />
                        )}
                      </span>
                    ))}
                  </div>
                  <div className="row" style={{ marginTop: 6 }}>
                    {pieces.map((p, i) => (
                      <span key={i} className={`chip ${vocab.has(p) ? "chip-mint" : "chip-pink"}`} style={{ fontFamily: "var(--font-mono)" }}>
                        {p} {vocab.has(p) ? "✓" : "?"}
                      </span>
                    ))}
                    {ok && <span className="display" style={{ fontSize: "1.4rem" }}>CHOP!</span>}
                  </div>
                </div>
              );
            })}
          </>
        )}

        {step === 1 && (
          <>
            <label htmlFor="tok-text" style={{ fontWeight: 800 }}>Type anything:</label>
            <div className="row" style={{ flexWrap: "nowrap", alignItems: "stretch", marginTop: 6 }}>
              <textarea
                id="tok-text"
                value={text}
                onChange={(e) => setText(e.target.value.slice(0, 280))}
                rows={2}
                style={{ flex: 1, font: "inherit", fontSize: "1.2rem", padding: 12, border: "var(--border)", borderRadius: 14, minHeight: 70, resize: "vertical" }}
              />
              {canListen() && (
                <button type="button" className={`btn btn-icon ${listening ? "btn-pink" : ""}`} onClick={mic} aria-label={listening ? "Stop listening" : "Say a sentence"} style={{ height: "auto" }}>
                  <IconMic />
                </button>
              )}
            </div>
            <div className="row" style={{ marginTop: 14, gap: 6 }} aria-label={`${tokens.length} tokens`}>
              {tokens.map((t, i) => (
                <span
                  key={i}
                  className="token"
                  style={{ background: PALETTE[i % PALETTE.length], flexDirection: "column", minHeight: 52, padding: "2px 10px", cursor: "default", fontFamily: "var(--font-mono)", borderStyle: t.piece ? "dashed" : "solid" }}
                >
                  <span>{t.text}</span>
                  {showIds && <small style={{ fontSize: "0.75rem", opacity: 0.8 }}>#{t.id}</small>}
                </span>
              ))}
            </div>
            <div className="stat-row">
              <span className="stat">tokens <b>{tokens.length}</b></span>
              <span className="stat">words <b>{words.length}</b></span>
              <span className="stat">characters <b>{text.length}</b></span>
              <span className="stat">tokens per word <b>{words.length ? (tokens.length / words.length).toFixed(2) : "0"}</b></span>
              <label className="toggle-row" style={{ gap: 10 }}>
                <input type="checkbox" className="switch" checked={showIds} onChange={(e) => setShowIds(e.target.checked)} /> IDs
              </label>
            </div>
            <p className="muted" style={{ marginBottom: 0 }}>
              Dashed chips are pieces of a longer word. Spaces are not tokens here; real tokenizers usually glue the space onto the next word.
            </p>
          </>
        )}

        {step === 2 && (
          <>
            <p style={{ marginTop: 0, fontWeight: 700 }}>Message #{round + 1}: the model received</p>
            <p className="big-number" style={{ fontFamily: "var(--font-mono)", fontSize: "clamp(1.8rem,5vw,3rem)" }}>{puzzle.ids.join("  ")}</p>
            <div className="grid grid-2" style={{ alignItems: "start" }}>
              <div className="options" style={{ gridTemplateColumns: "1fr" }}>
                {puzzle.options.map((o) => (
                  <button key={o} type="button" className="btn opt" onClick={() => pick(o)} data-sfx="none">
                    “{o}”
                  </button>
                ))}
              </div>
              <div className="table-wrap">
                <table>
                  <caption className="sr-only">Token ID table</caption>
                  <thead><tr><th>ID</th><th>token</th></tr></thead>
                  <tbody>
                    {table.map(([id, t]) => (
                      <tr key={id}><td className="mono">{id}</td><td className="mono">{t}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            {msg && <p className="feedback try" role="status">{msg}</p>}
          </>
        )}
      </div>
    </LabFrame>
  );
}
