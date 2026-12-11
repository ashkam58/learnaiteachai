"use client";

import { Fragment, useMemo, useRef, useState } from "react";
import { Slider } from "@/learn/LabFrame";
import { sound } from "@/lib/audio";
import { createRng } from "@/lib/rng";
import { C, Code, Seg, Stat, WidgetFrame, fmt, svgXY, useRunner } from "./kit";

const meanOf = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;
const stdOf = (v: number[]) => { const m = meanOf(v); return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length); };
const quantile = (v: number[], q: number) => {
  const s = [...v].sort((a, b) => a - b);
  const pos = (s.length - 1) * q;
  const lo = Math.floor(pos);
  return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (pos - lo);
};

/* ---------------- data-leakage ---------------- */
const LEAK_STEPS = ["Split into train and test", "Fit the scaler on the training set", "Transform train and test", "Train the model", "Evaluate on the test set"];
export function LeakageLab() {
  const vals = useMemo(() => { const r = createRng(11); return Array.from({ length: 20 }, (_, i) => (i < 15 ? r.int(20, 60) : r.int(55, 95))); }, []);
  const [split, setSplit] = useState(false);
  const [fitOn, setFitOn] = useState<"all" | "train" | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const shuffled = useMemo(() => createRng(3).shuffle(LEAK_STEPS), []);
  const train = vals.slice(0, 15);
  const test = vals.slice(15);
  const learnedMean = fitOn === "all" ? meanOf(vals) : fitOn === "train" ? meanOf(train) : null;
  const X = (v: number) => 30 + v * 6;
  const tap = (s: string) => {
    const next = [...order, s];
    const ok = next.every((x, i) => x === LEAK_STEPS[i]);
    if (!ok) { sound.oops(); setMsg(`“${s}” can't come next. Think: what must exist before it?`); return; }
    setOrder(next);
    setMsg("");
    sound.snap();
  };
  return (
    <WidgetFrame
      title="Catch the leak"
      say="Split the data, then choose what the scaler learns from. If it learns from ALL the data, the test points secretly shape the training. Then put the steps in a leak-free order."
      goal="Fit on train only, and order all five steps correctly."
      done={fitOn === "train" && order.length === 5}
      onReset={() => { setSplit(false); setFitOn(null); setOrder([]); setMsg(""); }}
    >
      <svg className="wsvg" viewBox="0 0 640 150" role="img" aria-label="Training and test values on a number line">
        <line x1={20} y1={90} x2={620} y2={90} stroke={C.ink} strokeWidth={3} />
        {vals.map((v, i) => {
          const isTest = i >= 15;
          const y = split ? (isTest ? 120 : 60) : 90;
          const leak = isTest && fitOn === "all";
          return <circle key={i} className="anim" cx={X(v)} cy={y} r={9} fill={!split ? C.paper : isTest ? (leak ? C.pink : C.yellow) : C.blue} stroke={leak ? C.pink : C.ink} strokeWidth={leak ? 5 : 2.5} />;
        })}
        {split && <><text x={22} y={50} fontWeight={800} fontSize={14} fill={C.blue}>train</text><text x={22} y={140} fontWeight={800} fontSize={14}>test</text></>}
        {learnedMean !== null && (
          <g className="anim" style={{ transform: `translateX(${X(learnedMean)}px)` }}>
            <line x1={0} x2={0} y1={20} y2={135} stroke={fitOn === "all" ? C.pink : C.mint} strokeWidth={4} strokeDasharray="7 5" />
            <text x={6} y={22} fontSize={14} fontWeight={800}>scaler mean {fmt(learnedMean, 1)}</text>
          </g>
        )}
      </svg>
      <div className="row">
        <button type="button" className="btn btn-blue" onClick={() => { setSplit(true); sound.whoosh(); }} disabled={split}>✂ Split 15 / 5</button>
        <button type="button" className="btn" disabled={!split} onClick={() => { setFitOn("all"); sound.oops(); }}>Fit scaler on ALL data</button>
        <button type="button" className="btn btn-mint" disabled={!split} onClick={() => { setFitOn("train"); sound.correct(3); }}>Fit scaler on TRAIN only</button>
      </div>
      {fitOn && (
        <p className={`feedback ${fitOn === "train" ? "good" : "try"}`}>
          {fitOn === "all"
            ? `Leak! The mean moved to ${fmt(meanOf(vals), 1)} because the test values (pink) were included. The model now "knows" something about the test set.`
            : `Clean. The mean ${fmt(meanOf(train), 1)} comes only from training data. The test set stays a fair, unseen exam.`}
        </p>
      )}
      <h4 style={{ margin: "14px 0 6px" }}>Tap the steps in order</h4>
      <div className="grid grid-2" style={{ gap: 12 }}>
        <div className="order-list">
          {shuffled.filter((s) => !order.includes(s)).map((s) => <button key={s} type="button" className="btn order-item" onClick={() => tap(s)} data-sfx="none">{s}</button>)}
        </div>
        <ol style={{ margin: 0, paddingLeft: "1.4em" }}>{order.map((s) => <li key={s} style={{ fontWeight: 700, animation: "rise .3s ease both" }}>{s}</li>)}</ol>
      </div>
      {msg && <p className="feedback try">{msg}</p>}
    </WidgetFrame>
  );
}

