"use client";

import { useEffect, useRef, useState } from "react";
import { LabFrame, Slider, type LabProps, type LabStep } from "@/learn/LabFrame";
import { sound } from "@/lib/audio";
import { clipHalfPlane, lineInBox, svgPoint, toPath, type Pt } from "./plane";

type Labeled = { p: Pt; y: 0 | 1 };

const SET_A: Labeled[] = [
  { p: [1, 2], y: 1 }, { p: [2, 1], y: 1 }, { p: [3, 3], y: 1 }, { p: [0, 3.5], y: 1 }, { p: [2.5, 0.5], y: 1 },
  { p: [-2, -1], y: 0 }, { p: [-1, -3], y: 0 }, { p: [-3, 0], y: 0 }, { p: [0.5, -2.5], y: 0 },
];
const SET_B: Labeled[] = [
  { p: [2, -1], y: 1 }, { p: [3, 1], y: 1 }, { p: [4, -2], y: 1 }, { p: [1, -3], y: 1 }, { p: [3, -3.5], y: 1 },
  { p: [-2, 1], y: 0 }, { p: [-1, 3], y: 0 }, { p: [-3, -1], y: 0 }, { p: [-0.5, 2], y: 0 }, { p: [-3.5, 2.5], y: 0 },
];

const STEPS: LabStep[] = [
  {
    tag: "I do",
    title: "Multiply, add, decide",
    say: "A neuron takes inputs (a point's x₁ and x₂), multiplies each by a weight, adds a bias, and fires if the total z is above 0. Drag the yellow star around and watch z change.",
    goal: "Drag the star into the blue “fires” zone and then into the quiet zone.",
  },
  {
    tag: "We do",
    title: "Slide with the bias",
    say: "Now the neuron must say YES to blue circles and NO to pink squares. The weights are locked at 1. Turn only the bias knob and watch the line slide without turning.",
    goal: "Get all 9 dots on the correct side using only the bias.",
  },
  {
    tag: "You do",
    title: "Turn with the weights",
    say: "New dots, new problem: sliding is not enough now, the line has to turn. Weights control the angle. Use all three knobs.",
    goal: "Get all 10 dots right.",
  },
  {
    tag: "Create",
    title: "Let it learn by itself",
    say: "This is the magic of machine learning. Start from zero and let the neuron fix itself one mistake at a time: w ← w + η·(y − ŷ)·x. Watch it in slow motion.",
    goal: "Train until the neuron gets every dot right.",
  },
];

const R = 5;
const S = 46;
const X = (x: number) => 250 + x * S;
const Y = (y: number) => 250 - y * S;
const BOX: Pt[] = [[-R, -R], [R, -R], [R, R], [-R, R]];
const f1 = (v: number) => (Math.round(v * 100) / 100).toFixed(Math.abs(v) < 10 ? 1 : 0);
const sgn = (v: number) => (v < 0 ? `(−${f1(-v)})` : f1(v));
const sgnPt = (v: number) => (v < 0 ? `−${-v}` : String(v));

