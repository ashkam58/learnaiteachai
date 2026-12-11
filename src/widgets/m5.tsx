"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Slider } from "@/learn/LabFrame";
import { sound } from "@/lib/audio";
import { createRng } from "@/lib/rng";
import { C, Code, Seg, Stat, WidgetFrame, fmt, polyEval, polyFit, svgXY, useRunner } from "./kit";

/* ---------------- numeric-features: log transform + polynomial fit ---------------- */
export function TransformLab() {
  const views = useMemo(() => { const r = createRng(4); return Array.from({ length: 120 }, () => Math.round(Math.exp(r.next() * 9))); }, []);
  const [useLog, setUseLog] = useState(false);
  const [deg, setDeg] = useState(1);
  const vals = views.map((v) => (useLog ? Math.log1p(v) : v));
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const bins = 10;
  const counts = Array(bins).fill(0);
  vals.forEach((v) => counts[Math.min(bins - 1, Math.floor(((v - lo) / (hi - lo)) * bins))]++);
  const maxC = Math.max(...counts);
  const pts = useMemo(() => { const r = createRng(9); return Array.from({ length: 18 }, (_, i) => { const x = -1 + (2 * i) / 17; return [x, 2 * x * x - 0.5 + (r.next() - 0.5) * 0.25]; }); }, []);
  const coef = polyFit(pts.map((p) => p[0]), pts.map((p) => p[1]), deg);
  const my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const ssr = pts.reduce((s, p) => s + (p[1] - polyEval(coef, p[0])) ** 2, 0);
  const sst = pts.reduce((s, p) => s + (p[1] - my) ** 2, 0);
  const r2 = 1 - ssr / sst;
  const X = (x: number) => 330 + x * 280;
  const Y = (y: number) => 200 - (y + 0.8) * 80;
  return (
    <WidgetFrame
      title="Reshape the numbers"
      say="View counts pile up near zero with a long tail. A log squashes the tail. Then give a straight-line model a squared feature so it can bend."
      goal="Make the histogram roughly symmetric with log1p, and reach R² ≥ 0.95 on the curve."
      done={useLog && r2 >= 0.95}
      onReset={() => { setUseLog(false); setDeg(1); }}
    >
      <label className="toggle-row" style={{ justifyContent: "flex-start", gap: 10 }}><input type="checkbox" className="switch" checked={useLog} onChange={(e) => { setUseLog(e.target.checked); sound.whoosh(); }} /> np.log1p(views)</label>
      <svg className="wsvg" viewBox="0 0 640 170" role="img" aria-label="Histogram of views">
        {counts.map((c, i) => <rect key={i} className="anim" x={20 + i * 60} y={150 - (c / maxC) * 130} width={54} height={(c / maxC) * 130} rx={4} fill={useLog ? C.mint : C.pink} stroke={C.ink} strokeWidth={2} />)}
        <text x={20} y={166} fontSize={13} fontWeight={700}>{fmt(lo, 1)}</text>
        <text x={620} y={166} textAnchor="end" fontSize={13} fontWeight={700}>{fmt(hi, 1)}</text>
      </svg>
      <h4 style={{ margin: "12px 0 6px" }}>Polynomial features</h4>
      <svg className="wsvg" viewBox="0 0 660 230" role="img" aria-label={`Degree ${deg} fit, R squared ${fmt(r2, 2)}`}>
        <path className="anim" d={"M" + Array.from({ length: 81 }, (_, i) => { const x = -1 + i / 40; return `${X(x)},${Y(polyEval(coef, x))}`; }).join("L")} fill="none" stroke={C.blue} strokeWidth={4} />
        {pts.map((p, i) => <circle key={i} cx={X(p[0])} cy={Y(p[1])} r={6} fill={C.yellow} stroke={C.ink} strokeWidth={2} />)}
      </svg>
      <Slider label="degree" value={deg} min={1} max={3} step={1} onChange={setDeg} color={C.blue} />
      <div className="row"><Stat label="R²" value={fmt(r2, 3)} tone={r2 >= 0.95 ? "good" : "bad"} /></div>
      <Code>{`PolynomialFeatures(degree=${deg}).fit_transform(X)   # adds ${deg === 1 ? "nothing" : deg === 2 ? "x²" : "x², x³"}`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- text: bag of words ---------------- */
const STOP = new Set(["the", "a", "is", "and", "it", "was", "of", "to"]);
export function BowLab() {
  const [docs, setDocs] = useState(["the film was good", "the film was not good", "good acting and good music"]);
  const [ngram, setNgram] = useState<1 | 2>(1);
  const [stop, setStop] = useState(false);
  const tok = (d: string) => {
    const w = d.toLowerCase().match(/[a-z']+/g) ?? [];
    const kept = stop ? w.filter((x) => !STOP.has(x)) : w;
    return ngram === 1 ? kept : [...kept, ...kept.slice(0, -1).map((x, i) => `${x} ${kept[i + 1]}`)];
  };
  const toks = docs.map(tok);
  const vocab = [...new Set(toks.flat())].sort();
  const done = ngram === 2 && vocab.includes("not good");
  return (
    <WidgetFrame
      title="Bag-of-words builder"
      say="Every word in the vocabulary becomes a column; each document becomes a row of counts. Edit the reviews and watch the matrix rebuild."
      goal="Turn on bigrams so the model can tell 'not good' apart from 'good'."
      done={done}
      onReset={() => { setDocs(["the film was good", "the film was not good", "good acting and good music"]); setNgram(1); setStop(false); }}
    >
      <div className="stack">
        {docs.map((d, i) => (
          <input key={i} value={d} onChange={(e) => setDocs(docs.map((x, j) => (j === i ? e.target.value.slice(0, 60) : x)))} aria-label={`Document ${i + 1}`} style={{ minHeight: 44, font: "inherit", border: "var(--border)", borderRadius: 10, padding: "0 10px", width: "100%" }} />
        ))}
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <Seg value={ngram} onChange={(v) => setNgram(v)} options={[{ v: 1, label: "words" }, { v: 2, label: "words + bigrams" }]} />
        <label className="toggle-row" style={{ gap: 8 }}><input type="checkbox" className="switch" checked={stop} onChange={(e) => setStop(e.target.checked)} /> remove stop words</label>
      </div>
      <div className="table-wrap" style={{ marginTop: 10 }}>
        <table>
          <thead><tr><th>doc</th>{vocab.map((v) => <th key={v} style={{ whiteSpace: "nowrap", background: v === "not good" ? C.yellow : undefined }}>{v}</th>)}</tr></thead>
          <tbody>
            {toks.map((t, i) => (
              <tr key={i}>
                <td className="mono">{i}</td>
                {vocab.map((v) => { const c = t.filter((x) => x === v).length; return <td key={v} className="mono" style={{ background: c ? C.mintSoft : undefined, fontWeight: c ? 800 : 400, textAlign: "center" }}>{c}</td>; })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="row" style={{ marginTop: 8 }}><Stat label="vocabulary" value={vocab.length} /><Stat label="matrix" value={`${docs.length} × ${vocab.length}`} /></div>
      <Code>{`CountVectorizer(ngram_range=(1, ${ngram})${stop ? ', stop_words=[...]' : ""}).fit_transform(docs)`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- tf-idf search ---------------- */
const DOCS = [
  "python code for data science and machine learning",
  "easy pasta recipe with tomato garlic and basil cooking",
  "football match report with goals and a late winner",
  "rocket launch to the moon and space station news",
];
export function TfidfLab() {
  const [query, setQuery] = useState("python data");
  const words = (s: string): string[] => s.toLowerCase().match(/[a-z]+/g) ?? [];
  const docToks = DOCS.map(words);
  const vocab = [...new Set(docToks.flat())];
  const n = DOCS.length;
  const idf = (w: string) => Math.log((1 + n) / (1 + docToks.filter((d) => d.includes(w)).length)) + 1;
  const vec = (toks: string[]) => {
    const v = vocab.map((w) => toks.filter((t) => t === w).length * idf(w));
    const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
    return v.map((x) => x / norm);
  };
  const dv = docToks.map(vec);
  const qv = vec(words(query));
  const sims = dv.map((d) => d.reduce((s, x, i) => s + x * qv[i], 0));
  const order = sims.map((s, i) => ({ s, i })).sort((a, b) => b.s - a.s);
  const done = order[0].i === 1 && order[0].s > 0;
  return (
    <WidgetFrame
      title="Build a tiny search engine"
      say="Each document becomes a tf-idf vector; so does your query. Cosine similarity ranks them. Rare, specific words count for more than common ones."
      goal="Type a query that puts the cooking document first."
      done={done}
      onReset={() => setQuery("python data")}
    >
      <input value={query} onChange={(e) => { setQuery(e.target.value.slice(0, 60)); sound.pop(); }} aria-label="Search query" style={{ width: "100%", minHeight: 52, font: "inherit", fontSize: "1.2rem", border: "var(--border)", borderRadius: 14, padding: "0 14px" }} />
      <div className="stack" style={{ marginTop: 12 }}>
        {order.map(({ s, i }, rank) => (
          <div key={i} className="panel" style={{ padding: 12, boxShadow: "none", transform: `translateY(0)`, transition: "all .4s", background: rank === 0 && s > 0 ? C.mintSoft : undefined }}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <span><strong>#{rank + 1}</strong> {DOCS[i]}</span>
              <span className="mono">{fmt(s, 3)}</span>
            </div>
            <span className="bar-h" style={{ display: "block", width: `${Math.max(1, s * 100)}%`, background: C.blue, height: 12, marginTop: 6 }} />
          </div>
        ))}
      </div>
      <Code>{`idf("and") = ${fmt(idf("and"), 2)}   (in 3 of 4 docs: common)\nidf("pasta") = ${fmt(idf("pasta"), 2)}   (in 1 doc: specific)`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- categorical-at-scale: hashing ---------------- */
const SITES = ["news", "games", "shop", "maps", "mail", "video", "music", "travel", "food", "sport", "kids", "books", "tech", "weather", "jobs", "cars", "health", "movies", "photos", "learn", "chess", "art", "code", "pets"];
const fnv = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export function HashBuckets() {
  const [cats, setCats] = useState<string[]>(["news", "games", "shop"]);
  const [nb, setNb] = useState(8);
  const [fresh, setFresh] = useState<string | null>(null);
  const buckets = Array.from({ length: nb }, (_, b) => cats.filter((c) => fnv(c) % nb === b));
  const collisions = buckets.reduce((s, b) => s + Math.max(0, b.length - 1), 0);
  const add = () => {
    const next = SITES.find((s) => !cats.includes(s));
    if (!next) return;
    setCats([...cats, next]);
    setFresh(next);
    sound.kalimba(fnv(next) % 13);
  };
  const done = cats.length >= 20 && collisions <= 2;
  return (
    <WidgetFrame
      title="Feature hashing"
      say="Instead of one column per category, hash each name into a fixed number of buckets. Few buckets: lots of collisions. More buckets: fewer, but more columns."
      goal="Add 20 categories, then find a bucket count with at most 2 collisions."
      done={done}
      onReset={() => { setCats(["news", "games", "shop"]); setNb(8); }}
    >
      <div className="row">
        <button type="button" className="btn btn-blue" onClick={add} disabled={cats.length >= SITES.length}>+ category</button>
        <button type="button" className="btn btn-sm" onClick={() => setCats(SITES.slice(0, 20))}>add 20 at once</button>
        <Stat label="categories" value={cats.length} />
        <Stat label="collisions" value={collisions} tone={collisions <= 2 ? "good" : "bad"} />
      </div>
      <Slider label="n_features (buckets)" value={nb} min={4} max={64} step={4} onChange={setNb} color={C.yellow} />
      <div className="cell-grid" style={{ gridTemplateColumns: `repeat(${Math.min(nb, 8)}, 1fr)`, marginTop: 8 }}>
        {buckets.map((b, i) => (
          <div key={i} className="cell" style={{ minHeight: 60, alignContent: "start", padding: 4, background: b.length > 1 ? C.pinkSoft : b.length ? C.mintSoft : C.paper, gap: 2, display: "grid" }}>
            <span className="muted" style={{ fontSize: "0.7rem" }}>#{i}</span>
            {b.map((c) => <span key={c} style={{ fontSize: "0.72rem", fontFamily: "var(--font-body)", background: c === fresh ? C.yellow : undefined, borderRadius: 4 }}>{c}</span>)}
          </div>
        ))}
      </div>
      <Code>{`FeatureHasher(n_features=${nb}, input_type="string")   # always ${nb} columns, whatever the number of categories`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- k-means (used by feature engineering AND clustering) ---------------- */
function blobs(seed: number) {
  const r = createRng(seed);
  const centres = [[2, 2], [7, 3], [4.5, 7.5], [8, 8]];
  return Array.from({ length: 120 }, (_, i) => { const c = centres[i % 4]; return [c[0] + (r.next() - 0.5) * 2, c[1] + (r.next() - 0.5) * 2]; });
}
const PAL = [C.blue, C.pink, C.yellow, C.mint, "#ff9a3c", "#9b6bff"];
const sil = (pts: number[][], lab: number[]) => {
  const d = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const ks = [...new Set(lab)];
  if (ks.length < 2) return 0;
  let tot = 0;
  pts.forEach((p, i) => {
    const mine = pts.filter((_, j) => lab[j] === lab[i] && j !== i);
    const a = mine.length ? mine.reduce((s, q) => s + d(p, q), 0) / mine.length : 0;
    const b = Math.min(...ks.filter((k) => k !== lab[i]).map((k) => { const o = pts.filter((_, j) => lab[j] === k); return o.reduce((s, q) => s + d(p, q), 0) / o.length; }));
    tot += (b - a) / Math.max(a, b);
  });
  return tot / pts.length;
};
export function KMeansLab({ mode = "features" }: { mode?: "features" | "clustering" }) {
  const [seed, setSeed] = useState(3);
  const [pts, setPts] = useState(() => blobs(3));
  const [k, setK] = useState(3);
  const [cent, setCent] = useState<number[][]>([]);
  const [lab, setLab] = useState<number[]>([]);
  const [phase, setPhase] = useState<"assign" | "update">("assign");
  const [converged, setConverged] = useState(false);
  const [scores, setScores] = useState<Record<number, number>>({});
  const { run, running } = useRunner();
  const svg = useRef<SVGSVGElement>(null);
  const init = (kk = k, p = pts) => { const r = createRng(seed * 7 + kk); const c = r.shuffle(p).slice(0, kk).map((q) => [...q]); setCent(c); setLab([]); setPhase("assign"); setConverged(false); return c; };
  const assign = (c: number[][], p = pts) => p.map((q) => { let best = 0; c.forEach((cc, i) => { if (Math.hypot(q[0] - cc[0], q[1] - cc[1]) < Math.hypot(q[0] - c[best][0], q[1] - c[best][1])) best = i; }); return best; });
  const update = (l: number[], c: number[][], p = pts) => c.map((cc, i) => { const m = p.filter((_, j) => l[j] === i); return m.length ? [m.reduce((s, q) => s + q[0], 0) / m.length, m.reduce((s, q) => s + q[1], 0) / m.length] : cc; });
  const step = () => {
    const c = cent.length === k ? cent : init();
    if (phase === "assign") { setLab(assign(c)); setPhase("update"); sound.kalimba(4); }
    else { const nc = update(lab, c); const moved = nc.some((q, i) => Math.hypot(q[0] - c[i][0], q[1] - c[i][1]) > 1e-6); setCent(nc); setPhase("assign"); sound.kalimba(7); if (!moved) finish(lab); }
  };
  const finish = (l: number[]) => { setConverged(true); setScores((s) => ({ ...s, [k]: sil(pts, l) })); sound.levelUp(); };
  const runAll = () => run(async (pause) => {
    let c = cent.length === k ? cent : init();
    for (let it = 0; it < 30; it++) {
      const l = assign(c); setLab(l); sound.kalimba(3 + (it % 6)); await pause(450);
      const nc = update(l, c); const moved = nc.some((q, i) => Math.hypot(q[0] - c[i][0], q[1] - c[i][1]) > 1e-6); c = nc; setCent(nc); await pause(450);
      if (!moved) { finish(l); break; }
    }
  });
  const X = (v: number) => 20 + v * 60, Y = (v: number) => 300 - v * 30;
  const bestK = Object.keys(scores).length ? Number(Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0]) : null;
  const done = mode === "features" ? converged && k === 4 : Object.keys(scores).length >= 3 && converged && k === bestK;
  return (
    <WidgetFrame
      title={mode === "features" ? "k-means, one step at a time" : "Find the right number of clusters"}
      say="Step 1: every point joins its nearest centre (colour). Step 2: each centre moves to the middle of its points. Repeat until nothing moves. Tap the chart to add points."
      goal={mode === "features" ? "Run k-means to convergence with k = 4." : "Converge with at least 3 different k values and finish on the k with the best silhouette score."}
      done={done}
      onReset={() => { setCent([]); setLab([]); setConverged(false); setScores({}); }}
    >
      <svg ref={svg} className="wsvg" viewBox="0 0 640 320" role="img" aria-label={`k-means with k = ${k}`} onClick={(e) => { if (!svg.current || running) return; const p = svgXY(svg.current, e); const np = [...pts, [(p.x - 20) / 60, (300 - p.y) / 30]]; setPts(np); setConverged(false); sound.pop(); if (cent.length) setLab(assign(cent, np)); }}>
        {pts.map((p, i) => <circle key={i} className="anim" cx={X(p[0])} cy={Y(p[1])} r={6} fill={lab.length ? PAL[lab[i] ?? 0] : C.paper} stroke={C.ink} strokeWidth={1.5} />)}
        {cent.map((c, i) => (
          <g key={i} className="anim" style={{ transform: `translate(${X(c[0])}px, ${Y(c[1])}px)` }}>
            <path d="M0,-16 L5,-5 L16,-5 L7,2 L10,14 L0,7 L-10,14 L-7,2 L-16,-5 L-5,-5Z" fill={PAL[i]} stroke={C.ink} strokeWidth={2.5} />
          </g>
        ))}
      </svg>
      <Slider label="k" value={k} min={2} max={6} step={1} onChange={(v) => { setK(v); init(v); }} color={C.pink} />
      <div className="row">
        <button type="button" className="btn btn-blue" onClick={step} disabled={running}>Step: {phase === "assign" ? "assign points" : "move centres"}</button>
        <button type="button" className="btn btn-pink" onClick={runAll} disabled={running}>▶ Run to convergence</button>
        <button type="button" className="btn btn-sm" disabled={running} onClick={() => { const s = seed + 1; setSeed(s); const p = blobs(s); setPts(p); setCent([]); setLab([]); setConverged(false); }}>new data</button>
        {converged && <Stat label="converged" value="✓" tone="good" />}
      </div>
      {Object.keys(scores).length > 0 && (
        <div className="row" style={{ marginTop: 8 }}>
          {Object.entries(scores).map(([kk, s]) => <span key={kk} className={`chip ${Number(kk) === bestK ? "chip-mint" : ""}`}>k={kk}: silhouette {fmt(s, 3)}</span>)}
        </div>
      )}
      <Code>{mode === "features" ? `KMeans(n_clusters=${k}).fit(X).transform(X)   # ${k} new features: distance to each centre` : `silhouette_score(X, KMeans(n_clusters=${k}).fit_predict(X))`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- image-features: paint and filter ---------------- */
const KERNELS: Record<string, number[][]> = { vertical: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], horizontal: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]] };
export function ConvMini() {
  const N = 8;
  // starts with a tall stripe: it has vertical edges but no horizontal ones
  const [img, setImg] = useState<number[][]>(() => Array.from({ length: N }, () => Array.from({ length: N }, (_, x) => (x >= 3 && x <= 4 ? 1 : 0))));
  const [painted, setPainted] = useState(false);
  const [kname, setK] = useState("vertical");
  const [lit, setLit] = useState<Set<string>>(new Set());
  const paint = useRef<number | null>(null);
  const k = KERNELS[kname];
  const out = Array.from({ length: N - 2 }, (_, r) => Array.from({ length: N - 2 }, (_, c) => { let s = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += img[r + i][c + j] * k[i][j]; return s; }));
  const maxAbs = Math.max(...out.flat().map(Math.abs));
  useEffect(() => {
    if (painted && maxAbs >= 2) setLit((l) => (l.has(kname) ? l : new Set(l).add(kname)));
  }, [painted, maxAbs, kname]);
  const set = (y: number, x: number, start: boolean) => {
    if (start) paint.current = img[y][x] ? 0 : 1;
    if (paint.current === null) return;
    if (img[y][x] === paint.current) return;
    const v = paint.current;
    setPainted(true);
    setImg(img.map((row, a) => row.map((c, b) => (a === y && b === x ? v : c))));
    sound.kalimba(N - y);
  };
  return (
    <WidgetFrame
      title="Edge detector"
      say="Paint pixels on the left. The filter slides over every 3×3 patch and writes one number on the right: green where dark turns bright, pink where bright turns dark."
      goal="Paint a shape that makes BOTH the vertical and the horizontal filter light up (|value| ≥ 2)."
      done={lit.has("vertical") && lit.has("horizontal")}
      onReset={() => { setImg(Array.from({ length: N }, () => Array(N).fill(0))); setLit(new Set()); setPainted(false); }}
    >
      <Seg value={kname} onChange={setK} options={[{ v: "vertical", label: "vertical edges" }, { v: "horizontal", label: "horizontal edges" }]} label="Filter:" />
      <div className="row" style={{ alignItems: "flex-start", gap: 18, marginTop: 10 }} onPointerUp={() => (paint.current = null)} onPointerLeave={() => (paint.current = null)}>
        <div className="cell-grid" style={{ gridTemplateColumns: `repeat(${N}, 34px)`, gap: 2, touchAction: "none" }}>
          {img.map((row, y) => row.map((v, x) => (
            <span key={`${y}${x}`} onPointerDown={(e) => { (e.target as Element).releasePointerCapture?.(e.pointerId); set(y, x, true); }} onPointerEnter={() => set(y, x, false)} style={{ width: 34, height: 34, background: v ? C.ink : C.paper, border: "1px solid #16131a33", borderRadius: 4, cursor: "crosshair" }} />
          )))}
        </div>
        <span className="display" style={{ fontSize: "2rem", alignSelf: "center" }}>→</span>
        <div className="cell-grid" style={{ gridTemplateColumns: `repeat(${N - 2}, 40px)`, gap: 2 }}>
          {out.map((row, r) => row.map((v, c) => (
            <span key={`${r}${c}`} className="mono" style={{ width: 40, height: 40, display: "grid", placeItems: "center", fontWeight: 800, borderRadius: 4, border: "1px solid #16131a33", transition: "background .3s", background: v > 0 ? `rgba(22,198,138,${0.2 + 0.8 * (v / (maxAbs || 1))})` : v < 0 ? `rgba(255,61,127,${0.2 + 0.8 * (-v / (maxAbs || 1))})` : C.paper }}>{v || ""}</span>
          )))}
        </div>
      </div>
      <Code>{`kernel = np.array(${JSON.stringify(k)})\nfeature_map = convolve(image, kernel)   # 8×8 image → 6×6 map`}</Code>
    </WidgetFrame>
  );
}
