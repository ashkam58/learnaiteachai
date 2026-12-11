"use client";

import { useMemo, useRef, useState } from "react";
import { Slider } from "@/learn/LabFrame";
import { sound } from "@/lib/audio";
import { createRng } from "@/lib/rng";
import { C, Code, Seg, Stat, WidgetFrame, fmt, polyEval, polyFit, svgXY, useRunner } from "./kit";

const gauss = (r: ReturnType<typeof createRng>) => { let s = 0; for (let i = 0; i < 6; i++) s += r.next(); return (s - 3) / Math.sqrt(0.5); };

/* ---------------- supervised-learning: overfitting ---------------- */
export function OverfitLab() {
  const pts = useMemo(() => { const r = createRng(12); return Array.from({ length: 14 }, (_, i) => { const x = -1 + (2 * i) / 13; return [x, Math.sin(2.6 * x) + gauss(r) * 0.18]; }); }, []);
  const train = pts.filter((_, i) => i % 2 === 0);
  const test = pts.filter((_, i) => i % 2 === 1);
  const [deg, setDeg] = useState(1);
  const errs = useMemo(() => Array.from({ length: 10 }, (_, d) => {
    const c = polyFit(train.map((p) => p[0]), train.map((p) => p[1]), d, 1e-9);
    const mse = (s: number[][]) => s.reduce((t, p) => t + (p[1] - polyEval(c, p[0])) ** 2, 0) / s.length;
    return { tr: mse(train), te: mse(test), c };
  }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const best = errs.reduce((b, e, i) => (e.te < errs[b].te ? i : b), 0);
  const c = errs[deg].c;
  const X = (x: number) => 330 + x * 290, Y = (y: number) => 140 - y * 70;
  const clip = (y: number) => Math.max(-1.9, Math.min(1.9, y));
  const cap = (v: number) => Math.min(v, 1.5);
  return (
    <WidgetFrame
      title="Too simple, just right, too wiggly"
      say="Blue points train the model; pink points are new data it has never seen. Raise the polynomial degree: training error keeps falling, but test error tells the real story."
      goal="Find the degree with the lowest test error."
      done={deg === best}
      onReset={() => setDeg(1)}
    >
      <svg className="wsvg" viewBox="0 0 660 280" role="img" aria-label={`Degree ${deg} polynomial`}>
        <path className="anim" d={"M" + Array.from({ length: 121 }, (_, i) => { const x = -1 + i / 60; return `${X(x)},${Y(clip(polyEval(c, x)))}`; }).join("L")} fill="none" stroke={C.ink} strokeWidth={4} />
        {train.map((p, i) => <circle key={`a${i}`} cx={X(p[0])} cy={Y(p[1])} r={8} fill={C.blue} stroke={C.ink} strokeWidth={2} />)}
        {test.map((p, i) => <rect key={`b${i}`} x={X(p[0]) - 7} y={Y(p[1]) - 7} width={14} height={14} fill={C.pink} stroke={C.ink} strokeWidth={2} />)}
      </svg>
      <Slider label="polynomial degree" value={deg} min={0} max={9} step={1} onChange={(v) => { setDeg(v); sound.note(1 - Math.min(1, errs[v].te), 0.4); }} color={C.yellow} />
      <svg className="wsvg" viewBox="0 0 660 130" role="img" aria-label="Train and test error for each degree">
        {errs.map((e, i) => (
          <g key={i}>
            <rect className="anim" x={30 + i * 62} y={110 - cap(e.tr) * 60} width={24} height={cap(e.tr) * 60} fill={C.blue} stroke={C.ink} strokeWidth={1.5} />
            <rect className="anim" x={56 + i * 62} y={110 - cap(e.te) * 60} width={24} height={cap(e.te) * 60} fill={C.pink} stroke={C.ink} strokeWidth={1.5} />
            <text x={55 + i * 62} y={126} textAnchor="middle" fontSize={12} fontWeight={i === deg ? 900 : 600}>{i}</text>
          </g>
        ))}
      </svg>
      <div className="row"><Stat label="train error" value={fmt(errs[deg].tr, 3)} /><Stat label="test error" value={fmt(errs[deg].te, 3)} tone={deg === best ? "good" : undefined} /><span className="chip">{deg <= 1 ? "underfitting" : deg >= 6 ? "overfitting: memorising" : "sweet spot zone"}</span></div>
    </WidgetFrame>
  );
}

/* ---------------- k-nearest neighbours ---------------- */
export function KNNLab() {
  const pts = useMemo(() => { const r = createRng(5); return Array.from({ length: 40 }, (_, i) => { const c = i % 2; return { x: (c ? 6 : 4) + gauss(r) * 1.4, y: (c ? 5.5 : 4.5) + gauss(r) * 1.4, c }; }); }, []);
  const [k, setK] = useState(3);
  const [q, setQ] = useState({ x: 5, y: 5 });
  const [disagree, setDisagree] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const near = (p: { x: number; y: number }, kk: number) => [...pts].sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, kk);
  const predict = (p: { x: number; y: number }, kk: number) => (near(p, kk).filter((n) => n.c === 1).length * 2 > kk ? 1 : 0);
  const S = 60, X = (v: number) => 20 + v * S, Y = (v: number) => 20 + (10 - v) * S * 0.5;
  const grid = useMemo(() => { const g: { x: number; y: number; c: number }[] = []; for (let i = 0; i < 32; i++) for (let j = 0; j < 20; j++) { const p = { x: (i + 0.5) * (10 / 32), y: (j + 0.5) * 0.5 }; g.push({ ...p, c: predict(p, k) }); } return g; }, [k]); // eslint-disable-line react-hooks/exhaustive-deps
  const nn = near(q, k);
  const votes = nn.filter((n) => n.c === 1).length;
  const place = (e: React.MouseEvent) => {
    if (!svg.current) return;
    const p = svgXY(svg.current, e);
    const nq = { x: (p.x - 20) / S, y: 10 - (p.y - 20) / (S * 0.5) };
    setQ(nq);
    if (predict(nq, 1) !== predict(nq, 7)) setDisagree(true);
    sound.kalimba(predict(nq, k) ? 8 : 3);
  };
  return (
    <WidgetFrame
      title="k-nearest neighbours"
      say="Tap anywhere to drop a new point. It looks at its k nearest neighbours and takes a vote. The background shows what the model would say everywhere."
      goal="Find a spot where k = 1 and k = 7 give different answers."
      done={disagree}
      onReset={() => { setK(3); setDisagree(false); }}
    >
      <svg ref={svg} className="wsvg" viewBox="0 0 640 340" role="img" aria-label={`Query point classified with k = ${k}`} onClick={place} style={{ cursor: "crosshair" }}>
        {grid.map((g, i) => <rect key={i} x={X(g.x) - 9.4} y={Y(g.y) - 7.5} width={18.8} height={15} fill={g.c ? C.pinkSoft : C.blueSoft} />)}
        {nn.map((n, i) => <line key={i} x1={X(q.x)} y1={Y(q.y)} x2={X(n.x)} y2={Y(n.y)} stroke={C.ink} strokeWidth={2} strokeDasharray="5 4" />)}
        {pts.map((p, i) => (p.c ? <rect key={i} x={X(p.x) - 7} y={Y(p.y) - 7} width={14} height={14} fill={C.pink} stroke={C.ink} strokeWidth={2} /> : <circle key={i} cx={X(p.x)} cy={Y(p.y)} r={7} fill={C.blue} stroke={C.ink} strokeWidth={2} />))}
        <g className="anim" style={{ transform: `translate(${X(q.x)}px, ${Y(q.y)}px)` }}>
          <path d="M0,-15 L4,-4 L15,-4 L6,3 L9,14 L0,7 L-9,14 L-6,3 L-15,-4 L-4,-4Z" fill={C.yellow} stroke={C.ink} strokeWidth={2.5} />
        </g>
      </svg>
      <Slider label="k" value={k} min={1} max={15} step={2} onChange={setK} color={C.yellow} />
      <div className="row"><Stat label="votes" value={`${votes} pink · ${k - votes} blue`} /><Stat label="prediction" value={votes * 2 > k ? "pink ■" : "blue ●"} /><Stat label="k=1 says" value={predict(q, 1) ? "pink" : "blue"} /><Stat label="k=7 says" value={predict(q, 7) ? "pink" : "blue"} /></div>
    </WidgetFrame>
  );
}

/* ---------------- linear-models: fit the line ---------------- */
export function LineFitLab() {
  const pts = useMemo(() => { const r = createRng(17); return Array.from({ length: 10 }, (_, i) => { const x = 0.5 + i; return [x, 0.6 * x + 1.5 + gauss(r) * 0.7]; }); }, []);
  const [m, setM] = useState(0);
  const [b, setB] = useState(4);
  const [lam, setLam] = useState(0);
  const [byButton, setByButton] = useState(false);
  const { run, running } = useRunner();
  const mse = (mm: number, bb: number) => pts.reduce((s, p) => s + (p[1] - (mm * p[0] + bb)) ** 2, 0) / pts.length;
  const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const sxy = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0), sxx = pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
  const ols = { m: sxy / sxx, b: my - (sxy / sxx) * mx };
  const ridgeM = sxy / (sxx + lam), ridge = { m: ridgeM, b: my - ridgeM * mx };
  const best = mse(ols.m, ols.b), cur = mse(m, b);
  const S = 40, X = (x: number) => 30 + x * S, Y = (y: number) => 430 - y * S;
  const solve = () => run(async (pause) => { setByButton(true); let mm = m, bb = b; for (let i = 0; i < 25; i++) { mm += (ols.m - mm) * 0.25; bb += (ols.b - bb) * 0.25; setM(mm); setB(bb); await pause(40); } setM(ols.m); setB(ols.b); sound.levelUp(); });
  return (
    <WidgetFrame
      title="Fit the line by hand"
      say="Each pink square's area is one squared error. Turn the slope and intercept knobs to make the total area as small as you can. That total is what least squares minimises."
      goal="Get your error within 10% of the best possible line, by hand."
      done={!byButton && cur <= best * 1.1}
      onReset={() => { setM(0); setB(4); setLam(0); setByButton(false); }}
    >
      <svg className="wsvg" viewBox="0 0 480 450" role="img" aria-label={`Line y = ${fmt(m)}x + ${fmt(b)}, mean squared error ${fmt(cur)}`} style={{ maxHeight: 420 }}>
        {pts.map((p, i) => { const r = p[1] - (m * p[0] + b); const side = Math.abs(r) * S; return <rect key={`s${i}`} className="anim" x={X(p[0])} y={r > 0 ? Y(p[1]) : Y(p[1]) - side} width={side} height={side} fill={C.pink} opacity={0.35} stroke={C.pink} />; })}
        <line x1={X(0)} y1={Y(b)} x2={X(11)} y2={Y(m * 11 + b)} stroke={C.blue} strokeWidth={4} />
        {lam > 0 && <line x1={X(0)} y1={Y(ridge.b)} x2={X(11)} y2={Y(ridge.m * 11 + ridge.b)} stroke={C.mint} strokeWidth={3} strokeDasharray="8 5" />}
        {pts.map((p, i) => <circle key={i} cx={X(p[0])} cy={Y(p[1])} r={7} fill={C.yellow} stroke={C.ink} strokeWidth={2} />)}
        <line x1={X(0)} y1={Y(0)} x2={X(11)} y2={Y(0)} stroke={C.ink} strokeWidth={2} />
      </svg>
      <div className="controls">
        <Slider label="slope w" value={m} min={-1} max={2} step={0.02} onChange={(v) => { setM(v); setByButton(false); }} color={C.blue} format={(v) => v.toFixed(2)} />
        <Slider label="intercept b" value={b} min={-2} max={6} step={0.05} onChange={(v) => { setB(v); setByButton(false); }} color={C.yellow} format={(v) => v.toFixed(2)} />
        <Slider label="ridge strength (green line)" value={lam} min={0} max={200} step={5} onChange={setLam} color={C.mint} />
      </div>
      <div className="row">
        <Stat label="your error (MSE)" value={fmt(cur, 3)} tone={cur <= best * 1.1 ? "good" : "bad"} />
        <Stat label="best possible" value={fmt(best, 3)} />
        <button type="button" className="btn btn-sm" onClick={solve} disabled={running}>▶ Show least squares</button>
      </div>
      <Code>{`LinearRegression().fit(X, y)   # w ≈ ${fmt(ols.m, 2)}, b ≈ ${fmt(ols.b, 2)}\nRidge(alpha=${lam})            # w shrinks to ${fmt(ridge.m, 2)}`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- naive-bayes: 1000 emails ---------------- */
export function BayesLab() {
  const [prior, setPrior] = useState(0.2);
  const [pws, setPws] = useState(0.9);
  const [pwh, setPwh] = useState(0.1);
  const spam = Math.round(prior * 1000);
  const spamW = Math.round(spam * pws);
  const hamW = Math.round((1000 - spam) * pwh);
  const post = spamW / Math.max(1, spamW + hamW);
  const kinds = [...Array(spamW).fill("sw"), ...Array(spam - spamW).fill("s"), ...Array(hamW).fill("hw"), ...Array(1000 - spam - hamW).fill("h")];
  const done = prior <= 0.02 && pws >= 0.9 && post < 0.2;
  return (
    <WidgetFrame
      title="1,000 emails and one suspicious word"
      say="Pink dots are spam, blue are normal mail. Dark, outlined dots contain the word “prize”. Of all the outlined dots, what share is spam? That's P(spam | word)."
      goal="Make spam rare (prior ≤ 2%) with a 90%+ detector, and see the posterior stay below 20%."
      done={done}
      onReset={() => { setPrior(0.2); setPws(0.9); setPwh(0.1); }}
    >
      <svg className="wsvg" viewBox="0 0 640 260" role="img" aria-label={`${spamW + hamW} emails contain the word; ${spamW} of them are spam`}>
        {kinds.map((k, i) => {
          const x = 14 + (i % 50) * 12.4, y = 14 + Math.floor(i / 50) * 12.4;
          const isSpam = k[0] === "s", word = k.endsWith("w");
          return <circle key={i} cx={x} cy={y} r={4.6} fill={isSpam ? (word ? C.pink : C.pinkSoft) : word ? C.blue : C.blueSoft} stroke={word ? C.ink : "none"} strokeWidth={word ? 1.6 : 0} style={{ transition: "fill .3s" }} />;
        })}
      </svg>
      <div className="controls">
        <Slider label="P(spam): the prior" value={prior} min={0.01} max={0.5} step={0.01} onChange={setPrior} color={C.pink} format={(v) => `${Math.round(v * 100)}%`} />
        <Slider label="P(word | spam)" value={pws} min={0.5} max={0.99} step={0.01} onChange={setPws} color={C.yellow} format={(v) => `${Math.round(v * 100)}%`} />
        <Slider label="P(word | normal mail)" value={pwh} min={0.01} max={0.3} step={0.01} onChange={setPwh} color={C.blue} format={(v) => `${Math.round(v * 100)}%`} />
      </div>
      <div className="row" style={{ alignItems: "center" }}>
        <span className="big-number" style={{ fontSize: "3rem" }}>{Math.round(post * 100)}%</span>
        <span>of emails with the word are spam = {spamW} ÷ ({spamW} + {hamW})</span>
      </div>
      <Code>{`P(spam | word) = P(word | spam)·P(spam) / P(word)\n               = ${pws}×${prior} / (${pws}×${prior} + ${pwh}×${fmt(1 - prior, 2)}) ≈ ${fmt(post, 3)}`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- trees: find the best split ---------------- */
export function TreeSplitLab() {
  const pts = useMemo(() => { const r = createRng(23); return Array.from({ length: 40 }, (_, i) => { const c = i % 2; return { x: c ? 4.2 + r.next() * 5.5 : 0.3 + r.next() * 5.4, y: 0.3 + r.next() * 9.4, c }; }); }, []);
  const [axis, setAxis] = useState<"x" | "y">("x");
  const [t, setT] = useState(2);
  const { run, running } = useRunner();
  const gini = (s: typeof pts) => { if (!s.length) return 0; const p = s.filter((q) => q.c === 1).length / s.length; return 1 - p * p - (1 - p) * (1 - p); };
  const split = (a: "x" | "y", th: number) => { const L = pts.filter((p) => p[a] < th), R = pts.filter((p) => p[a] >= th); return { L, R, w: (L.length * gini(L) + R.length * gini(R)) / pts.length }; };
  const { L, R, w } = split(axis, t);
  const scan = () => run(async (pause) => { let best = { t: 0, w: 1 }; for (let th = 0.25; th <= 9.75; th += 0.25) { setT(th); const s = split(axis, th); if (s.w < best.w) best = { t: th, w: s.w }; sound.note(1 - s.w * 2, 0.2); await pause(55); } setT(best.t); sound.correct(3); });
  const S = 34, X = (v: number) => 20 + v * S * 1.7, Y = (v: number) => 20 + (10 - v) * S * 0.8;
  return (
    <WidgetFrame
      title="Find the best split"
      say="A decision tree asks one yes/no question at a time, like “is x < 4.5?”. Gini impurity measures how mixed each side is (0 = pure). Find the question that makes the sides purest."
      goal="Find a split with weighted Gini below 0.2."
      done={w < 0.2}
      onReset={() => { setAxis("x"); setT(2); }}
    >
      <Seg value={axis} onChange={(v) => { setAxis(v); setT(5); }} options={[{ v: "x", label: "split on x (vertical line)" }, { v: "y", label: "split on y (horizontal line)" }]} />
      <svg className="wsvg" viewBox="0 0 640 310" role="img" aria-label={`Split ${axis} < ${t}: weighted Gini ${fmt(w, 3)}`}>
        {axis === "x" ? (
          <><rect x={20} y={14} width={X(t) - 20} height={290} fill={C.blueSoft} opacity={0.6} /><line className="anim" x1={X(t)} x2={X(t)} y1={10} y2={300} stroke={C.ink} strokeWidth={4} /></>
        ) : (
          <><rect x={20} y={Y(t)} width={600} height={300 - Y(t)} fill={C.blueSoft} opacity={0.6} /><line className="anim" x1={20} x2={620} y1={Y(t)} y2={Y(t)} stroke={C.ink} strokeWidth={4} /></>
        )}
        {pts.map((p, i) => (p.c ? <rect key={i} x={X(p.x) - 7} y={Y(p.y) - 7} width={14} height={14} fill={C.pink} stroke={C.ink} strokeWidth={2} /> : <circle key={i} cx={X(p.x)} cy={Y(p.y)} r={7} fill={C.blue} stroke={C.ink} strokeWidth={2} />))}
      </svg>
      <Slider label={`${axis} threshold`} value={t} min={0} max={10} step={0.25} onChange={setT} color={C.yellow} format={(v) => v.toFixed(2)} />
      <div className="row">
        <Stat label={`left (${axis} < ${t})`} value={`${L.length} pts, Gini ${fmt(gini(L), 2)}`} />
        <Stat label="right" value={`${R.length} pts, Gini ${fmt(gini(R), 2)}`} />
        <Stat label="weighted Gini" value={fmt(w, 3)} tone={w < 0.2 ? "good" : "bad"} />
        <button type="button" className="btn btn-sm" onClick={scan} disabled={running}>▶ Scan all thresholds</button>
      </div>
      <Code>{`if ${axis} < ${t}:  predict ${L.filter((p) => p.c).length * 2 > L.length ? "pink" : "blue"}\nelse:  predict ${R.filter((p) => p.c).length * 2 > R.length ? "pink" : "blue"}`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- neural-networks: forward pass ---------------- */
const W1 = [[1.0, -0.8], [-0.6, 1.2], [0.9, 0.9]];
const B1 = [0, 0, -0.5];
const W2 = [[1.2, -0.7, 0.4], [-0.9, 1.1, 0.3]];
export function NetForward() {
  const [x, setX] = useState([1, -0.5]);
  const [t, setT] = useState(1);
  const { run, running } = useRunner();
  const z1 = W1.map((r, i) => r[0] * x[0] + r[1] * x[1] + B1[i]);
  const h = z1.map((v) => Math.max(0, v));
  const z2 = W2.map((r) => r.reduce((s, w, j) => s + w * h[j], 0));
  const e = z2.map((v) => Math.exp(v - Math.max(...z2)));
  const p = e.map((v) => v / e.reduce((s, q) => s + q, 0));
  const done = p[1] > 0.6 && h.some((v) => v === 0);
  const IN = [[80, 90], [80, 210]], HID = [[320, 50], [320, 150], [320, 250]], OUT = [[560, 100], [560, 200]];
  const fire = () => run(async (pause) => { for (let k = 0; k <= 20; k++) { setT(k / 20); await pause(35); } sound.correct(3); });
  const dot = (a: number[], b: number[], s: number) => ({ cx: a[0] + (b[0] - a[0]) * s, cy: a[1] + (b[1] - a[1]) * s });
  return (
    <WidgetFrame
      title="Watch a forward pass"
      say="Inputs flow along weighted wires (blue = positive, pink = negative, thicker = stronger). Hidden neurons apply ReLU, so negative totals become 0. Softmax turns the outputs into probabilities."
      goal="Move the inputs so class B gets over 60% while at least one hidden neuron is switched off (0)."
      done={done}
      onReset={() => setX([1, -0.5])}
    >
      <svg className="wsvg" viewBox="0 0 640 300" role="img" aria-label={`Output probabilities A ${Math.round(p[0] * 100)}%, B ${Math.round(p[1] * 100)}%`}>
        {IN.map((a, i) => HID.map((b, j) => <line key={`a${i}${j}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={W1[j][i] > 0 ? C.blue : C.pink} strokeWidth={1 + Math.abs(W1[j][i]) * 4} opacity={0.8} />))}
        {HID.map((a, j) => OUT.map((b, k) => <line key={`b${j}${k}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={W2[k][j] > 0 ? C.blue : C.pink} strokeWidth={1 + Math.abs(W2[k][j]) * 4} opacity={h[j] === 0 ? 0.15 : 0.8} />))}
        {running && IN.map((a, i) => HID.map((b, j) => <circle key={`d${i}${j}`} r={6} fill={C.yellow} stroke={C.ink} {...dot(a, b, Math.min(1, t * 2))} />))}
        {running && t > 0.5 && HID.map((a, j) => (h[j] > 0 ? OUT.map((b, k) => <circle key={`e${j}${k}`} r={6} fill={C.yellow} stroke={C.ink} {...dot(a, b, (t - 0.5) * 2)} />) : null))}
        {IN.map((a, i) => <g key={i}><circle cx={a[0]} cy={a[1]} r={30} fill={C.yellowSoft} stroke={C.ink} strokeWidth={3} /><text x={a[0]} y={a[1] + 6} textAnchor="middle" fontWeight={800}>{fmt(x[i], 1)}</text></g>)}
        {HID.map((a, j) => <g key={j}><circle cx={a[0]} cy={a[1]} r={30} fill={h[j] === 0 ? "#e8e4ee" : C.mintSoft} stroke={C.ink} strokeWidth={3} /><text x={a[0]} y={a[1] + 6} textAnchor="middle" fontWeight={800}>{fmt(h[j], 2)}</text></g>)}
        {OUT.map((a, k) => <g key={k}><circle cx={a[0]} cy={a[1]} r={34} fill={k ? C.pinkSoft : C.blueSoft} stroke={C.ink} strokeWidth={3} /><text x={a[0]} y={a[1] - 2} textAnchor="middle" fontWeight={800}>{k ? "B" : "A"}</text><text x={a[0]} y={a[1] + 16} textAnchor="middle" fontSize={13} fontWeight={800}>{Math.round(p[k] * 100)}%</text></g>)}
      </svg>
      <div className="controls">
        <Slider label="input x₁" value={x[0]} min={-2} max={2} step={0.1} onChange={(v) => setX([v, x[1]])} color={C.yellow} format={(v) => v.toFixed(1)} />
        <Slider label="input x₂" value={x[1]} min={-2} max={2} step={0.1} onChange={(v) => setX([x[0], v])} color={C.yellow} format={(v) => v.toFixed(1)} />
      </div>
      <div className="row"><button type="button" className="btn btn-pink" onClick={fire} disabled={running}>▶ Fire the network</button><Stat label="hidden (after ReLU)" value={`[${h.map((v) => fmt(v, 2)).join(", ")}]`} /></div>
      <Code>{`h = relu(W1 @ x + b1) = [${h.map((v) => fmt(v, 2)).join(", ")}]\np = softmax(W2 @ h)    = [${p.map((v) => fmt(v, 3)).join(", ")}]`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- cross-validation ---------------- */
export function KFoldLab() {
  const data = useMemo(() => { const r = createRng(31); return r.shuffle(Array.from({ length: 20 }, (_, i) => { const c = i % 2; return { v: (c ? 6 : 4) + gauss(r) * 1.3, c }; })); }, []);
  const [k, setK] = useState(5);
  const [fold, setFold] = useState(-1);
  const [scores, setScores] = useState<number[]>([]);
  const [asked, setAsked] = useState<{ k: number; ans: number | null } | null>(null);
  const { run, running } = useRunner();
  const foldOf = (i: number) => Math.floor((i * k) / data.length);
  const go = () => run(async (pause) => {
    setScores([]);
    setAsked(null);
    const sc: number[] = [];
    for (let f = 0; f < k; f++) {
      setFold(f);
      const tr = data.filter((_, i) => foldOf(i) !== f), va = data.filter((_, i) => foldOf(i) === f);
      const m0 = tr.filter((d) => !d.c).reduce((s, d) => s + d.v, 0) / Math.max(1, tr.filter((d) => !d.c).length);
      const m1 = tr.filter((d) => d.c).reduce((s, d) => s + d.v, 0) / Math.max(1, tr.filter((d) => d.c).length);
      const acc = va.filter((d) => (Math.abs(d.v - m1) < Math.abs(d.v - m0) ? 1 : 0) === d.c).length / va.length;
      sc.push(acc);
      setScores([...sc]);
      sound.kalimba(3 + f);
      await pause(650);
    }
    setFold(-1);
    setAsked({ k, ans: null });
  });
  const mean = scores.length ? scores.reduce((s, x) => s + x, 0) / scores.length : 0;
  const sd = scores.length ? Math.sqrt(scores.reduce((s, x) => s + (x - mean) ** 2, 0) / scores.length) : 0;
  return (
    <WidgetFrame
      title="k-fold cross-validation"
      say="The data is cut into k folds. Each fold takes a turn as the validation set (yellow) while the rest trains the model. Averaging the k scores is far more trustworthy than one lucky split."
      goal="Run cross-validation, then answer: how many models did it train?"
      done={!!asked && asked.ans === asked.k}
      onReset={() => { setScores([]); setAsked(null); setFold(-1); }}
    >
      <Slider label="k (folds)" value={k} min={2} max={10} step={1} onChange={(v) => { setK(v); setScores([]); setAsked(null); }} color={C.yellow} />
      <div className="row" style={{ gap: 3, flexWrap: "nowrap", overflowX: "auto" }}>
        {data.map((d, i) => (
          <span key={i} className="cell" style={{ minWidth: 28, minHeight: 44, background: foldOf(i) === fold ? C.yellow : d.c ? C.pinkSoft : C.blueSoft, borderBottomWidth: foldOf(i) !== foldOf(i + 1) ? 2 : 2, marginRight: foldOf(i) !== foldOf(i + 1) && i < data.length - 1 ? 8 : 0, fontSize: "0.7rem" }}>{foldOf(i) + 1}</span>
        ))}
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <button type="button" className="btn btn-pink" onClick={go} disabled={running}>▶ Run {k}-fold CV</button>
        {scores.map((s, i) => <span key={i} className="chip" style={{ animation: "rise .3s ease both" }}>fold {i + 1}: {Math.round(s * 100)}%</span>)}
      </div>
      {scores.length === k && <div className="row" style={{ marginTop: 8 }}><Stat label="mean" value={`${Math.round(mean * 100)}%`} /><Stat label="spread (std)" value={`±${Math.round(sd * 100)}%`} /></div>}
      {asked && (
        <div className="row" style={{ marginTop: 10 }}>
          <strong>How many models were trained?</strong>
          {[1, asked.k - 1, asked.k, data.length].map((o) => (
            <button key={o} type="button" className={`btn btn-sm${asked.ans === o ? (o === asked.k ? " btn-mint" : " btn-pink") : ""}`} onClick={() => { setAsked({ ...asked, ans: o }); if (o === asked.k) sound.correct(3); else sound.oops(); }} data-sfx="none">{o}</button>
          ))}
        </div>
      )}
      <Code>{`cross_val_score(model, X, y, cv=${k})   # trains ${k} models, one per fold`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- evaluation-metrics: threshold slider ---------------- */
export function ThresholdLab() {
  const { neg, pos } = useMemo(() => { const r = createRng(44); const clamp = (v: number) => Math.max(0.01, Math.min(0.99, v)); return { neg: Array.from({ length: 200 }, () => clamp(0.3 + gauss(r) * 0.11)), pos: Array.from({ length: 60 }, () => clamp(0.7 + gauss(r) * 0.11)) }; }, []);
  const [th, setTh] = useState(0.8);
  const TP = pos.filter((s) => s >= th).length, FN = pos.length - TP, FP = neg.filter((s) => s >= th).length, TN = neg.length - FP;
  const prec = TP + FP ? TP / (TP + FP) : 1, rec = TP / pos.length, f1 = prec + rec ? (2 * prec * rec) / (prec + rec) : 0, acc = (TP + TN) / (pos.length + neg.length);
  const bins = (arr: number[]) => { const c = Array(20).fill(0); arr.forEach((s) => c[Math.min(19, Math.floor(s * 20))]++); return c; };
  const bn = bins(neg), bp = bins(pos);
  const roc = Array.from({ length: 101 }, (_, i) => { const t = i / 100; return [neg.filter((s) => s >= t).length / neg.length, pos.filter((s) => s >= t).length / pos.length]; });
  const done = rec >= 0.9 && prec >= 0.7;
  return (
    <WidgetFrame
      title="Precision, recall and the threshold"
      say="The model gives every transaction a fraud score. Blue = genuine, pink = fraud. Everything right of the line gets flagged. Slide it and watch the confusion matrix change."
      goal="Find a threshold with recall ≥ 0.90 and precision ≥ 0.70."
      done={done}
      onReset={() => setTh(0.8)}
    >
      <svg className="wsvg" viewBox="0 0 640 200" role="img" aria-label={`Threshold ${th}: precision ${fmt(prec, 2)}, recall ${fmt(rec, 2)}`}>
        {bn.map((c, i) => <rect key={`n${i}`} x={20 + i * 30} y={170 - c * 3.2} width={28} height={c * 3.2} fill={C.blue} opacity={0.7} />)}
        {bp.map((c, i) => <rect key={`p${i}`} x={20 + i * 30} y={170 - c * 3.2} width={28} height={c * 3.2} fill={C.pink} opacity={0.8} />)}
        <rect x={20 + th * 600} y={10} width={600 - th * 600} height={160} fill={C.yellow} opacity={0.18} />
        <line className="anim" x1={20 + th * 600} x2={20 + th * 600} y1={6} y2={176} stroke={C.ink} strokeWidth={4} />
        <text x={24 + th * 600} y={22} fontSize={13} fontWeight={800}>flagged →</text>
        <line x1={20} y1={170} x2={620} y2={170} stroke={C.ink} strokeWidth={2} />
        <text x={20} y={190} fontSize={12} fontWeight={700}>score 0</text><text x={620} y={190} textAnchor="end" fontSize={12} fontWeight={700}>1</text>
      </svg>
      <Slider label="threshold" value={th} min={0.05} max={0.95} step={0.01} onChange={(v) => { setTh(v); sound.note(f1, 0.3); }} color={C.yellow} format={(v) => v.toFixed(2)} />
      <div className="row" style={{ alignItems: "flex-start", gap: 18 }}>
        <div className="cell-grid" style={{ gridTemplateColumns: "90px 90px 90px" }}>
          <span /><span className="cell" style={{ background: C.yellowSoft }}>pred genuine</span><span className="cell" style={{ background: C.yellowSoft }}>pred fraud</span>
          <span className="cell" style={{ background: C.yellowSoft }}>genuine</span><span className="cell good">TN {TN}</span><span className="cell bad">FP {FP}</span>
          <span className="cell" style={{ background: C.yellowSoft }}>fraud</span><span className="cell bad">FN {FN}</span><span className="cell good">TP {TP}</span>
        </div>
        <div style={{ flex: "1 1 220px" }}>
          {[["precision", prec, C.blue], ["recall", rec, C.pink], ["F1", f1, C.mint], ["accuracy", acc, C.yellow]].map(([n, v, col]) => (
            <div key={n as string} className="row" style={{ flexWrap: "nowrap", marginBottom: 6 }}>
              <span style={{ width: 80, fontWeight: 700 }}>{n as string}</span>
              <span className="bar-h" style={{ width: `${(v as number) * 70}%`, background: col as string, height: 20 }} />
              <span className="mono">{fmt(v as number, 2)}</span>
            </div>
          ))}
        </div>
        <svg viewBox="0 0 140 140" width={140} height={140} role="img" aria-label="ROC curve">
          <rect x={10} y={10} width={120} height={120} fill={C.paper} stroke={C.ink} strokeWidth={2} />
          <polyline points={roc.map(([f, t]) => `${10 + f * 120},${130 - t * 120}`).join(" ")} fill="none" stroke={C.blue} strokeWidth={3} />
          <circle cx={10 + (FP / neg.length) * 120} cy={130 - rec * 120} r={6} fill={C.yellow} stroke={C.ink} strokeWidth={2} />
          <text x={70} y={8} textAnchor="middle" fontSize={10} fontWeight={800}>ROC</text>
        </svg>
      </div>
    </WidgetFrame>
  );
}

/* ---------------- pipelines: build and run ---------------- */
const PSTEPS = ["Impute missing age", "Scale numbers", "One-hot encode plan", "Train the model"];
export function PipelineLab() {
  const [order, setOrder] = useState<string[]>([]);
  const [trace, setTrace] = useState<{ step: string; row: string; error?: string }[]>([]);
  const [ok, setOk] = useState(false);
  const { run, running } = useRunner();
  const go = () => run(async (pause) => {
    setTrace([]);
    let age: number | null = null;
    let plan: string | number[] = "pro";
    let scaled = false;
    const show = () => `age=${age === null ? "NaN" : fmt(age, 2)}, plan=${Array.isArray(plan) ? `[${plan.join(", ")}]` : `"${plan}"`}`;
    const t: { step: string; row: string; error?: string }[] = [{ step: "raw row", row: show() }];
    setTrace([...t]);
    await pause(500);
    for (const s of order) {
      let error: string | undefined;
      if (s === PSTEPS[0]) age = 34;
      if (s === PSTEPS[1]) { if (age === null) error = "ValueError: Input contains NaN (impute first!)"; else { age = (age - 38) / 12; scaled = true; } }
      if (s === PSTEPS[2]) plan = [0, 1, 0];
      if (s === PSTEPS[3]) { if (!Array.isArray(plan)) error = "ValueError: could not convert string to float: 'pro' (encode first!)"; else if (!scaled) error = "Works, but unscaled age will dominate a regularised model (scale first)"; }
      t.push({ step: s, row: error ? "✗" : s === PSTEPS[3] ? "model.predict(row) works ✓" : show(), error });
      setTrace([...t]);
      if (error) { sound.oops(); return; }
      sound.kalimba(t.length + 2);
      await pause(650);
    }
    setOk(true);
    sound.levelUp();
  });
  return (
    <WidgetFrame
      title="Build a pipeline"
      say="Tap the steps into an order, then run one customer row through it. A wrong order breaks exactly the way scikit-learn would break."
      goal="Build a pipeline that runs the row all the way to a prediction."
      done={ok && order.length === 4}
      onReset={() => { setOrder([]); setTrace([]); setOk(false); }}
    >
      <div className="grid grid-2" style={{ gap: 12 }}>
        <div className="order-list">
          {PSTEPS.filter((s) => !order.includes(s)).map((s) => <button key={s} type="button" className="btn order-item" onClick={() => { setOrder([...order, s]); setTrace([]); setOk(false); sound.snap(); }} data-sfx="none">{s}</button>)}
          {order.length === 4 && <button type="button" className="btn btn-pink" onClick={go} disabled={running}>▶ Run the row through</button>}
        </div>
        <ol className="order-list" style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {order.map((s, i) => (
            <li key={s}><button type="button" className="btn order-item btn-yellow" style={{ width: "100%" }} onClick={() => { setOrder(order.slice(0, i)); setTrace([]); setOk(false); }}><span className="n">{i + 1}</span> {s}</button></li>
          ))}
        </ol>
      </div>
      {trace.length > 0 && (
        <div className="stack" style={{ marginTop: 12 }}>
          {trace.map((t, i) => (
            <div key={i} className={`feedback ${t.error ? "try" : i === trace.length - 1 && ok ? "good" : "show"}`} style={{ margin: 0, animation: "rise .3s ease both" }}>
              <strong>{t.step}:</strong> <span className="mono">{t.error ?? t.row}</span>
            </div>
          ))}
        </div>
      )}
      <Code>{`Pipeline([${order.map((s) => `\n    ("${s.split(" ")[0].toLowerCase()}", ...)`).join(",")}\n])`}</Code>
    </WidgetFrame>
  );
}
