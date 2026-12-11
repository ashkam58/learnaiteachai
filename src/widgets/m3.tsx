"use client";

import { Fragment, useMemo, useState } from "react";
import { Slider } from "@/learn/LabFrame";
import { sound } from "@/lib/audio";
import { createRng } from "@/lib/rng";
import { C, Code, Seg, Stat, WidgetFrame, fmt, useRunner } from "./kit";

/* ---------------- numpy-arrays ---------------- */
const BASE = [
  [21.5, 23.0, 19.8, 22.4],
  [25.1, 26.4, 24.0, 27.3],
  [18.2, 17.5, 20.1, 19.0],
];
export function ArrayOps() {
  const [arr, setArr] = useState(BASE);
  const [mask, setMask] = useState<number | null>(null);
  const [axis, setAxis] = useState<0 | 1 | null>(null);
  const [code, setCode] = useState("t = np.array(...)   # shape (3, 4)");
  const [used, setUsed] = useState<Set<string>>(new Set());
  const [pulse, setPulse] = useState(0);
  const mark = (k: string) => setUsed((u) => new Set(u).add(k));
  const op = (k: string, f: (v: number) => number, c: string) => {
    setArr(arr.map((r) => r.map((v) => Math.round(f(v) * 10) / 10)));
    setCode(c);
    setPulse(pulse + 1);
    setMask(null);
    sound.kalimba(5);
    mark(k);
  };
  const means = axis === 0 ? arr[0].map((_, j) => arr.reduce((s, r) => s + r[j], 0) / arr.length) : axis === 1 ? arr.map((r) => r.reduce((s, v) => s + v, 0) / r.length) : [];
  const picked = mask === null ? [] : arr.flat().filter((v) => v > mask);
  return (
    <WidgetFrame
      title="Array operations, all at once"
      say="3 cities × 4 days of temperatures. Every button changes the WHOLE array in one go, no loops. Then filter with a mask and average along an axis."
      goal="Use a boolean mask AND a mean along axis=1."
      done={used.has("mask") && used.has("axis1")}
      onReset={() => { setArr(BASE); setMask(null); setAxis(null); setUsed(new Set()); setCode("t = np.array(...)   # shape (3, 4)"); }}
    >
      <div className="row" style={{ alignItems: "flex-start", gap: 18 }}>
        <div>
          <div className="cell-grid" style={{ gridTemplateColumns: `repeat(4, 64px) ${axis === 1 ? "72px" : ""}` }}>
            {arr.map((r, i) => (
              <Fragment key={i}>
                {r.map((v, j) => (
                  <span key={`${i}-${j}-${pulse}`} className={`cell flash${mask !== null ? (v > mask ? " good" : " dim") : ""}`}>{v}</span>
                ))}
                {axis === 1 && <span key={`m${i}`} className="cell hot">{fmt(means[i], 2)}</span>}
              </Fragment>
            ))}
            {axis === 0 && means.map((m, j) => <span key={`c${j}`} className="cell hot">{fmt(m, 2)}</span>)}
          </div>
          <p className="muted" style={{ margin: "6px 0 0" }}>shape {axis === 1 ? "(3, 4) → mean (3,)" : axis === 0 ? "(3, 4) → mean (4,)" : "(3, 4)"}</p>
        </div>
        <div className="stack" style={{ flex: "1 1 220px" }}>
          <div className="row" style={{ gap: 6 }}>
            <button type="button" className="btn btn-sm" onClick={() => op("x2", (v) => v * 2, "t = t * 2")}>× 2</button>
            <button type="button" className="btn btn-sm" onClick={() => op("plus", (v) => v + 10, "t = t + 10")}>+ 10</button>
            <button type="button" className="btn btn-sm" onClick={() => op("f", (v) => v * 9 / 5 + 32, "t = t * 9 / 5 + 32   # °C → °F")}>°C → °F</button>
          </div>
          <Slider label="mask: t > " value={mask ?? 22} min={15} max={60} step={0.5} onChange={(v) => { setMask(v); setAxis(null); setCode(`t[t > ${v}]   # → ${arr.flat().filter((x) => x > v).length} values`); mark("mask"); }} color={C.mint} />
          <div className="row" style={{ gap: 6 }}>
            <button type="button" className="btn btn-sm btn-yellow" onClick={() => { setAxis(0); setMask(null); setCode("t.mean(axis=0)   # one value per column (day)"); sound.kalimba(7); }}>mean(axis=0)</button>
            <button type="button" className="btn btn-sm btn-yellow" onClick={() => { setAxis(1); setMask(null); setCode("t.mean(axis=1)   # one value per row (city)"); sound.kalimba(8); mark("axis1"); }}>mean(axis=1)</button>
          </div>
        </div>
      </div>
      {mask !== null && <p style={{ margin: "8px 0 0" }}><strong>picked:</strong> [{picked.join(", ")}]</p>}
      <Code>{code}</Code>
    </WidgetFrame>
  );
}