export default function NeuronLab({ onComplete }: LabProps) {
  const [step, setStep] = useState(0);
  const [w1, setW1] = useState(1);
  const [w2, setW2] = useState(1);
  const [b, setB] = useState(-1);
  const [star, setStar] = useState<Pt>([-2.5, -1.5]);
  const [visited, setVisited] = useState({ on: false, off: false });
  const [focusPt, setFocusPt] = useState<number | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [training, setTraining] = useState(false);
  const [trainIdx, setTrainIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);
  const timer = useRef<number | null>(null);
  const lastOut = useRef<number | null>(null);

  // set up each step
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    setTraining(false);
    setTrainIdx(null);
    if (step === 0) { setW1(1); setW2(1); setB(-1); }
    if (step === 1) { setW1(1); setW2(1); setB(-5); }
    if (step === 2) { setW1(1); setW2(1); setB(0); }
    if (step === 3) { setW1(0); setW2(0); setB(0); setLog([]); }
  }, [step]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const data = step === 1 ? SET_A : step >= 2 ? SET_B : [];
  const z = (p: Pt) => w1 * p[0] + w2 * p[1] + b;
  const out = (p: Pt) => (z(p) > 0 ? 1 : 0);
  const correct = data.filter((d) => out(d.p) === d.y).length;
  const acc = data.length ? correct / data.length : 0;

  // sonify accuracy as the knobs move
  useEffect(() => {
    if (data.length && !training) sound.note(acc, 0.3);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w1, w2, b]);

  const starZ = z(star);
  const starOut = starZ > 0 ? 1 : 0;
  useEffect(() => {
    if (step !== 0) return;
    if (lastOut.current !== null && lastOut.current !== starOut) {
      if (starOut) sound.kalimba(7); else sound.kalimba(2);
    }
    lastOut.current = starOut;
    setVisited((v) => ({ on: v.on || starOut === 1, off: v.off || starOut === 0 }));
  }, [starOut, step]);

  const onPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    if (step !== 0 || !svgRef.current) return;
    if (e.type === "pointerdown") {
      dragging.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!dragging.current) return;
    const p = svgPoint(svgRef.current, e.clientX, e.clientY);
    const x = Math.max(-R, Math.min(R, (p.x - 250) / S));
    const y = Math.max(-R, Math.min(R, (250 - p.y) / S));
    setStar([Math.round(x * 2) / 2, Math.round(y * 2) / 2]);
    if (e.type === "pointerup") dragging.current = false;
  };

  // perceptron training, one point per tick
  const trainState = useRef({ w1: 0, w2: 0, b: 0, i: 0, errorsThisEpoch: 0, epoch: 1 });
  const trainStep = () => {
    const s = trainState.current;
    const d = SET_B[s.i];
    const zz = s.w1 * d.p[0] + s.w2 * d.p[1] + s.b;
    const pred = zz > 0 ? 1 : 0;
    const err = d.y - pred;
    const lr = 0.5;
    setTrainIdx(s.i);
    if (err !== 0) {
      s.w1 += lr * err * d.p[0];
      s.w2 += lr * err * d.p[1];
      s.b += lr * err;
      s.errorsThisEpoch++;
      sound.oops();
      const line = `Epoch ${s.epoch}: point (${sgnPt(d.p[0])}, ${sgnPt(d.p[1])}) wanted ${d.y}, got ${pred} → w₁ = ${f1(s.w1)}, w₂ = ${f1(s.w2)}, b = ${f1(s.b)}`;
      setLog((l) => [line, ...l].slice(0, 6));
    } else {
      sound.kalimba(4 + s.i % 5, 0.35);
    }
    setW1(s.w1); setW2(s.w2); setB(s.b);
    s.i++;
    if (s.i >= SET_B.length) {
      const clean = s.errorsThisEpoch === 0;
      const line = `— end of epoch ${s.epoch}: ${s.errorsThisEpoch} correction${s.errorsThisEpoch === 1 ? "" : "s"}${clean ? " · every dot right, training stops!" : ""}`;
      setLog((l) => [line, ...l].slice(0, 6));
      s.i = 0; s.errorsThisEpoch = 0; s.epoch++;
      if (clean) return false;
    }
    return true;
  };
  const runTraining = () => {
    if (training) return;
    trainState.current = { w1: 0, w2: 0, b: 0, i: 0, errorsThisEpoch: 0, epoch: 1 };
    setLog([]);
    setTraining(true);
    const tick = () => {
      const more = trainStep();
      if (more && trainState.current.epoch < 30) timer.current = window.setTimeout(tick, 380);
      else { setTraining(false); setTrainIdx(null); }
    };
    tick();
  };

  const pos = clipHalfPlane(BOX, w1, w2, b);
  const seg = lineInBox(w1, w2, b, R);
  const goalMet = [visited.on && visited.off, step === 1 && correct === SET_A.length, step === 2 && correct === SET_B.length, step === 3 && !training && correct === SET_B.length && log.length > 0][step];
  const shown = step === 0 ? null : focusPt !== null ? data[focusPt] : trainIdx !== null ? SET_B[trainIdx] : null;

  return (
    <LabFrame
      steps={STEPS}
      index={step}
      goalMet={goalMet}
      onNext={() => setStep((s) => s + 1)}
      onBack={() => setStep((s) => Math.max(0, s - 1))}
      onComplete={onComplete}
      status={step === 0 ? `Star output: ${starOut} (${starOut ? "fires" : "quiet"})` : `${correct} of ${data.length} correct`}
    >
      <div className="viz">
        <div className="equation" aria-live="polite">
          z = <span className="v1">{f1(w1)}</span>·x₁ + <span className="v2">{sgn(w2)}</span>·x₂ + <span className="v3">{sgn(b)}</span>
          {step === 0 && (
            <>
              {"  "}→ at ★({star[0]}, {star[1]}): z = <span className="v4">{f1(starZ)}</span> → output <span className="v4">{starOut}</span>
            </>
          )}
          {shown && (
            <>
              {"  "}→ at ({shown.p[0]}, {shown.p[1]}): z = <span className="v4">{f1(z(shown.p))}</span>
            </>
          )}
        </div>
        <svg
          ref={svgRef}
          viewBox="0 0 500 500"
          style={{ marginTop: 12, maxHeight: "62vh", cursor: step === 0 ? "grab" : "default" }}
          role="img"
          aria-label={`Coordinate plane with the neuron's decision line. ${step === 0 ? `Star at ${star[0]}, ${star[1]}.` : `${correct} of ${data.length} points correct.`}`}
          onPointerDown={onPointer}
          onPointerMove={onPointer}
          onPointerUp={onPointer}
        >
          <rect x={X(-R)} y={Y(R)} width={2 * R * S} height={2 * R * S} fill="#fff1e6" />
          <path d={toPath(pos, X, Y)} fill="#dfe7ff" />
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((g) => (
            <g key={g} stroke={g === 0 ? "#16131a" : "#16131a22"} strokeWidth={g === 0 ? 2.5 : 1}>
              <line x1={X(g)} y1={Y(-R)} x2={X(g)} y2={Y(R)} />
              <line x1={X(-R)} y1={Y(g)} x2={X(R)} y2={Y(g)} />
            </g>
          ))}
          <text x={X(R) - 6} y={Y(0) - 8} textAnchor="end" fontSize={16} fontWeight={700}>x₁</text>
          <text x={X(0) + 8} y={Y(R) + 18} fontSize={16} fontWeight={700}>x₂</text>
          {seg && <line x1={X(seg[0][0])} y1={Y(seg[0][1])} x2={X(seg[1][0])} y2={Y(seg[1][1])} stroke="#2d5bff" strokeWidth={5} strokeLinecap="round" />}
          <text x={X(-R) + 10} y={Y(R) + 26} fontSize={15} fontWeight={800} fill="#1a3bc4">blue zone: fires (z &gt; 0)</text>
          {data.map((d, i) => {
            const ok = out(d.p) === d.y;
            const active = trainIdx === i || focusPt === i;
            return (
              <g
                key={i}
                transform={`translate(${X(d.p[0])}, ${Y(d.p[1])})`}
                onPointerEnter={() => setFocusPt(i)}
                onPointerLeave={() => setFocusPt(null)}
                onClick={() => setFocusPt(i)}
                style={{ cursor: "pointer" }}
              >
                {active && <circle r={22} fill="none" stroke="#ffd23f" strokeWidth={6} />}
                {d.y === 1 ? (
                  <circle r={12} fill="#2d5bff" stroke="#16131a" strokeWidth={3} />
                ) : (
                  <rect x={-11} y={-11} width={22} height={22} rx={3} fill="#ff3d7f" stroke="#16131a" strokeWidth={3} />
                )}
                {!ok && <circle r={18} fill="none" stroke="#16131a" strokeWidth={2.5} strokeDasharray="5 4" />}
              </g>
            );
          })}
          {step === 0 && (
            <g transform={`translate(${X(star[0])}, ${Y(star[1])})`} style={{ cursor: "grab" }}>
              <path d="M0,-20 L6,-6 L20,-6 L9,3 L13,18 L0,9 L-13,18 L-9,3 L-20,-6 L-6,-6Z" fill="#ffd23f" stroke="#16131a" strokeWidth={3} />
            </g>
          )}
        </svg>
        {step > 0 && (
          <div className="controls">
            <Slider label="weight w₁" value={w1} min={-3} max={3} step={0.1} onChange={setW1} disabled={step === 1 || training} color="#9fb6ff" format={f1} />
            <Slider label="weight w₂" value={w2} min={-3} max={3} step={0.1} onChange={setW2} disabled={step === 1 || training} color="#ff9cbd" format={f1} />
            <Slider label="bias b" value={b} min={-6} max={6} step={0.5} onChange={setB} disabled={training} color="var(--yellow)" format={f1} />
          </div>
        )}
        {step === 0 && (
          <div className="stat-row">
            <span className="stat">x₁ <b>{star[0]}</b></span>
            <span className="stat">x₂ <b>{star[1]}</b></span>
            <span className="stat">z <b>{f1(starZ)}</b></span>
            <span className="stat" style={{ background: starOut ? "var(--blue-soft)" : "var(--pink-soft)" }}>
              output <b>{starOut}</b>
            </span>
          </div>
        )}
        {step === 3 && (
          <div style={{ marginTop: 12 }}>
            <div className="row">
              <button type="button" className="btn btn-pink" onClick={runTraining} disabled={training}>
                ▶ {log.length ? "Train again from zero" : "Train from zero"}
              </button>
              <span className="stat">learning rate η <b>0.5</b></span>
            </div>
            <ol className="solution" style={{ listStyle: "none", padding: 0 }} aria-live="polite">
              {log.map((l, i) => (
                <li key={i} style={{ opacity: 1 - i * 0.13 }}>{l}</li>
              ))}
            </ol>
          </div>
        )}
        <p className="muted" style={{ margin: "10px 0 0" }}>
          Blue circles should get YES (1), pink squares NO (0). A dashed ring means that dot is on the wrong side. Tap a dot to see its z.
        </p>
      </div>
    </LabFrame>
  );
}
