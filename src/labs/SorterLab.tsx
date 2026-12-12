"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LabFrame, Slider, type LabProps, type LabStep } from "@/learn/LabFrame";
import { useDragDrop } from "@/learn/useDragDrop";
import { sound } from "@/lib/audio";
import { burst } from "@/lib/fx";

type Kind = "lemon" | "orange";
interface Fruit { id: string; kind: Kind; size: number }

const TRAIN: Fruit[] = [
  { id: "a", kind: "lemon", size: 5.0 },
  { id: "b", kind: "orange", size: 7.9 },
  { id: "c", kind: "lemon", size: 6.1 },
  { id: "d", kind: "orange", size: 9.1 },
  { id: "e", kind: "lemon", size: 5.6 },
  { id: "f", kind: "orange", size: 7.3 },
  { id: "g", kind: "lemon", size: 6.7 },
  { id: "h", kind: "orange", size: 8.4 },
];
const TEST: Fruit[] = [
  { id: "t1", kind: "lemon", size: 5.4 },
  { id: "t2", kind: "orange", size: 8.8 },
  { id: "t3", kind: "lemon", size: 6.4 },
  { id: "t4", kind: "orange", size: 7.6 },
  { id: "t5", kind: "orange", size: 7.1 },
];
const GIANT: Fruit = { id: "boss", kind: "lemon", size: 8.2 };

const STEPS: LabStep[] = [
  {
    tag: "We do",
    title: "Label the data",
    say: "I'm Pixel, a sorting robot. I don't know any fruit yet! Drag each fruit into the right basket. Those labelled examples are my training data.",
    goal: "Sort all 8 fruits into the right baskets.",
  },
  {
    tag: "I do",
    title: "Find the fence",
    say: "Bad news: my camera only measures SIZE, not colour. Here are the same fruits on a size ruler. Watch me try fences in slow motion, then drag the fence so every lemon is on the left.",
    goal: "Place the fence so all 8 training fruits are on the correct side.",
  },
  {
    tag: "You do",
    title: "Test on new fruit",
    say: "A rule is only good if it works on fruit it has never seen. Your fence is now my rule. For each new fruit, predict what I will say, then we check the truth.",
    goal: "Predict the robot's answer for all 5 test fruits.",
  },
  {
    tag: "Boss",
    title: "The giant lemon",
    say: "Uh-oh. A giant 8.2 cm lemon just rolled in. Think about what my size-only rule will say, and how to fix me for good.",
    goal: "Predict the robot, then choose the fix that really works.",
  },
];

export function FruitIcon({ kind, size = 48, ring }: { kind: Kind; size?: number; ring?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden>
      {ring && <circle cx="30" cy="31" r="28" fill="none" stroke="#ff3d7f" strokeWidth="4" strokeDasharray="6 4" />}
      {kind === "lemon" ? (
        <>
          <ellipse cx="30" cy="32" rx="22" ry="16" fill="#ffd23f" stroke="#16131a" strokeWidth="3" />
          <path d="M7 32 l-4 -2 M53 32 l4 -2" stroke="#16131a" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="22" cy="27" rx="6" ry="3" fill="#fff6c4" />
        </>
      ) : (
        <>
          <circle cx="30" cy="33" r="21" fill="#ff8a1f" stroke="#16131a" strokeWidth="3" />
          <path d="M30 12 q8 -6 14 -2 q-6 7 -14 2z" fill="#16c68a" stroke="#16131a" strokeWidth="2.5" />
          <circle cx="23" cy="27" r="4" fill="#ffc48a" />
        </>
      )}
    </svg>
  );
}

const iconSize = (s: number) => 28 + (s - 4.5) * 7;