/* ---------------- matrices: animated matrix multiplication ---------------- */
export function MatMulViz() {
  const [A, setA] = useState([[1, 2, 0], [3, -1, 2]]);
  const [B, setB] = useState([[2, 1], [1, 0], [-1, 3]]);
  const [cell, setCell] = useState<[number, number] | null>(null);
  const [k, setK] = useState(-1);
  const { run, running } = useRunner();
  const Cm = A.map((r) => B[0].map((_, j) => r.reduce((s, v, t) => s + v * B[t][j], 0)));
  const bump = (m: "A" | "B", i: number, j: number) => {
    const f = (v: number) => (v >= 3 ? -2 : v + 1);
    if (m === "A") setA(A.map((r, a) => r.map((v, b) => (a === i && b === j ? f(v) : v))));
    else setB(B.map((r, a) => r.map((v, b) => (a === i && b === j ? f(v) : v))));
    sound.pop();
  };
  const animate = () =>
    run(async (pause) => {
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 2; j++) {
          setCell([i, j]);
          for (let t = 0; t < 3; t++) { setK(t); sound.kalimba(3 + t + i * 2 + j); await pause(420); }
          setK(3);
          await pause(400);
        }
      setCell(null);
      setK(-1);
    });
  const hot = (m: string, i: number, j: number) =>
    cell && ((m === "A" && i === cell[0] && (k < 0 || k >= 3 || j === k)) || (m === "B" && j === cell[1] && (k < 0 || k >= 3 || i === k)));
  const box = (m: "A" | "B", M: number[][]) => (
    <div className="cell-grid" style={{ gridTemplateColumns: `repeat(${M[0].length}, 48px)` }}>
      {M.map((r, i) => r.map((v, j) => (
        <button key={`${i}${j}`} type="button" className={`cell${hot(m, i, j) ? " hot" : ""}`} onClick={() => bump(m, i, j)} data-sfx="none" aria-label={`${m}[${i}][${j}] = ${v}, tap to change`} style={{ cursor: "pointer" }}>{v}</button>
      )))}
    </div>
  );
  const sumText = cell ? A[cell[0]].map((v, t) => `${v}×${B[t][cell[1]]}`).join(" + ") + ` = ${Cm[cell[0]][cell[1]]}` : "Tap numbers to change them.";
  return (
    <WidgetFrame
      title="Matrix multiplication, slowed down"
      say="Each answer cell is a dot product: a ROW of A times a COLUMN of B, added up. (2×3) @ (3×2) gives (2×2)."
      goal="Change the numbers so the top-left answer C[0][0] equals 10."
      done={Cm[0][0] === 10}
      onReset={() => { setA([[1, 2, 0], [3, -1, 2]]); setB([[2, 1], [1, 0], [-1, 3]]); }}
    >
      <div className="row" style={{ gap: 14, alignItems: "center", fontWeight: 800, fontSize: "1.4rem" }}>
        <div><div className="muted" style={{ fontSize: "0.9rem" }}>A (2×3)</div>{box("A", A)}</div>
        <span>@</span>
        <div><div className="muted" style={{ fontSize: "0.9rem" }}>B (3×2)</div>{box("B", B)}</div>
        <span>=</span>
        <div>
          <div className="muted" style={{ fontSize: "0.9rem" }}>C (2×2)</div>
          <div className="cell-grid" style={{ gridTemplateColumns: "repeat(2, 56px)" }}>
            {Cm.map((r, i) => r.map((v, j) => <span key={`${i}${j}`} className={`cell${cell && cell[0] === i && cell[1] === j ? " hot" : i === 0 && j === 0 && v === 10 ? " good" : ""}`}>{cell && cell[0] === i && cell[1] === j && k < 3 ? "?" : v}</span>))}
          </div>
        </div>
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <button type="button" className="btn btn-pink" onClick={animate} disabled={running}>▶ Show every dot product</button>
      </div>
      <Code>{sumText}</Code>
    </WidgetFrame>
  );
}