/* ---------------- cleaning-and-outliers: drag the dots ---------------- */
export function OutlierLab() {
  const start = [11, 12, 13, 13, 14, 14, 15, 15, 16, 17, 18, 19];
  const [vals, setVals] = useState(start);
  const [zCut, setZCut] = useState(3);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<number | null>(null);
  const q1 = quantile(vals, 0.25), q3 = quantile(vals, 0.75), iqr = q3 - q1;
  const lo = q1 - 1.5 * iqr, hi = q3 + 1.5 * iqr;
  const m = meanOf(vals), sd = stdOf(vals);
  const iqrOut = (v: number) => v < lo || v > hi;
  const zOut = (v: number) => Math.abs((v - m) / sd) > zCut;
  const X = (v: number) => 30 + (v / 50) * 590;
  const done = vals.some((v) => iqrOut(v) && !zOut(v)) && zCut >= 3;
  const move = (e: React.PointerEvent) => {
    if (drag.current === null || !svg.current) return;
    const p = svgXY(svg.current, e);
    const v = Math.max(0, Math.min(50, Math.round(((p.x - 30) / 590) * 50)));
    setVals((vs) => vs.map((x, i) => (i === drag.current ? v : x)));
    sound.note(v / 50, 0.2);
  };
  return (
    <WidgetFrame
      title="Outlier hunter"
      say="Drag any dot. The box shows Q1 to Q3; the dashed fences sit 1.5 × IQR outside it. A pink ring means the IQR rule flags it; a yellow ring means the z-score rule does."
      goal="With the z cut-off at 3, drag one dot so the IQR rule flags it but the z-score rule does not."
      done={done}
      onReset={() => { setVals(start); setZCut(3); }}
    >
      <svg ref={svg} className="wsvg" viewBox="0 0 640 170" role="img" aria-label={`Values; IQR fences at ${fmt(lo, 1)} and ${fmt(hi, 1)}`} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerLeave={() => (drag.current = null)}>
        <rect className="anim" x={X(q1)} y={30} width={X(q3) - X(q1)} height={40} fill={C.blueSoft} stroke={C.ink} strokeWidth={3} rx={6} />
        <line x1={X(quantile(vals, 0.5))} x2={X(quantile(vals, 0.5))} y1={30} y2={70} stroke={C.ink} strokeWidth={4} />
        {[lo, hi].map((f, i) => <line key={i} className="anim" x1={X(f)} x2={X(f)} y1={18} y2={150} stroke={C.pink} strokeWidth={3} strokeDasharray="6 5" />)}
        <line x1={20} y1={120} x2={630} y2={120} stroke={C.ink} strokeWidth={2} />
        {[0, 10, 20, 30, 40, 50].map((t) => <text key={t} x={X(t)} y={160} textAnchor="middle" fontSize={13} fontWeight={700}>{t}</text>)}
        {vals.map((v, i) => (
          <g key={i} style={{ cursor: "grab" }} onPointerDown={(e) => { drag.current = i; (e.target as Element).setPointerCapture?.(e.pointerId); }}>
            {iqrOut(v) && <circle cx={X(v)} cy={120 - (i % 3) * 14} r={16} fill="none" stroke={C.pink} strokeWidth={4} />}
            {zOut(v) && <circle cx={X(v)} cy={120 - (i % 3) * 14} r={21} fill="none" stroke={C.yellow} strokeWidth={4} />}
            <circle cx={X(v)} cy={120 - (i % 3) * 14} r={10} fill={C.blue} stroke={C.ink} strokeWidth={2.5} />
          </g>
        ))}
      </svg>
      <Slider label="z-score cut-off" value={zCut} min={1.5} max={3.5} step={0.1} onChange={setZCut} color={C.yellow} format={(v) => v.toFixed(1)} />
      <div className="row">
        <Stat label="Q1" value={fmt(q1, 2)} /><Stat label="Q3" value={fmt(q3, 2)} /><Stat label="IQR" value={fmt(iqr, 2)} />
        <Stat label="fences" value={`${fmt(lo, 1)} … ${fmt(hi, 1)}`} /><Stat label="mean ± std" value={`${fmt(m, 1)} ± ${fmt(sd, 1)}`} />
      </div>
      <p className="muted" style={{ marginBottom: 0 }}>Notice: one extreme value also inflates the standard deviation, which makes the z-score rule more forgiving. That's why IQR is safer for small or skewed data.</p>
    </WidgetFrame>
  );
}

