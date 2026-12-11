"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LabFrame, Slider, type LabProps, type LabStep } from "@/learn/LabFrame";
import { sound } from "@/lib/audio";
import { svgPoint } from "./plane";

const STEPS: LabStep[] = [
  {
    tag: "I do",
    title: "Find the bottom by hand",
    say: "This valley is the LOSS: how wrong a model is for each setting of its knob w. Lower is better. Drag the ball to the very bottom. Listen: the pitch drops as the loss drops.",
    goal: "Drag the ball to the lowest point.",
  },
  {
    tag: "We do",
    title: "Which way is downhill?",
    say: "A computer can't see the whole valley. It only feels the slope under its feet. Positive slope means uphill to the right, so step left. Negative slope: step right.",
    goal: "Choose the downhill direction 3 times in a row.",
  },
  {
    tag: "You do",
    title: "Let the slope steer",
    say: "Now the rule does it for us: w_new = w − η × slope. η (eta) is the learning rate, the step size. Press Step and watch the numbers fill in.",
    goal: "Step until the ball is within 0.1 of the bottom.",
  },
  {
    tag: "You do",
    title: "Tune the learning rate",
    say: "Too small: forever. Too big: the ball bounces or flies away. Find a learning rate that reaches the bottom in 3 steps or fewer. Then try one above 1 and watch it explode.",
    goal: "Reach the bottom (within 0.05) in 3 steps or fewer.",
  },
  {
    tag: "Boss",
    title: "The sneaky valley",
    say: "Real loss landscapes are bumpy. Starting at w = 1, the ball gets stuck in a little dip: a local minimum. Change where it starts (drag it) or the learning rate to reach the deepest point.",
    goal: "Reach the deepest valley (the global minimum).",
  },
];

const simple = (w: number) => (w - 3) ** 2;
const simpleSlope = (w: number) => 2 * (w - 3);
const bumpy = (w: number) => 0.12 * (w - 6.5) ** 2 + 1.1 * Math.cos(2.2 * w) + 2.2;
const bumpySlope = (w: number) => (bumpy(w + 1e-4) - bumpy(w - 1e-4)) / 2e-4;
const GLOBAL_MIN = 7.11;
const f2 = (v: number) => (Math.abs(v) < 0.005 ? "0.00" : (Math.abs(v) >= 100 ? v.toExponential(1) : v.toFixed(2)).replace("-", "−"));