/* ---------------- random-and-probability: dice lab ---------------- */
export function DiceLab() {
  const [mode, setMode] = useState<"one" | "two">("one");
  const [counts, setCounts] = useState<number[]>(Array(13).fill(0));
  const [total, setTotal] = useState(0);
  const [face, setFace] = useState<number[]>([1]);
  const roll = (n: number) => {
    const c = [...counts];
    let last: number[] = [];
    for (let i = 0; i < n; i++) {
      const a = 1 + Math.floor(Math.random() * 6);
      const b = 1 + Math.floor(Math.random() * 6);
      const v = mode === "one" ? a : a + b;
      c[v]++;
      last = mode === "one" ? [a] : [a, b];
    }
    setCounts(c);
    setTotal(total + n);
    setFace(last);
    sound.pop();
    if (n >= 100) sound.kalimba(6);
  };
  const faces = mode === "one" ? [1, 2, 3, 4, 5, 6] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const ideal = (v: number) => (mode === "one" ? 1 / 6 : (6 - Math.abs(7 - v)) / 36);
  const maxDev = total ? Math.max(...faces.map((v) => Math.abs(counts[v] / total - ideal(v)))) : 1;
  const done = mode === "one" && total >= 1000 && maxDev < 0.02;
  const H = 180;
  const top = mode === "one" ? 0.3 : 0.25;
  return (
    <WidgetFrame
      title="The dice lab"
      say="Roll a few dice and the bars are bumpy. Roll thousands and they settle on the true probability (dashed marks): the law of large numbers."
      goal="With one die, roll at least 1,000 times until every face is within 2% of 1/6."
      done={done}
      onReset={() => { setCounts(Array(13).fill(0)); setTotal(0); }}
    >
      <Seg value={mode} onChange={(v) => { setMode(v); setCounts(Array(13).fill(0)); setTotal(0); }} options={[{ v: "one", label: "one die" }, { v: "two", label: "sum of two dice" }]} />
      <div className="row" style={{ marginTop: 10 }}>
        {face.map((f, i) => <span key={i} className="cell hot flash" style={{ fontSize: "1.8rem", width: 56, height: 56 }}>{["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"][f - 1]}</span>)}
        {[1, 10, 100, 1000].map((n) => <button key={n} type="button" className="btn btn-sm" onClick={() => roll(n)} data-sfx="none">roll {n.toLocaleString()}</button>)}
        <Stat label="rolls" value={total.toLocaleString()} />
      </div>
      <svg className="wsvg" viewBox="0 0 640 230" role="img" aria-label="Histogram of dice results">
        {faces.map((v, i) => {
          const w = 600 / faces.length;
          const p = total ? counts[v] / total : 0;
          const h = (p / top) * H;
          return (
            <g key={v}>
              <rect className="anim" x={20 + i * w + 4} y={200 - h} width={w - 8} height={h} rx={5} fill={C.blue} stroke={C.ink} strokeWidth={2} />
              <line x1={20 + i * w} x2={20 + (i + 1) * w} y1={200 - (ideal(v) / top) * H} y2={200 - (ideal(v) / top) * H} stroke={C.pink} strokeWidth={3} strokeDasharray="6 4" />
              <text x={20 + i * w + w / 2} y={220} textAnchor="middle" fontSize={15} fontWeight={800}>{v}</text>
            </g>
          );
        })}
      </svg>
      <Code>{`rng = np.random.default_rng()\nrolls = rng.integers(1, 7, size=${total})\nworst gap from the true probability: ${total ? fmt(maxDev * 100, 1) + "%" : "—"}`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- pandas-dataframes: live filter ---------------- */
const SALES = [
  { city: "Pune", month: "Jan", sales: 120 }, { city: "Leeds", month: "Jan", sales: 95 }, { city: "Austin", month: "Jan", sales: 150 },
  { city: "Pune", month: "Feb", sales: 130 }, { city: "Leeds", month: "Feb", sales: 110 }, { city: "Austin", month: "Feb", sales: 160 },
  { city: "Pune", month: "Mar", sales: 142 }, { city: "Leeds", month: "Mar", sales: 88 }, { city: "Austin", month: "Mar", sales: 138 },
];
export function TableLab() {
  const [min, setMin] = useState(80);
  const [city, setCity] = useState("all");
  const [sort, setSort] = useState(false);
  let rows = SALES.map((r, i) => ({ ...r, i })).filter((r) => r.sales > min && (city === "all" || r.city === city));
  if (sort) rows = [...rows].sort((a, b) => b.sales - a.sales);
  const cond = [`df["sales"] > ${min}`, ...(city === "all" ? [] : [`df["city"] == "${city}"`])];
  const code = `df[${cond.length > 1 ? cond.map((c) => `(${c})`).join(" & ") : cond[0]}]${sort ? '.sort_values("sales", ascending=False)' : ""}`;
  const done = city === "Austin" && min >= 140 && rows.length > 0;
  return (
    <WidgetFrame
      title="Filter a DataFrame"
      say="Move the slider and pick a city: the rows that pass the boolean mask stay, the rest fade away. The pandas code writes itself."
      goal="Show only Austin rows with sales above 140."
      done={done}
      onReset={() => { setMin(80); setCity("all"); setSort(false); }}
    >
      <div className="controls" style={{ marginTop: 0 }}>
        <Slider label='sales >' value={min} min={80} max={160} step={2} onChange={setMin} color={C.blue} />
        <Seg value={city} onChange={setCity} options={["all", "Pune", "Leeds", "Austin"].map((c) => ({ v: c, label: c }))} label="city" />
      </div>
      <label className="toggle-row" style={{ justifyContent: "flex-start", gap: 10 }}><input type="checkbox" className="switch" checked={sort} onChange={(e) => setSort(e.target.checked)} /> sort by sales</label>
      <div className="table-wrap" style={{ marginTop: 10 }}>
        <table>
          <thead><tr><th></th><th>city</th><th>month</th><th>sales</th></tr></thead>
          <tbody>
            {SALES.map((r, i) => {
              const keep = rows.some((x) => x.i === i);
              return (
                <tr key={i} style={{ opacity: keep ? 1 : 0.18, transition: "opacity .35s", order: 0 }}>
                  <td className="muted mono">{i}</td><td>{r.city}</td><td>{r.month}</td>
                  <td><span className="bar-h" style={{ display: "inline-block", width: r.sales - 60, background: keep ? C.mint : C.grey, verticalAlign: "middle", height: 18 }} /> {r.sales}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="row" style={{ marginTop: 8 }}><Stat label="shape" value={`(${rows.length}, 3)`} />{sort && <Stat label="order" value={rows.map((r) => r.i).join(", ")} />}</div>
      <Code>{code}</Code>
    </WidgetFrame>
  );
}

/* ---------------- groupby, NaN and binning ---------------- */
const RAW = [
  { city: "Pune", sales: 120 }, { city: "Leeds", sales: NaN }, { city: "Austin", sales: 150 }, { city: "Pune", sales: 130 },
  { city: "Austin", sales: 160 }, { city: "Leeds", sales: 85 }, { city: "Pune", sales: NaN }, { city: "Leeds", sales: 300 },
];
export function GroupByLab() {
  const [strategy, setStrategy] = useState<"none" | "drop" | "mean" | "median">("none");
  const [tried, setTried] = useState<Set<string>>(new Set());
  const known = RAW.map((r) => r.sales).filter((v) => !Number.isNaN(v));
  const mean = known.reduce((s, v) => s + v, 0) / known.length;
  const sorted = [...known].sort((a, b) => a - b);
  const median = sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
  const filled = RAW.map((r) => ({ ...r, filled: Number.isNaN(r.sales) && (strategy === "mean" || strategy === "median"), sales: Number.isNaN(r.sales) ? (strategy === "mean" ? mean : strategy === "median" ? median : NaN) : r.sales }))
    .filter((r) => strategy !== "drop" || !Number.isNaN(r.sales));
  const cities = ["Austin", "Leeds", "Pune"];
  const avg = (c: string) => {
    const v = filled.filter((r) => r.city === c && !Number.isNaN(r.sales)).map((r) => r.sales);
    return v.length ? v.reduce((s, x) => s + x, 0) / v.length : 0;
  };
  const pick = (s: typeof strategy) => { setStrategy(s); setTried((t) => new Set(t).add(s)); sound.kalimba(s === "median" ? 8 : 5); };
  return (
    <WidgetFrame
      title="Fill the gaps, then group"
      say="Two sales values are missing (NaN), and Leeds has one huge outlier (300). Pick how to fill the gaps and watch the city averages move."
      goal="Try both the mean and the median fill, and notice which one the outlier drags upward."
      done={tried.has("mean") && tried.has("median")}
      onReset={() => { setStrategy("none"); setTried(new Set()); }}
    >
      <Seg value={strategy} onChange={pick} options={[{ v: "none", label: "leave NaN" }, { v: "drop", label: "dropna()" }, { v: "mean", label: `fillna(mean = ${fmt(mean, 1)})` }, { v: "median", label: `fillna(median = ${fmt(median, 1)})` }]} />
      <div className="grid grid-2" style={{ marginTop: 12, alignItems: "start" }}>
        <div className="cell-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          {filled.map((r, i) => (
            <Fragment key={i}>
              <span key={`c${i}`} className="cell" style={{ justifyContent: "start", paddingLeft: 10 }}>{r.city}</span>
              <span key={`s${i}`} className={`cell${Number.isNaN(r.sales) ? " bad" : r.filled ? " hot flash" : ""}`}>{Number.isNaN(r.sales) ? "NaN" : fmt(r.sales, 1)}</span>
            </Fragment>
          ))}
        </div>
        <div>
          <strong>df.groupby(&quot;city&quot;)[&quot;sales&quot;].mean()</strong>
          {cities.map((c) => (
            <div key={c} className="row" style={{ marginTop: 8, flexWrap: "nowrap" }}>
              <span style={{ width: 64, fontWeight: 700 }}>{c}</span>
              <span className="bar-h" style={{ width: avg(c) * 0.9, background: c === "Leeds" ? C.pink : C.blue }} />
              <span className="mono">{fmt(avg(c), 1)}</span>
            </div>
          ))}
        </div>
      </div>
      <Code>{strategy === "none" ? 'df["sales"].isna().sum()   # 2' : strategy === "drop" ? "df = df.dropna()   # loses 2 rows" : `df["sales"] = df["sales"].fillna(df["sales"].${strategy}())`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- plotting: choose the chart ---------------- */
const QUESTIONS = [
  { q: "How did monthly sales change over the year?", a: "line" },
  { q: "Are taller students also heavier?", a: "scatter" },
  { q: "How are exam scores spread out?", a: "hist" },
  { q: "Which city sold the most in total?", a: "bar" },
];
export function ChartChooser() {
  const [qi, setQi] = useState(0);
  const [pickd, setPickd] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const data = useMemo(() => {
    const rng = createRng(5);
    return {
      line: Array.from({ length: 12 }, (_, i) => 40 + i * 6 + rng.int(-8, 8)),
      scatter: Array.from({ length: 24 }, () => { const h = rng.int(130, 185); return [h, h * 0.55 - 40 + rng.int(-8, 8)]; }),
      hist: [2, 5, 9, 14, 18, 15, 9, 5, 2],
      bar: [["Pune", 392], ["Leeds", 293], ["Austin", 448]] as [string, number][],
    };
  }, []);
  const q = QUESTIONS[qi % QUESTIONS.length];
  const choose = (c: string) => {
    if (pickd) return;
    setPickd(c);
    if (c === q.a) { setScore(score + 1); sound.correct(score + 1); } else sound.oops();
  };
  const kind = pickd ?? "none";
  return (
    <WidgetFrame
      title="Pick the right chart"
      say="Every question deserves its own chart. Pick one and watch the data draw itself that way. Does it answer the question?"
      goal="Get 4 questions right."
      done={score >= 4}
      onReset={() => { setQi(0); setPickd(null); setScore(0); }}
    >
      <p className="q-prompt" style={{ marginBottom: 8 }}>{q.q}</p>
      <Seg value={kind} onChange={choose} options={[{ v: "line", label: "line" }, { v: "scatter", label: "scatter" }, { v: "hist", label: "histogram" }, { v: "bar", label: "bar" }]} />
      <svg className="wsvg" viewBox="0 0 640 220" role="img" aria-label={`A ${kind} chart`} style={{ marginTop: 10 }}>
        <line x1={40} y1={190} x2={620} y2={190} stroke={C.ink} strokeWidth={3} />
        <line x1={40} y1={20} x2={40} y2={190} stroke={C.ink} strokeWidth={3} />
        {kind === "line" && <polyline className="anim" fill="none" stroke={C.blue} strokeWidth={4} points={data.line.map((v, i) => `${60 + i * 50},${190 - v * 1.3}`).join(" ")} style={{ strokeDasharray: 1000, animation: "draw 1s ease both" }} />}
        {kind === "scatter" && data.scatter.map(([h, w], i) => <circle key={i} cx={60 + (h - 130) * 10} cy={190 - w * 3} r={7} fill={C.pink} stroke={C.ink} strokeWidth={2} style={{ animation: `rise .4s ${i * 0.03}s ease both` }} />)}
        {kind === "hist" && data.hist.map((v, i) => <rect key={i} x={60 + i * 62} y={190 - v * 8} width={60} height={v * 8} fill={C.mint} stroke={C.ink} strokeWidth={2} style={{ animation: `rise .4s ${i * 0.05}s ease both` }} />)}
        {kind === "bar" && data.bar.map(([c, v], i) => (
          <g key={c}><rect x={100 + i * 170} y={190 - v * 0.35} width={110} height={v * 0.35} fill={C.yellow} stroke={C.ink} strokeWidth={3} style={{ animation: `rise .4s ${i * 0.08}s ease both` }} /><text x={155 + i * 170} y={210} textAnchor="middle" fontWeight={800}>{c}</text></g>
        ))}
        {kind === "none" && <text x={330} y={110} textAnchor="middle" fontSize={20} fontWeight={800} fill="#4a4453">Pick a chart type ↑</text>}
      </svg>
      {pickd && (
        <div className="row">
          <p className={`feedback ${pickd === q.a ? "good" : "try"}`} style={{ margin: 0, flex: 1 }}>
            {pickd === q.a ? "Yes! This chart answers the question at a glance." : `Hmm, a ${q.a === "hist" ? "histogram" : q.a} chart answers this better. Look how hard it is to read the answer here.`}
          </p>
          <button type="button" className="btn btn-blue" onClick={() => { setQi(qi + 1); setPickd(null); }}>Next question</button>
        </div>
      )}
      <div className="row" style={{ marginTop: 8 }}><Stat label="correct" value={`${score} / 4`} /></div>
    </WidgetFrame>
  );
}