export default function SorterLab({ onComplete }: LabProps) {
  const [step, setStep] = useState(0);

  // step 1: labelling
  const order = useMemo(() => [...TRAIN].sort(() => Math.random() - 0.5), []);
  const [placed, setPlaced] = useState<Record<string, Kind>>({});
  const [nudge, setNudge] = useState("");
  const dd = useDragDrop((id, zone) => {
    const f = TRAIN.find((x) => x.id === id);
    if (!f || placed[id]) return;
    if (zone === f.kind) {
      sound.snap();
      sound.kalimba(Object.keys(placed).length + 2);
      setPlaced((p) => ({ ...p, [id]: f.kind }));
      setNudge("");
    } else {
      sound.oops();
      setNudge(f.kind === "lemon" ? "Look again: that one is yellow and pointy. Lemons basket!" : "Look again: that one is orange and round. Oranges basket!");
    }
  }, { onMiss: () => setNudge("Almost! Let go when the basket glows yellow. Or tap the fruit, then tap a basket.") });
  const allPlaced = Object.keys(placed).length === TRAIN.length;

  // step 2: fence
  const [fence, setFence] = useState(4.6);
  const [demo, setDemo] = useState(false);
  const correct = TRAIN.filter((f) => (f.size < fence ? "lemon" : "orange") === f.kind).length;
  const demoTimer = useRef<number | null>(null);
  const runDemo = () => {
    if (demo) return;
    setDemo(true);
    let t = 4.5;
    const tick = () => {
      t += 0.06;
      setFence(t);
      const c = TRAIN.filter((f) => (f.size < t ? "lemon" : "orange") === f.kind).length;
      sound.note(c / TRAIN.length, 0.3);
      if (t < 9.6) demoTimer.current = window.setTimeout(tick, 45);
      else {
        setFence(4.6);
        setDemo(false);
      }
    };
    tick();
  };
  useEffect(() => () => { if (demoTimer.current) clearTimeout(demoTimer.current); }, []);
  const fenceOk = !demo && correct === TRAIN.length;

  // step 3: test
  const [testIdx, setTestIdx] = useState(0);
  const [testLog, setTestLog] = useState<{ said: Kind; truth: Kind; predicted: Kind }[]>([]);
  const ruleSays = (s: number): Kind => (s < fence ? "lemon" : "orange");
  const testDone = testLog.length === TEST.length;
  const predictTest = (k: Kind) => {
    const f = TEST[testIdx];
    const said = ruleSays(f.size);
    if (k !== said) {
      sound.oops();
      setNudge(`Check your rule: is ${f.size} smaller than ${fence.toFixed(2)}? The robot follows the rule, not the colour.`);
      return;
    }
    setNudge("");
    sound.correct(testIdx + 1);
    setTestLog((l) => [...l, { said, truth: f.kind, predicted: k }]);
    setTestIdx((i) => Math.min(i + 1, TEST.length - 1));
  };
  const testAcc = testLog.filter((l) => l.said === l.truth).length;

  // step 4: boss
  const [bossSaid, setBossSaid] = useState<Kind | null>(null);
  const [fix, setFix] = useState<string | null>(null);
  const bossGoal = bossSaid !== null && fix === "colour";

  const goalMet = [allPlaced, fenceOk, testDone, bossGoal][step];

  const status =
    step === 0 ? `${Object.keys(placed).length} of 8 sorted` : step === 1 ? `${correct} of 8 on the correct side` : step === 2 ? `${testLog.length} of 5 tested` : undefined;

  const X = (s: number) => 40 + ((s - 4.5) / (9.8 - 4.5)) * 620;

  return (
    <LabFrame steps={STEPS} index={step} goalMet={goalMet} onNext={() => { setStep((s) => s + 1); setNudge(""); }} onBack={() => setStep((s) => Math.max(0, s - 1))} onComplete={onComplete} status={status}>
      {step === 0 && (
        <div className="viz">
          <p style={{ fontWeight: 700, marginTop: 0 }}>Drag (or tap, then tap a basket):</p>
          <div className="row" style={{ minHeight: 70, marginBottom: 14 }}>
            {order.filter((f) => !placed[f.id]).map((f) => (
              <div key={f.id} className={`token${dd.selected === f.id ? " selected" : ""}`} style={{ opacity: dd.dragging === f.id ? 0.3 : 1, padding: 4 }} aria-label={`${f.kind}, ${f.size} centimetres`} {...dd.bind(f.id, <FruitIcon kind={f.kind} size={iconSize(f.size) + 12} />)}>
                <FruitIcon kind={f.kind} size={iconSize(f.size)} />
              </div>
            ))}
            {allPlaced && <p className="display" style={{ fontSize: "2rem", margin: 0 }}>ALL LABELLED!</p>}
          </div>
          <div className="drop-pair">
            {(["lemon", "orange"] as Kind[]).map((k) => (
              <div key={k} {...dd.zone(k)} aria-label={`${k === "lemon" ? "Lemons" : "Oranges"} basket`} role="button">
                <strong style={{ width: "100%", fontSize: "1.1rem" }}>{k === "lemon" ? "🍋 Lemons" : "🍊 Oranges"}</strong>
                {TRAIN.filter((f) => placed[f.id] === k).map((f) => (
                  <FruitIcon key={f.id} kind={k} size={Math.min(40, iconSize(f.size))} />
                ))}
              </div>
            ))}
          </div>
          {nudge && <p className="feedback try" role="status">{nudge}</p>}
          {dd.ghost}
        </div>
      )}

      {step === 1 && (
        <div className="viz">
          <svg viewBox="0 0 700 250" role="img" aria-label={`Size ruler with a fence at ${fence.toFixed(2)} centimetres. ${correct} of 8 fruits on the correct side.`}>
            <rect x={40} y={20} width={X(fence) - 40} height={160} fill="#fff3c4" />
            <rect x={X(fence)} y={20} width={660 - X(fence)} height={160} fill="#ffe3cc" />
            <text x={50} y={44} fontWeight={800} fontSize={18}>lemon side</text>
            <text x={650} y={44} fontWeight={800} fontSize={18} textAnchor="end">orange side</text>
            {TRAIN.map((f, i) => {
              const wrong = (f.size < fence ? "lemon" : "orange") !== f.kind;
              const s = iconSize(f.size);
              return (
                <g key={f.id} transform={`translate(${X(f.size) - s / 2}, ${(i % 2 ? 110 : 64) - s / 2 + 20})`}>
                  <FruitIcon kind={f.kind} size={s} ring={wrong} />
                </g>
              );
            })}
            <line x1={40} y1={200} x2={660} y2={200} stroke="#16131a" strokeWidth={3} />
            {[5, 6, 7, 8, 9].map((v) => (
              <g key={v}>
                <line x1={X(v)} y1={194} x2={X(v)} y2={208} stroke="#16131a" strokeWidth={3} />
                <text x={X(v)} y={232} textAnchor="middle" fontSize={18} fontWeight={700}>{v} cm</text>
              </g>
            ))}
            <g>
              <line x1={X(fence)} y1={14} x2={X(fence)} y2={206} stroke="#2d5bff" strokeWidth={6} />
              <rect x={X(fence) - 26} y={2} width={52} height={26} rx={8} fill="#2d5bff" stroke="#16131a" strokeWidth={3} />
              <text x={X(fence)} y={21} textAnchor="middle" fill="#fff" fontWeight={800} fontSize={15}>{fence.toFixed(2)}</text>
            </g>
          </svg>
          <Slider label="Fence position (cm)" value={fence} min={4.5} max={9.8} step={0.05} onChange={setFence} disabled={demo} color="var(--blue)" format={(v) => v.toFixed(2)} />
          <div className="row">
            <button type="button" className="btn btn-yellow" onClick={runDemo} disabled={demo}>
              ▶ Show me in slow motion
            </button>
            <span className="stat">Accuracy <b>{Math.round((correct / 8) * 100)}%</b></span>
          </div>
          <p className="muted" style={{ marginBottom: 0 }}>Pink rings mark fruit on the wrong side. Listen: the notes climb as accuracy goes up.</p>
        </div>
      )}

      {step === 2 && (
        <div className="viz">
          <div className="equation" aria-label="The robot's rule">
            <span className="v3">if</span> size &lt; <span className="v1">{fence.toFixed(2)}</span>: say <span className="v4">&quot;lemon&quot;</span>{"  "}
            <span className="v3">else</span>: say <span className="v2">&quot;orange&quot;</span>
          </div>
          {!testDone ? (
            <div className="center" style={{ marginTop: 18 }}>
              <p style={{ fontWeight: 700 }}>New fruit #{testIdx + 1}: a mystery fruit, size</p>
              <p className="big-number" style={{ margin: "0 0 10px" }}>{TEST[testIdx].size} cm</p>
              <p style={{ fontWeight: 700 }}>What will the robot say?</p>
              <div className="row" style={{ justifyContent: "center" }}>
                <button type="button" className="btn btn-yellow btn-lg" onClick={() => predictTest("lemon")} data-sfx="none">Lemon</button>
                <button type="button" className="btn btn-lg" style={{ ["--btn-bg" as string]: "#ff8a1f" }} onClick={() => predictTest("orange")} data-sfx="none">Orange</button>
              </div>
            </div>
          ) : (
            <p className="big-number center" style={{ marginTop: 18 }}>Test accuracy: {testAcc}/5</p>
          )}
          {nudge && <p className="feedback try" role="status">{nudge}</p>}
          <div className="row" style={{ marginTop: 14 }}>
            {testLog.map((l, i) => (
              <div key={i} className="stat" style={{ background: l.said === l.truth ? "var(--mint-soft)" : "var(--pink-soft)" }}>
                <FruitIcon kind={l.truth} size={30} /> robot said {l.said} · {l.said === l.truth ? "right" : "wrong"}
              </div>
            ))}
          </div>
          {testDone && (
            <p className="feedback good">
              {testAcc === 5
                ? "Perfect on new fruit! Your rule generalises."
                : `The robot got ${testAcc} of 5 new fruit right. Test data shows mistakes that training data hid. That's exactly why we test.`}
            </p>
          )}
        </div>
      )}

      {step === 3 && (
        <div className="viz">
          <div className="row" style={{ alignItems: "center" }}>
            <FruitIcon kind="lemon" size={120} />
            <div>
              <p className="big-number" style={{ margin: 0 }}>{GIANT.size} cm</p>
              <p style={{ margin: 0, fontWeight: 700 }}>It is really a lemon. Your fence is at {fence.toFixed(2)} cm.</p>
            </div>
          </div>
          <p style={{ fontWeight: 700 }}>1. What does the size-only robot say?</p>
          <div className="row">
            {(["lemon", "orange"] as Kind[]).map((k) => (
              <button
                key={k}
                type="button"
                className={`btn ${bossSaid === k ? (ruleSays(GIANT.size) === k ? "btn-mint" : "btn-pink") : ""}`}
                onClick={() => {
                  setBossSaid(k);
                  if (ruleSays(GIANT.size) === k) { sound.correct(2); burst("OOPS!", "pink"); } else sound.oops();
                }}
                data-sfx="none"
              >
                {k}
              </button>
            ))}
          </div>
          {bossSaid && (
            <p className={`feedback ${ruleSays(GIANT.size) === bossSaid ? "good" : "try"}`}>
              {ruleSays(GIANT.size) === bossSaid
                ? `Right: ${GIANT.size} is not smaller than ${fence.toFixed(2)}, so the robot says orange. Wrong answer, but the rule worked exactly as written!`
                : `The robot only follows its rule: ${GIANT.size} < ${fence.toFixed(2)} is false, so it says orange.`}
            </p>
          )}
          {bossSaid && (
            <>
              <p style={{ fontWeight: 700 }}>2. What is the best fix?</p>
              <div className="options">
                {[
                  { id: "move", t: "Move the fence to 8.5 cm" },
                  { id: "colour", t: "Give the robot a second feature: colour" },
                  { id: "harder", t: "Tell the robot to try harder" },
                ].map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    className={`btn opt ${fix === o.id ? (o.id === "colour" ? "is-right" : "is-wrong") : ""}`}
                    onClick={() => {
                      setFix(o.id);
                      if (o.id === "colour") { sound.levelUp(); burst("GENIUS!", "mint"); } else sound.oops();
                    }}
                    data-sfx="none"
                  >
                    {o.t}
                  </button>
                ))}
              </div>
              {fix === "move" && (
                <p className="feedback try">
                  Try it: with the fence at 8.5, the oranges of 7.3, 7.9 and 8.4 cm become “lemons”. Training accuracy falls to{" "}
                  {TRAIN.filter((f) => (f.size < 8.5 ? "lemon" : "orange") === f.kind).length}/8. Fixing one fruit broke three.
                </p>
              )}
              {fix === "harder" && <p className="feedback try">A rule can't try harder. It can only use the information it gets.</p>}
              {fix === "colour" && (
                <div className="feedback good">
                  <p style={{ marginTop: 0 }}>Yes! With two features, size and yellowness, the giant lemon is easy to spot. Next episode, a neuron learns to draw that line itself.</p>
                  <svg viewBox="0 0 320 180" style={{ maxWidth: 420 }} role="img" aria-label="Scatter plot: lemons high on yellowness, oranges low, giant lemon also high">
                    <line x1={30} y1={160} x2={310} y2={160} stroke="#16131a" strokeWidth={2} />
                    <line x1={30} y1={10} x2={30} y2={160} stroke="#16131a" strokeWidth={2} />
                    <text x={170} y={178} fontSize={12} textAnchor="middle">size →</text>
                    <text x={10} y={90} fontSize={12} transform="rotate(-90 10 90)" textAnchor="middle">yellowness →</text>
                    <line x1={30} y1={95} x2={310} y2={95} stroke="#2d5bff" strokeWidth={3} strokeDasharray="8 5" />
                    {TRAIN.map((f) => (
                      <g key={f.id} transform={`translate(${30 + (f.size - 4.5) * 50 - 12}, ${(f.kind === "lemon" ? 40 : 120) - 12 + (f.size % 1) * 10})`}>
                        <FruitIcon kind={f.kind} size={24} />
                      </g>
                    ))}
                    <g transform={`translate(${30 + (8.2 - 4.5) * 50 - 16}, ${34})`}>
                      <FruitIcon kind="lemon" size={32} ring />
                    </g>
                  </svg>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </LabFrame>
  );
}