export default function DescentLab({ onComplete }: LabProps) {
  const [step, setStep] = useState(0);
  const boss = step === 4;
  const L = boss ? bumpy : simple;
  const dL = boss ? bumpySlope : simpleSlope;
  const dom: [number, number] = boss ? [0, 10] : [-1, 7];
  const yMax = boss ? 9 : 17;

  const [w, setW] = useState(0);
  const [trail, setTrail] = useState<number[]>([]);
  const [lr, setLr] = useState(0.1);
  const [dirStreak, setDirStreak] = useState(0);
  const [dirMsg, setDirMsg] = useState("");
  const [steps, setSteps] = useState(0);
  const [last, setLast] = useState<{ w: number; s: number; nw: number } | null>(null);
  const [exploded, setExploded] = useState(false);
  const [running, setRunning] = useState(false);
  const [reached, setReached] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    setRunning(false);
    setTrail([]);
    setSteps(0);
    setLast(null);
    setReached(false);
    if (step === 0) setW(-0.5);
    if (step === 1) { setW(5.5); setDirStreak(0); setDirMsg(""); }
    if (step === 2) { setW(6.5); setLr(0.1); }
    if (step === 3) { setW(7); setLr(0.1); }
    if (step === 4) { setW(1); setLr(0.05); }
  }, [step]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const X = (v: number) => 50 + ((v - dom[0]) / (dom[1] - dom[0])) * 560;
  const Y = (l: number) => 320 - (Math.min(l, yMax) / yMax) * 290;
  const curve = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 200; i++) {
      const v = dom[0] + ((dom[1] - dom[0]) * i) / 200;
      pts.push(`${X(v).toFixed(1)},${Y(L(v)).toFixed(1)}`);
    }
    return "M" + pts.join("L");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boss]);

  const inView = w >= dom[0] - 0.01 && w <= dom[1] + 0.01;
  const loss = L(w);
  const slope = dL(w);
  const sonify = (nw: number) => sound.note(Math.min(1, L(nw) / yMax), 0.4);

  const onPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!(step === 0 || step === 4) || running || !svgRef.current) return;
    if (e.type === "pointerdown") { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); }
    if (!drag.current) return;
    if (e.type === "pointerup") drag.current = false;
    const p = svgPoint(svgRef.current, e.clientX, e.clientY);
    const nw = Math.max(dom[0], Math.min(dom[1], dom[0] + ((p.x - 50) / 560) * (dom[1] - dom[0])));
    setW(Math.round(nw * 100) / 100);
    sonify(nw);
    if (step === 4) { setTrail([]); setSteps(0); }
  };

  const stepOnce = () => {
    const s = dL(w);
    const nw = w - lr * s;
    setLast({ w, s, nw });
    setTrail((t) => [...t, w].slice(-20));
    setW(nw);
    setSteps((n) => n + 1);
    sonify(nw);
    if (Math.abs(nw - 3) > 50 && !boss) setExploded(true);
    if (step === 3 && Math.abs(nw - 3) < 0.05 && steps + 1 <= 3) setReached(true);
    return nw;
  };

  const run = (n: number) => {
    if (running) return;
    setRunning(true);
    let k = 0;
    let cur = w;
    let count = steps;
    const tick = () => {
      const s = dL(cur);
      const nw = cur - lr * s;
      setLast({ w: cur, s, nw });
      setTrail((t) => [...t, cur].slice(-30));
      cur = nw;
      count++;
      setW(nw);
      setSteps(count);
      sonify(nw);
      if (!boss && Math.abs(nw - 3) > 50) setExploded(true);
      if (step === 3 && Math.abs(nw - 3) < 0.05 && count <= 3) setReached(true);
      k++;
      if (k < n && Math.abs(nw) < 1e6) timer.current = window.setTimeout(tick, 420);
      else setRunning(false);
    };
    tick();
  };

  const resetStart = () => {
    setTrail([]);
    setSteps(0);
    setLast(null);
    setW(step === 4 ? 1 : 7);
  };

  const chooseDir = (dir: -1 | 1) => {
    const down = slope > 0 ? -1 : 1;
    if (dir === down) {
      sound.correct(dirStreak + 1);
      const nw = w + dir * 0.7;
      setDirMsg(`Yes: slope ${f2(slope)} is ${slope > 0 ? "positive" : "negative"}, so downhill is ${dir < 0 ? "left" : "right"}.`);
      setDirStreak((n) => n + 1);
      // jump to a new random spot on the other side sometimes, to keep it honest
      const jump = [0.2, 5.8, 1.1, 6.4, -0.4][(dirStreak + 1) % 5];
      setW(Math.abs(nw - 3) < 0.6 ? jump : nw);
    } else {
      sound.oops();
      setDirMsg(`Not quite. The slope is ${f2(slope)}: ${slope > 0 ? "going right goes UP" : "going left goes UP"}. Step against the slope.`);
      setDirStreak(0);
    }
  };

  const goalMet = [
    Math.abs(w - 3) < 0.15,
    dirStreak >= 3,
    step === 2 && Math.abs(w - 3) < 0.1,
    step === 3 && reached,
    step === 4 && Math.abs(w - GLOBAL_MIN) < 0.25,
  ][step];

  // tangent line
  const tx = 0.9;
  const t1 = [w - tx, L(w) - tx * slope];
  const t2 = [w + tx, L(w) + tx * slope];
  const factor = Math.abs(1 - 2 * lr);
  const lrVerdict = boss ? "" : factor < 0.02 ? "lands in one step" : factor < 1 && lr < 0.5 ? "smooth roll" : factor < 0.99 ? "bounces, but settles" : factor <= 1.01 ? "bounces forever" : "explodes!";

  return (
    <LabFrame
      steps={STEPS}
      index={step}
      goalMet={goalMet}
      onNext={() => setStep((s) => s + 1)}
      onBack={() => setStep((s) => Math.max(0, s - 1))}
      onComplete={onComplete}
      status={
        step === 1
          ? `${dirStreak} of 3 in a row`
          : step === 3
            ? `${steps} step${steps === 1 ? "" : "s"} taken${exploded ? " · you made it explode!" : ""}`
            : `w = ${f2(w)}, loss = ${f2(loss)}`
      }
    >
      <div className="viz">
        <div className="equation" aria-live="polite">
          {step >= 2 && last ? (
            <>
              w_new = <span className="v1">{f2(last.w)}</span> − <span className="v3">{f2(lr)}</span> × <span className="v2">{f2(last.s)}</span> ={" "}
              <span className="v4">{f2(last.nw)}</span>
            </>
          ) : (
            <>
              {boss ? "bumpy loss" : "L(w) = (w − 3)²"} · w = <span className="v1">{f2(w)}</span> · loss = <span className="v4">{f2(loss)}</span>
              {step >= 1 && (
                <>
                  {" "}· slope = <span className="v2">{f2(slope)}</span>
                </>
              )}
            </>
          )}
        </div>
        <svg
          ref={svgRef}
          viewBox="0 0 660 360"
          style={{ marginTop: 12, cursor: step === 0 || boss ? "grab" : "default" }}
          role="img"
          aria-label={`Loss curve. Ball at w ${f2(w)}, loss ${f2(loss)}.`}
          onPointerDown={onPointer}
          onPointerMove={onPointer}
          onPointerUp={onPointer}
        >
          <defs>
            <linearGradient id="valley" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d6f7ea" />
              <stop offset="1" stopColor="#7ff0c6" />
            </linearGradient>
          </defs>
          <path d={`${curve}L${X(dom[1])},330L${X(dom[0])},330Z`} fill="url(#valley)" opacity={0.6} />
          <path d={curve} fill="none" stroke="#16131a" strokeWidth={4} />
          <line x1={40} y1={330} x2={620} y2={330} stroke="#16131a" strokeWidth={2.5} />
          {Array.from({ length: dom[1] - dom[0] + 1 }, (_, i) => dom[0] + i).map((v) => (
            <g key={v}>
              <line x1={X(v)} y1={326} x2={X(v)} y2={336} stroke="#16131a" strokeWidth={2} />
              <text x={X(v)} y={356} fontSize={20} textAnchor="middle" fontWeight={700}>{v}</text>
            </g>
          ))}
          {boss && (
            <g>
              <line x1={X(GLOBAL_MIN)} y1={Y(bumpy(GLOBAL_MIN)) + 14} x2={X(GLOBAL_MIN)} y2={326} stroke="#ff3d7f" strokeDasharray="4 4" strokeWidth={2} />
              <text x={X(GLOBAL_MIN)} y={Y(bumpy(GLOBAL_MIN)) + 34} textAnchor="middle" fontSize={14} fontWeight={800}>deepest</text>
            </g>
          )}
          {trail.filter((t) => t >= dom[0] && t <= dom[1]).map((t, i) => (
            <circle key={i} cx={X(t)} cy={Y(L(t)) - 14} r={6} fill="#ffd23f" stroke="#16131a" strokeWidth={2} opacity={0.35 + (i / trail.length) * 0.5} />
          ))}
          {step >= 1 && inView && (
            <line x1={X(t1[0])} y1={Y(t1[1]) - 14} x2={X(t2[0])} y2={Y(t2[1]) - 14} stroke="#ff3d7f" strokeWidth={4} strokeLinecap="round" />
          )}
          {inView ? (
            <g transform={`translate(${X(w)}, ${Y(L(w)) - 14})`}>
              <circle r={14} fill="#2d5bff" stroke="#16131a" strokeWidth={3} />
              <circle r={4} cx={-4} cy={-4} fill="#fff" />
            </g>
          ) : (
            <text x={330} y={40} textAnchor="middle" fontSize={26} fontWeight={800} fill="#c41d58">
              The ball flew off the chart! w = {f2(w)}
            </text>
          )}
        </svg>

        {step === 1 && (
          <>
            <div className="row" style={{ justifyContent: "center", marginTop: 10 }}>
              <button type="button" className="btn btn-lg" onClick={() => chooseDir(-1)} data-sfx="none">◀ Step left</button>
              <button type="button" className="btn btn-lg" onClick={() => chooseDir(1)} data-sfx="none">Step right ▶</button>
            </div>
            {dirMsg && <p className="feedback try" role="status">{dirMsg}</p>}
          </>
        )}

        {step >= 2 && (
          <>
            <div className="controls">
              <Slider label="learning rate η" value={lr} min={step === 2 ? 0.1 : 0.02} max={step === 2 ? 0.1 : boss ? 0.8 : 1.1} step={0.02} onChange={setLr} disabled={step === 2 || running} color="var(--yellow)" format={(v) => v.toFixed(2)} />
              <div className="stat-row" style={{ alignItems: "center" }}>
                <span className="stat">steps <b>{steps}</b></span>
                {step === 3 && <span className="stat">η {lrVerdict}</span>}
              </div>
            </div>
            <div className="row" style={{ marginTop: 8 }}>
              <button type="button" className="btn btn-blue" onClick={stepOnce} disabled={running || !inView}>Step</button>
              {step >= 3 && <button type="button" className="btn btn-pink" onClick={() => run(step === 3 ? 3 : 40)} disabled={running}>▶ Run {step === 3 ? "3 steps" : "40 steps"}</button>}
              {step >= 3 && <button type="button" className="btn" onClick={resetStart} disabled={running}>Reset ball</button>}
            </div>
            {boss && (
              <p className="muted" style={{ marginBottom: 0 }}>
                Drag the ball to choose a new starting point, then Run. Engineers also use momentum and random restarts to escape local minima.
              </p>
            )}
          </>
        )}
      </div>
    </LabFrame>
  );
}