/* ---------------- missing-values: imputation ---------------- */
export function ImputeLab() {
  const vals = [12, NaN, 14, 13, NaN, 15, 95, 14, NaN, 13];
  const known = vals.filter((v) => !Number.isNaN(v));
  const mean = meanOf(known);
  const median = quantile(known, 0.5);
  const [strat, setStrat] = useState<"none" | "mean" | "median" | "drop">("none");
  const [tried, setTried] = useState<string[]>([]);
  const out = strat === "drop" ? known : vals.map((v) => (Number.isNaN(v) ? (strat === "mean" ? mean : strat === "median" ? median : NaN) : v));
  const pick = (s: typeof strat) => { setStrat(s); setTried((t) => (t.includes(s) ? t : [...t, s])); sound.kalimba(s === "median" ? 9 : 4); };
  return (
    <WidgetFrame
      title="Fill the gaps"
      say="Three readings are missing, and one sensor glitched to 95. Watch what each strategy writes into the gaps."
      goal="Compare mean and median filling, and pick the one that stays close to the typical reading (about 13–14)."
      done={tried.includes("mean") && strat === "median"}
      onReset={() => { setStrat("none"); setTried([]); }}
    >
      <Seg value={strat} onChange={pick} options={[{ v: "none", label: "NaN" }, { v: "mean", label: "mean" }, { v: "median", label: "median" }, { v: "drop", label: "drop rows" }]} label="SimpleImputer strategy:" />
      <div className="row" style={{ gap: 6, marginTop: 12 }}>
        {out.map((v, i) => (
          <span key={`${strat}-${i}`} className={`cell${Number.isNaN(v) ? " bad" : strat !== "drop" && Number.isNaN(vals[i]) ? " hot flash" : v > 50 ? " bad" : ""}`} style={{ minWidth: 56 }}>
            {Number.isNaN(v) ? "NaN" : fmt(v, 1)}
          </span>
        ))}
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <Stat label="mean of known" value={fmt(mean, 2)} tone="bad" />
        <Stat label="median of known" value={fmt(median, 2)} tone="good" />
        <Stat label="rows left" value={out.length} />
      </div>
      <Code>{strat === "drop" ? "X = X.dropna()   # 3 rows thrown away" : `SimpleImputer(strategy="${strat === "none" ? "mean" : strat}").fit_transform(X)`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- feature-scaling ---------------- */
export function ScalerLab() {
  const people = useMemo(() => { const r = createRng(21); return Array.from({ length: 14 }, () => [r.int(18, 70), r.int(25, 140) * 1000]); }, []);
  const [scaler, setScaler] = useState<"none" | "minmax" | "standard" | "robust">("none");
  const [outlier, setOutlier] = useState(false);
  const data = outlier ? [...people, [45, 1_500_000]] : people;
  const tf = (col: number[]) => {
    if (scaler === "minmax") { const lo = Math.min(...col), hi = Math.max(...col); return col.map((v) => (v - lo) / (hi - lo)); }
    if (scaler === "standard") { const m = meanOf(col), s = stdOf(col); return col.map((v) => (v - m) / s); }
    if (scaler === "robust") { const med = quantile(col, 0.5), iq = quantile(col, 0.75) - quantile(col, 0.25); return col.map((v) => (v - med) / iq); }
    return col;
  };
  const xs = tf(data.map((d) => d[0]));
  const ys = tf(data.map((d) => d[1]));
  const span = (v: number[]) => { const lo = Math.min(...v), hi = Math.max(...v); return [lo, hi === lo ? lo + 1 : hi]; };
  const [xl, xh] = span(xs.slice(0, people.length));
  // fixed windows per scaler, so squashing is visible instead of being zoomed away
  const [yl, yh] = scaler === "none" ? [0, outlier ? 1_500_000 : 140_000] : scaler === "minmax" ? [0, 1] : [-2.5, 3.5];
  const P = (i: number) => ({ x: 50 + ((xs[i] - xl) / (xh - xl)) * 540, y: 210 - ((ys[i] - yl) / (yh - yl)) * 180 });
  // how spread out the normal people are vertically, as a share of the chart
  const spreadY = (Math.max(...ys.slice(0, people.length)) - Math.min(...ys.slice(0, people.length))) / (yh - yl);
  const done = outlier && scaler === "robust";
  return (
    <WidgetFrame
      title="Scale the features"
      say="Age is in years, income in currency: without scaling, income dominates every distance. Add a millionaire and see which scaler still lets you tell everyone else apart."
      goal="Add the outlier, then find the scaler that keeps everyone else spread out."
      done={done}
      onReset={() => { setScaler("none"); setOutlier(false); }}
    >
      <div className="row">
        <Seg value={scaler} onChange={setScaler} options={[{ v: "none", label: "raw" }, { v: "minmax", label: "MinMax" }, { v: "standard", label: "Standard" }, { v: "robust", label: "Robust" }]} />
        <label className="toggle-row" style={{ gap: 8 }}><input type="checkbox" className="switch" checked={outlier} onChange={(e) => setOutlier(e.target.checked)} /> add a millionaire</label>
      </div>
      <svg className="wsvg" viewBox="0 0 640 240" role="img" aria-label="Scatter of age and income after scaling">
        <line x1={40} y1={215} x2={620} y2={215} stroke={C.ink} strokeWidth={2.5} />
        <line x1={40} y1={20} x2={40} y2={215} stroke={C.ink} strokeWidth={2.5} />
        <text x={600} y={234} textAnchor="end" fontSize={13} fontWeight={700}>age →</text>
        <text x={46} y={18} fontSize={13} fontWeight={700}>income ↑</text>
        {people.map((_, i) => { const p = P(i); return <circle key={i} className="anim" cx={p.x} cy={p.y} r={8} fill={C.blue} stroke={C.ink} strokeWidth={2} />; })}
        {outlier && (() => { const p = P(people.length); const y = Math.max(14, p.y); return <g><circle className="anim" cx={p.x} cy={y} r={11} fill={C.pink} stroke={C.ink} strokeWidth={2.5} />{p.y < 14 && <text x={p.x + 14} y={22} fontSize={13} fontWeight={800}>↑ way up here</text>}</g>; })()}
      </svg>
      <div className="row">
        <Stat label="everyone else uses" value={`${Math.round(spreadY * 100)}% of the height`} tone={spreadY > 0.25 ? "good" : "bad"} />
        <Stat label="scaled age range" value={`${fmt(xl, 2)} … ${fmt(xh, 2)}`} />
      </div>
      <Code>{scaler === "none" ? "# raw: income (tens of thousands) swamps age (tens)" : `${scaler === "minmax" ? "MinMaxScaler" : scaler === "standard" ? "StandardScaler" : "RobustScaler"}().fit_transform(X_train)`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- encoding-categories ---------------- */
export function EncoderLab() {
  const [cats, setCats] = useState(["red", "green", "blue", "green"]);
  const [ignore, setIgnore] = useState(false);
  const [err, setErr] = useState("");
  const [unseenOk, setUnseenOk] = useState(false);
  const vocab = ["blue", "green", "red"];
  const [sizes, setSizes] = useState(["small", "medium", "large"]);
  const add = (c: string) => {
    if (!vocab.includes(c) && !ignore) { setErr(`ValueError: Found unknown category '${c}' during transform`); sound.oops(); return; }
    setErr("");
    if (!vocab.includes(c)) setUnseenOk(true);
    setCats([...cats, c].slice(-7));
    sound.snap();
  };
  return (
    <WidgetFrame
      title="Encoder machine"
      say="One-hot gives every colour its own 0/1 column, so no colour is 'bigger' than another. Then try a colour the encoder never saw during fit."
      goal="Encode the unseen colour 'purple' without crashing."
      done={unseenOk}
      onReset={() => { setCats(["red", "green", "blue", "green"]); setIgnore(false); setErr(""); setUnseenOk(false); }}
    >
      <div className="row">
        {["red", "green", "blue", "purple"].map((c) => <button key={c} type="button" className="btn btn-sm" onClick={() => add(c)} data-sfx="none">+ {c}</button>)}
        <label className="toggle-row" style={{ gap: 8 }}><input type="checkbox" className="switch" checked={ignore} onChange={(e) => setIgnore(e.target.checked)} /> handle_unknown=&quot;ignore&quot;</label>
      </div>
      <div className="cell-grid" style={{ gridTemplateColumns: "110px repeat(3, 70px)", marginTop: 12 }}>
        <span className="cell" style={{ background: C.yellowSoft }}>colour</span>
        {vocab.map((v) => <span key={v} className="cell" style={{ background: C.yellowSoft }}>{v}</span>)}
        {cats.map((c, i) => (
          <Fragment key={`${c}${i}`}>
            <span className="cell" style={{ animation: "rise .3s ease both" }}>{c}</span>
            {vocab.map((v) => <span key={v} className={`cell${c === v ? " good" : ""}`} style={{ animation: "rise .3s ease both" }}>{c === v ? 1 : 0}</span>)}
          </Fragment>
        ))}
      </div>
      {err && <p className="feedback try" role="alert">{err}</p>}
      <h4 style={{ margin: "16px 0 6px" }}>Ordinal encoding keeps an order: tap to move a size left</h4>
      <div className="row">
        {sizes.map((s, i) => (
          <button key={s} type="button" className="btn btn-sm" onClick={() => { if (i > 0) { const n = [...sizes]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; setSizes(n); sound.pop(); } }}>
            {s} → {i}
          </button>
        ))}
        {sizes.join() === "small,medium,large" ? <span className="chip chip-mint">sensible order</span> : <span className="chip chip-pink">order makes no sense now!</span>}
      </div>
      <Code>{`OneHotEncoder(handle_unknown="${ignore ? "ignore" : "error"}")\nOrdinalEncoder(categories=[[${sizes.map((s) => `"${s}"`).join(", ")}]])`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- feature-selection: real F-scores ---------------- */
export function FeatureSelectLab() {
  const { X, y, F } = useMemo(() => {
    const r = createRng(42);
    const gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += r.next(); return (s - 3) * 1.4; };
    const n = 240;
    const yy = Array.from({ length: n }, (_, i) => i % 2);
    const strength = [2.2, 1.6, 1.1, 0.7, 0, 0, 0, 0];
    const XX = yy.map((c) => strength.map((s) => gauss() + (c ? s : 0)));
    const FF = strength.map((_, j) => {
      const g0 = XX.filter((_, i) => yy[i] === 0).map((row) => row[j]);
      const g1 = XX.filter((_, i) => yy[i] === 1).map((row) => row[j]);
      const all = [...g0, ...g1];
      const m = meanOf(all), m0 = meanOf(g0), m1 = meanOf(g1);
      const between = g0.length * (m0 - m) ** 2 + g1.length * (m1 - m) ** 2;
      const within = g0.reduce((s, v) => s + (v - m0) ** 2, 0) + g1.reduce((s, v) => s + (v - m1) ** 2, 0);
      return between / (within / (all.length - 2));
    });
    return { X: XX, y: yy, F: FF };
  }, []);
  const ranked = F.map((f, j) => ({ f, j })).sort((a, b) => b.f - a.f);
  const [k, setK] = useState(8);
  const chosen = ranked.slice(0, k).map((r) => r.j);
  // nearest-centroid accuracy on a held-out half using the chosen features
  const acc = (cols: number[]) => {
    // hold out every 4th PAIR of rows, so both classes appear in the test set
    const isTest = (i: number) => (i >> 1) % 4 === 3;
    const tr = X.map((row, i) => ({ row, c: y[i], i })).filter((d) => !isTest(d.i));
    const te = X.map((row, i) => ({ row, c: y[i], i })).filter((d) => isTest(d.i));
    const cen = [0, 1].map((c) => cols.map((j) => meanOf(tr.filter((d) => d.c === c).map((d) => d.row[j]))));
    const right = te.filter((d) => { const dist = cen.map((ce) => cols.reduce((s, j, t) => s + (d.row[j] - ce[t]) ** 2, 0)); return (dist[1] < dist[0] ? 1 : 0) === d.c; }).length;
    return right / te.length;
  };
  const accs = Array.from({ length: 8 }, (_, i) => acc(ranked.slice(0, i + 1).map((r) => r.j)));
  const bestAcc = Math.max(...accs);
  const smallestBest = accs.findIndex((a) => a >= bestAcc - 0.005) + 1;
  const maxF = Math.max(...F);
  return (
    <WidgetFrame
      title="Keep the features that matter"
      say="8 features, but only some really differ between the two classes. Bars are ANOVA F-scores computed from the data. Slide k to keep the top k and watch test accuracy."
      goal="Find the smallest k that still reaches the best accuracy."
      done={k === smallestBest}
      onReset={() => setK(8)}
    >
      {F.map((f, j) => (
        <div key={j} className="row" style={{ flexWrap: "nowrap", marginBottom: 6 }}>
          <span className="mono" style={{ width: 40, fontWeight: 800 }}>x{j}</span>
          <span className="bar-h" style={{ width: `${Math.max(2, (f / maxF) * 70)}%`, background: chosen.includes(j) ? C.mint : C.grey }} />
          <span className="mono" style={{ fontSize: "0.9rem" }}>F = {fmt(f, 1)}</span>
        </div>
      ))}
      <Slider label="k (features kept)" value={k} min={1} max={8} step={1} onChange={(v) => { setK(v); sound.note(accs[v - 1], 0.4); }} color={C.mint} />
      <svg className="wsvg" viewBox="0 0 640 120" role="img" aria-label="Accuracy for each k">
        {accs.map((a, i) => (
          <g key={i}>
            <rect className="anim" x={30 + i * 75} y={100 - (a - 0.4) * 160} width={50} height={(a - 0.4) * 160} fill={i + 1 === k ? C.yellow : C.blueSoft} stroke={C.ink} strokeWidth={2} />
            <text x={55 + i * 75} y={96 - (a - 0.4) * 160} textAnchor="middle" fontSize={12} fontWeight={800}>{Math.round(a * 100)}%</text>
            <text x={55 + i * 75} y={116} textAnchor="middle" fontSize={12} fontWeight={700}>k={i + 1}</text>
          </g>
        ))}
      </svg>
      <Code>{`SelectKBest(f_classif, k=${k}).fit(X_train, y_train)   # keeps ${chosen.map((j) => `x${j}`).join(", ")}`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- transforms-and-pca: rotate the axis ---------------- */
export function PCALab() {
  const pts = useMemo(() => { const r = createRng(8); return Array.from({ length: 60 }, () => { const a = (r.next() - 0.5) * 6; return [a + (r.next() - 0.5) * 1.2, 0.6 * a + (r.next() - 0.5) * 1.2]; }); }, []);
  const mx = meanOf(pts.map((p) => p[0])), my = meanOf(pts.map((p) => p[1]));
  const [deg, setDeg] = useState(100);
  const { run, running } = useRunner();
  const varAlong = (d: number) => { const t = (d * Math.PI) / 180; const u = [Math.cos(t), Math.sin(t)]; const proj = pts.map((p) => (p[0] - mx) * u[0] + (p[1] - my) * u[1]); return proj.reduce((s, v) => s + v * v, 0); };
  const total = varAlong(0) + varAlong(90);
  const share = varAlong(deg) / total;
  const best = useMemo(() => { let b = 0, bv = -1; for (let d = 0; d < 180; d += 0.5) { const v = varAlong(d); if (v > bv) { bv = v; b = d; } } return b; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const t = (deg * Math.PI) / 180;
  const S = 40;
  const X = (x: number) => 320 + (x - mx) * S;
  const Y = (y: number) => 140 - (y - my) * S;
  const findPC = () =>
    run(async (pause) => {
      let d = deg;
      for (let i = 0; i < 30; i++) {
        d += (best - d) * 0.2;
        setDeg(d);
        sound.note(varAlong(d) / total, 0.25);
        await pause(40);
      }
      setDeg(best);
    });
  return (
    <WidgetFrame
      title="Find the first principal component"
      say="Turn the line. Each point is projected onto it (little ticks). PCA picks the direction where the projections spread out the most: the most variance kept."
      goal="Rotate the line to keep at least 95% of the variance."
      done={share >= 0.95}
      onReset={() => setDeg(100)}
    >
      <svg className="wsvg" viewBox="0 0 640 280" role="img" aria-label={`Line at ${Math.round(deg)} degrees keeps ${Math.round(share * 100)}% of the variance`}>
        <line x1={X(mx) - Math.cos(t) * 400} y1={Y(my) + Math.sin(t) * 400} x2={X(mx) + Math.cos(t) * 400} y2={Y(my) - Math.sin(t) * 400} stroke={C.pink} strokeWidth={4} />
        {pts.map((p, i) => {
          const d = (p[0] - mx) * Math.cos(t) + (p[1] - my) * Math.sin(t);
          const qx = mx + d * Math.cos(t), qy = my + d * Math.sin(t);
          return (
            <g key={i}>
              <line x1={X(p[0])} y1={Y(p[1])} x2={X(qx)} y2={Y(qy)} stroke="#16131a33" strokeWidth={1.5} />
              <circle cx={X(qx)} cy={Y(qy)} r={3.5} fill={C.pink} />
              <circle cx={X(p[0])} cy={Y(p[1])} r={6} fill={C.blue} stroke={C.ink} strokeWidth={1.5} />
            </g>
          );
        })}
      </svg>
      <Slider label="angle (°)" value={Math.round(deg)} min={0} max={179} step={1} onChange={(v) => { setDeg(v); sound.note(varAlong(v) / total, 0.25); }} color={C.pink} />
      <div className="row">
        <Stat label="variance kept" value={`${Math.round(share * 100)}%`} tone={share >= 0.95 ? "good" : undefined} />
        <button type="button" className="btn btn-sm" onClick={findPC} disabled={running}>▶ Let PCA find it</button>
      </div>
      <Code>{`PCA(n_components=1).fit(X).explained_variance_ratio_   # ≈ ${fmt(varAlong(best) / total, 3)}`}</Code>
    </WidgetFrame>
  );
}
