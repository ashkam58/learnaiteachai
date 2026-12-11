"use client";

import { useMemo, useRef, useState } from "react";
import { Slider } from "@/learn/LabFrame";
import { sound } from "@/lib/audio";
import { burst } from "@/lib/fx";
import { createRng } from "@/lib/rng";
import { C, Code, Seg, Stat, WidgetFrame, fmt, useRunner } from "./kit";

const gauss = (r: ReturnType<typeof createRng>) => { let s = 0; for (let i = 0; i < 6; i++) s += r.next(); return (s - 3) / Math.sqrt(0.5); };

/* ---------------- dynamic-programming: LCS table ---------------- */
const WORD_PAIRS: [string, string][] = [["ROBOT", "RABBIT"], ["PYTHON", "TYPHOON"], ["DATA", "DELTA"]];
export function LcsTable() {
  const [pair, setPair] = useState(0);
  const [a, b] = WORD_PAIRS[pair];
  const full = useMemo(() => {
    const t = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0) as number[]);
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) t[i][j] = a[i - 1] === b[j - 1] ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1]);
    return t;
  }, [a, b]);
  const cells = a.length * b.length;
  const [filled, setFilled] = useState(0);
  const [path, setPath] = useState<string[]>([]);
  const [guess, setGuess] = useState<number | null>(null);
  const { run, running } = useRunner();
  const cur = filled > 0 && filled <= cells ? { i: Math.floor((filled - 1) / b.length) + 1, j: ((filled - 1) % b.length) + 1 } : null;
  const isFilled = (i: number, j: number) => i === 0 || j === 0 || (i - 1) * b.length + j <= filled;
  const reset = (p = pair) => { setPair(p); setFilled(0); setPath([]); setGuess(null); };
  const step = () => {
    if (filled >= cells) return;
    const k = filled + 1;
    const i = Math.floor((k - 1) / b.length) + 1, j = ((k - 1) % b.length) + 1;
    if (a[i - 1] === b[j - 1]) sound.correct(1); else sound.note(0.3 + full[i][j] * 0.12, 0.2);
    setFilled(k);
  };
  const fillAll = () => run(async (pause) => {
    for (let k = filled + 1; k <= cells; k++) {
      const i = Math.floor((k - 1) / b.length) + 1, j = ((k - 1) % b.length) + 1;
      setFilled(k);
      if (a[i - 1] === b[j - 1]) sound.correct(1); else sound.note(0.3 + full[i][j] * 0.12, 0.15);
      await pause(a[i - 1] === b[j - 1] ? 260 : 90);
    }
  });
  const trace = () => run(async (pause) => {
    let i = a.length, j = b.length;
    const p: string[] = [];
    while (i > 0 && j > 0) {
      p.push(`${i},${j}`);
      setPath([...p]);
      await pause(180);
      if (a[i - 1] === b[j - 1]) { sound.kalimba(p.length + 2); i--; j--; }
      else if (full[i - 1][j] >= full[i][j - 1]) i--;
      else j--;
    }
    burst(`LCS = ${full[a.length][b.length]}`, "yellow");
  });
  const common = useMemo(() => {
    let i = a.length, j = b.length, s = "";
    while (i > 0 && j > 0) {
      if (a[i - 1] === b[j - 1]) { s = a[i - 1] + s; i--; j--; } else if (full[i - 1][j] >= full[i][j - 1]) i--; else j--;
    }
    return s;
  }, [a, b, full]);
  const answer = full[a.length][b.length];
  const traced = path.length > 0 && !running;
  const reads = cur ? (a[cur.i - 1] === b[cur.j - 1] ? [`${cur.i - 1},${cur.j - 1}`] : [`${cur.i - 1},${cur.j}`, `${cur.i},${cur.j - 1}`]) : [];
  return (
    <WidgetFrame
      title="Fill the LCS table"
      say="Each cell answers a small question: how long is the longest common subsequence of these two prefixes? Matching letters take the diagonal + 1; otherwise copy the bigger of up or left."
      goal="Guess the final answer, fill the table, then trace back to find the shared letters."
      done={traced && guess === answer}
      onReset={() => reset()}
    >
      <Seg value={pair} onChange={(v) => reset(v)} options={WORD_PAIRS.map((p, i) => ({ v: i, label: `${p[0]} vs ${p[1]}` }))} />
      <div className="row" style={{ margin: "10px 0" }}>
        <span style={{ fontWeight: 800 }}>Your guess for the corner:</span>
        {[1, 2, 3, 4, 5].map((g) => (
          <button key={g} type="button" className="btn btn-sm" aria-pressed={guess === g} style={guess === g ? { ["--btn-bg" as string]: filled >= cells ? (g === answer ? C.mint : C.pink) : C.yellow } : undefined} onClick={() => { setGuess(g); sound.pop(); }} data-sfx="none">{g}</button>
        ))}
      </div>
      <div className="lcs-grid" style={{ gridTemplateColumns: `repeat(${b.length + 2}, minmax(30px, 1fr))` }} role="table" aria-label={`LCS table for ${a} and ${b}`}>
        <span />
        <span className="lcs-h">ε</span>
        {[...b].map((ch, j) => <span key={j} className={`lcs-h${cur?.j === j + 1 ? " on" : ""}`}>{ch}</span>)}
        {Array.from({ length: a.length + 1 }, (_, i) => (
          <div key={i} style={{ display: "contents" }} role="row">
            <span className={`lcs-h${cur?.i === i && i > 0 ? " on" : ""}`}>{i === 0 ? "ε" : a[i - 1]}</span>
            {Array.from({ length: b.length + 1 }, (_, j) => {
              const key = `${i},${j}`;
              const match = i > 0 && j > 0 && a[i - 1] === b[j - 1];
              const cls = ["lcs-c", isFilled(i, j) ? "f" : "", match && isFilled(i, j) ? "m" : "", cur && cur.i === i && cur.j === j ? "cur" : "", reads.includes(key) ? "rd" : "", path.includes(key) ? (match ? "pm" : "p") : ""].join(" ");
              return <span key={j} className={cls} role="cell">{isFilled(i, j) ? full[i][j] : ""}</span>;
            })}
          </div>
        ))}
      </div>
      <div className="row" style={{ marginTop: 12 }}>
        <button type="button" className="btn btn-sm" onClick={step} disabled={running || filled >= cells}>+1 cell</button>
        <button type="button" className="btn btn-sm btn-pink" onClick={fillAll} disabled={running || filled >= cells}>▶ Fill the rest</button>
        <button type="button" className="btn btn-sm" onClick={trace} disabled={running || filled < cells}>↖ Trace back</button>
        <Stat label="cells filled" value={`${filled}/${cells}`} />
        {traced && <Stat label="shared letters" value={common} tone="good" />}
      </div>
      <Code>{cur ? (a[cur.i - 1] === b[cur.j - 1] ? `"${a[cur.i - 1]}" == "${b[cur.j - 1]}"  →  table[${cur.i}][${cur.j}] = table[${cur.i - 1}][${cur.j - 1}] + 1 = ${full[cur.i][cur.j]}` : `"${a[cur.i - 1]}" != "${b[cur.j - 1]}"  →  max(up ${full[cur.i - 1][cur.j]}, left ${full[cur.i][cur.j - 1]}) = ${full[cur.i][cur.j]}`) : `lcs("${a}", "${b}")  # press +1 cell to start`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- shortest-paths: be Dijkstra ---------------- */
const NODES: Record<string, [number, number]> = { A: [70, 160], B: [250, 60], C: [250, 260], D: [450, 110], E: [590, 230] };
export function DijkstraViz() {
  const [bc, setBc] = useState(1);
  const edges = useMemo<[string, string, number][]>(() => [["A", "B", 4], ["A", "C", 2], ["B", "C", bc], ["B", "D", 5], ["C", "D", 8], ["C", "E", 10], ["D", "E", 2]], [bc]);
  const [done, setDone] = useState<string[]>([]);
  const [dist, setDist] = useState<Record<string, number>>({ A: 0 });
  const [prev, setPrev] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("Click the node Dijkstra should finalise first.");
  const [mistakes, setMistakes] = useState(0);
  const [glow, setGlow] = useState<string[]>([]);
  const reset = (w = bc) => { setBc(w); setDone([]); setDist({ A: 0 }); setPrev({}); setMistakes(0); setGlow([]); setMsg("Click the node Dijkstra should finalise first."); };
  const open = Object.keys(dist).filter((n) => !done.includes(n));
  const best = open.length ? Math.min(...open.map((n) => dist[n])) : Infinity;
  const pick = (n: string) => {
    if (done.includes(n)) return;
    if (!(n in dist)) { setMistakes((m) => m + 1); sound.oops(); setMsg(`${n} hasn't been reached yet: its distance is still ∞.`); return; }
    if (dist[n] > best) { setMistakes((m) => m + 1); sound.oops(); setMsg(`Not yet: ${open.filter((o) => dist[o] === best).join(" or ")} is closer (${best}) than ${n} (${dist[n]}).`); return; }
    const nd = { ...dist }, np = { ...prev }, changed: string[] = [];
    for (const [u, v, w] of edges) {
      const other = u === n ? v : v === n ? u : null;
      if (!other || done.includes(other)) continue;
      if (dist[n] + w < (nd[other] ?? Infinity)) { nd[other] = dist[n] + w; np[other] = n; changed.push(other); }
    }
    setDone([...done, n]); setDist(nd); setPrev(np); setGlow(changed);
    sound.correct(2);
    setMsg(changed.length ? `Finalised ${n} at ${dist[n]}. Relaxed: ${changed.map((c) => `${c} → ${nd[c]}`).join(", ")}.` : `Finalised ${n} at ${dist[n]}. No neighbour got cheaper.`);
  };
  const route = (t: string) => { const r = [t]; while (prev[r[0]]) r.unshift(prev[r[0]]); return r; };
  const onRoute = (u: string, v: string) => { const r = route("E"); return done.includes("E") && r.some((x, i) => i > 0 && ((r[i - 1] === u && x === v) || (r[i - 1] === v && x === u))); };
  const all = done.length === 5;
  return (
    <WidgetFrame
      title="Be Dijkstra"
      say="You are the algorithm. Always finalise the unfinished node with the smallest known distance, then relax its roads. Pink numbers are tentative distances; mint nodes are final."
      goal="Finalise all five nodes in Dijkstra's order with no more than one mistake."
      done={all && mistakes <= 1}
      onReset={() => reset()}
    >
      <svg className="wsvg" viewBox="0 0 660 320" role="img" aria-label={`Graph. Final nodes: ${done.join(", ") || "none"}`}>
        {edges.map(([u, v, w]) => {
          const [x1, y1] = NODES[u], [x2, y2] = NODES[v];
          const hot = onRoute(u, v);
          return (
            <g key={u + v}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={hot ? C.yellow : C.ink} strokeWidth={hot ? 10 : 3} strokeLinecap="round" />
              {hot && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.ink} strokeWidth={3} />}
              <g transform={`translate(${(x1 + x2) / 2} ${(y1 + y2) / 2})`}><rect x={-15} y={-13} width={30} height={26} rx={6} fill={C.paper} stroke={C.ink} strokeWidth={2} /><text y={6} textAnchor="middle" fontWeight={800}>{w}</text></g>
            </g>
          );
        })}
        {Object.entries(NODES).map(([n, [x, y]]) => (
          <g key={n} onClick={() => pick(n)} style={{ cursor: done.includes(n) ? "default" : "pointer" }} role="button" aria-label={`Node ${n}${n in dist ? `, distance ${dist[n]}` : ", unreached"}`}>
            <circle cx={x} cy={y} r={30} fill={done.includes(n) ? C.mintSoft : glow.includes(n) ? C.yellowSoft : C.paper} stroke={C.ink} strokeWidth={4} className={glow.includes(n) ? "pulse-soft" : undefined} />
            <text x={x} y={y + 8} textAnchor="middle" fontWeight={900} fontSize={24}>{n}</text>
            <g transform={`translate(${x + 26} ${y - 30})`}><rect x={-4} y={-14} width={36} height={22} rx={8} fill={done.includes(n) ? C.mint : n in dist ? C.pink : "#ccc"} stroke={C.ink} strokeWidth={2} /><text x={14} y={3} textAnchor="middle" fontWeight={800} fill="#fff" fontSize={13}>{n in dist ? dist[n] : "∞"}</text></g>
          </g>
        ))}
      </svg>
      <p className="feedback show" role="status" style={{ margin: "6px 0 10px" }}>{msg}</p>
      <Slider label="Road B–C length (road works!)" value={bc} min={1} max={9} step={1} onChange={(v) => reset(v)} color={C.yellow} format={(v) => String(v)} />
      <div className="row">
        <Stat label="finalised" value={done.join(" → ") || "–"} />
        <Stat label="mistakes" value={mistakes} tone={mistakes <= 1 ? "good" : "bad"} />
        {done.includes("E") && <Stat label="best route to E" value={`${route("E").join(" → ")} = ${dist.E}`} tone="good" />}
      </div>
      <Code>{`heap = [${open.map((n) => `(${dist[n]}, "${n}")`).sort().join(", ")}]\nfinal = {${done.map((n) => `"${n}": ${dist[n]}`).join(", ")}}`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- reshape-and-stack ---------------- */
const SHAPES: { v: string; dims: number[] }[] = [
  { v: "(12,)", dims: [12] }, { v: "(3, 4)", dims: [3, 4] }, { v: "(4, 3)", dims: [4, 3] }, { v: "(2, 6)", dims: [2, 6] },
  { v: "(6, 2)", dims: [6, 2] }, { v: "(12, 1)", dims: [12, 1] }, { v: "(2, 2, 3)", dims: [2, 2, 3] }, { v: "(5, 3)", dims: [5, 3] },
];
const TILE_COLORS = [C.blue, C.pink, C.yellow, C.mint];
export function ReshapeLab() {
  const [shape, setShape] = useState("(12,)");
  const [T, setT] = useState(false);
  const [error, setError] = useState("");
  const dims = SHAPES.find((s) => s.v === shape)!.dims;
  const two = dims.length === 2;
  const rows = dims.length === 1 ? 1 : dims.length === 2 ? dims[0] : dims[1];
  const cols = dims.length === 1 ? 12 : dims.length === 2 ? dims[1] : dims[2];
  const effRows = T && two ? cols : rows, effCols = T && two ? rows : cols;
  const pos = (k: number) => {
    if (dims.length === 3) { const blk = Math.floor(k / 6), r = Math.floor((k % 6) / 3), c = k % 3; return { r, c: c + blk * 4 }; }
    const r = Math.floor(k / cols), c = k % cols;
    return T && two ? { r: c, c: r } : { r, c };
  };
  const firstCol = Array.from({ length: 12 }, (_, k) => k).filter((k) => pos(k).c === 0).sort((x, y) => pos(x).r - pos(y).r);
  const goalMet = dims.length === 2 && firstCol.join() === "0,3,6,9";
  const choose = (v: string) => {
    const d = SHAPES.find((s) => s.v === v)!.dims;
    if (d.reduce((p, q) => p * q, 1) !== 12) { setError(`ValueError: cannot reshape array of size 12 into shape ${v}`); sound.oops(); return; }
    setError(""); setShape(v); setT(false); sound.whoosh();
  };
  const cell = 46;
  const width = (dims.length === 3 ? 7 : effCols) * cell;
  const shown = T && two ? `(${dims[1]}, ${dims[0]})` : shape;
  return (
    <WidgetFrame
      title="Reshape the tiles"
      say="The same 12 numbers, read row by row, can be poured into different shapes. Watch where each tile flies. Transpose (.T) flips rows and columns."
      goal="Pick a shape whose first column reads 0, 3, 6, 9."
      done={goalMet}
      onReset={() => { setShape("(12,)"); setT(false); setError(""); }}
    >
      <div className="row" style={{ gap: 6 }}>
        {SHAPES.map((s) => (
          <button key={s.v} type="button" className="btn btn-sm mono" aria-pressed={shape === s.v} style={shape === s.v ? { ["--btn-bg" as string]: C.yellow } : undefined} onClick={() => choose(s.v)} data-sfx="none">{s.v}</button>
        ))}
        <button type="button" className="btn btn-sm btn-pink" disabled={!two} onClick={() => { setT(!T); sound.whoosh(); }} data-sfx="none">.T</button>
      </div>
      <div className="reshape-stage" style={{ height: effRows * cell + 24, maxWidth: "100%" }}>
        <div style={{ position: "relative", width, height: effRows * cell, margin: "12px auto" }}>
          {Array.from({ length: 12 }, (_, k) => {
            const p = pos(k);
            return (
              <span key={k} className="rs-tile" style={{ left: p.c * cell, top: p.r * cell, width: cell - 6, height: cell - 6, background: TILE_COLORS[Math.floor(k / 3) % 4], transitionDelay: `${k * 25}ms`, outline: goalMet && p.c === 0 ? `4px solid ${C.ink}` : undefined }}>{k}</span>
            );
          })}
        </div>
      </div>
      {error && <p className="feedback try" role="alert" style={{ margin: "0 0 10px" }}>{error}</p>}
      <div className="row">
        <Stat label="shape" value={shown} />
        <Stat label="size" value="12" />
        <Stat label="ndim" value={dims.length} />
        <Stat label="first column" value={dims.length === 1 ? "–" : firstCol.join(", ")} tone={goalMet ? "good" : undefined} />
      </div>
      <Code>{`a = np.arange(12)\nb = a.reshape${shape === "(12,)" ? "(12)" : shape}${T && two ? ".T" : ""}\nb.shape  # ${shown}`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- reading-writing-data: CSV loader ---------------- */
const RAW = "city;month;sales\nPune;Jan;120\nLeeds;Jan;95\nAustin;Jan;1S0";
export function CsvLab() {
  const [text, setText] = useState(RAW);
  const [sep, setSep] = useState<"," | ";" | "\t">(",");
  const [index, setIndex] = useState(true);
  const lines = text.replace(/\r/g, "").split("\n").filter((l) => l.trim());
  const header = (lines[0] ?? "").split(sep);
  const body = lines.slice(1).map((l) => l.split(sep));
  const dtype = (k: number) => {
    const vals = body.map((r) => (r[k] ?? "").trim());
    if (vals.every((v) => /^-?\d+$/.test(v))) return "int64";
    if (vals.every((v) => /^-?\d*\.?\d+(e-?\d+)?$/i.test(v))) return "float64";
    return "object";
  };
  const salesCol = header.findIndex((h) => h.trim() === "sales");
  const ok = header.length === 3 && salesCol >= 0 && dtype(salesCol) === "int64";
  const total = ok ? body.reduce((s, r) => s + Number(r[salesCol]), 0) : null;
  const out = [(index ? "," : "") + header.join(","), ...body.map((r, i) => (index ? `${i},` : "") + r.join(","))].join("\n");
  return (
    <WidgetFrame
      title="Load the messy file"
      say="This file came from a colleague's spreadsheet. Pick the right separator and fix anything that stops sales from being numbers. Watch the dtypes."
      goal="Get 3 columns with sales as int64 (the total should be 365)."
      done={ok}
      onReset={() => { setText(RAW); setSep(","); }}
    >
      <div className="grid grid-2" style={{ gap: 14 }}>
        <label style={{ display: "block" }}>
          <span style={{ fontWeight: 800 }}>sales.csv (you can edit it)</span>
          <textarea className="input mono" rows={6} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} style={{ width: "100%", marginTop: 6, fontSize: "0.95rem" }} />
        </label>
        <div>
          <Seg label="sep =" value={sep} onChange={setSep} options={[{ v: ",", label: '","' }, { v: ";", label: '";"' }, { v: "\t", label: '"\\t"' }]} />
          <div className="table-wrap" style={{ marginTop: 10 }}>
            <table>
              <thead><tr><th></th>{header.map((h, k) => <th key={k} className="mono">{h}<br /><span className={`chip ${dtype(k) === "object" ? "chip-pink" : "chip-mint"}`} style={{ fontSize: "0.72rem", padding: "1px 6px", minHeight: 0 }}>{dtype(k)}</span></th>)}</tr></thead>
              <tbody>{body.map((r, i) => <tr key={i}><td className="muted mono">{i}</td>{header.map((_, k) => <td key={k} className="mono">{r[k] ?? "NaN"}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </div>
      </div>
      <div className="row" style={{ marginTop: 12 }}>
        <Stat label="columns" value={header.length} tone={header.length === 3 ? "good" : "bad"} />
        <Stat label="rows" value={body.length} />
        <Stat label="sales total" value={total ?? "can't add text"} tone={total === 365 ? "good" : undefined} />
        <label className="toggle-row" style={{ gap: 8, minHeight: 40 }}><input type="checkbox" className="switch" checked={!index} onChange={(e) => setIndex(!e.target.checked)} /> index=False when saving</label>
      </div>
      <Code>{`df = pd.read_csv("sales.csv"${sep === "," ? "" : `, sep="${sep === "\t" ? "\\t" : sep}"`})\ndf.to_csv("clean.csv"${index ? "" : ", index=False"})  # writes:\n${out}`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- discretization: binning ---------------- */
export function BinningLab() {
  const data = useMemo(() => { const r = createRng(5); return Array.from({ length: 40 }, () => Math.round((18 + Math.pow(r.next(), 2.2) * 62) * 10) / 10).sort((x, y) => x - y); }, []);
  const [k, setK] = useState(3);
  const [mode, setMode] = useState<"uniform" | "quantile">("uniform");
  const lo = data[0], hi = data[data.length - 1];
  const edges = mode === "uniform"
    ? Array.from({ length: k + 1 }, (_, i) => lo + ((hi - lo) * i) / k)
    : Array.from({ length: k + 1 }, (_, i) => { const p = (i / k) * (data.length - 1); const f = Math.floor(p); return data[f] + (data[Math.min(f + 1, data.length - 1)] - data[f]) * (p - f); });
  const binOf = (v: number) => { let b = 0; for (let i = 1; i < k; i++) if (v >= edges[i]) b = i; return b; };
  const counts = Array.from({ length: k }, (_, b) => data.filter((v) => binOf(v) === b).length);
  const even = k === 4 && Math.max(...counts) - Math.min(...counts) <= 1;
  const X = (v: number) => 30 + ((v - 15) / 70) * 580;
  const cols = [C.blue, C.pink, C.yellow, C.mint, "#9b6bff", "#ff8a3d"];
  return (
    <WidgetFrame
      title="Cut ages into bins"
      say="These ages are skewed: lots of young people, a few older ones. Uniform bins have equal widths; quantile bins have equal counts. Compare the bars."
      goal="Use exactly 4 bins and make every bin hold 10 people (±1)."
      done={even}
      onReset={() => { setK(3); setMode("uniform"); }}
    >
      <Seg value={mode} onChange={setMode} options={[{ v: "uniform", label: "uniform (equal width)" }, { v: "quantile", label: "quantile (equal count)" }]} />
      <svg className="wsvg" viewBox="0 0 640 300" role="img" aria-label={`${k} ${mode} bins with counts ${counts.join(", ")}`}>
        {edges.slice(0, -1).map((e, b) => <rect key={b} className="anim" x={X(e)} y={20} width={Math.max(0, X(edges[b + 1]) - X(e))} height={90} fill={cols[b]} opacity={0.18} />)}
        {data.map((v, i) => { const sameBefore = data.slice(0, i).filter((u) => Math.abs(X(u) - X(v)) < 9).length; return <circle key={i} className="anim" cx={X(v)} cy={100 - sameBefore * 13} r={6} fill={cols[binOf(v)]} stroke={C.ink} strokeWidth={1.5} />; })}
        {edges.map((e, i) => <g key={i}><line className="anim" x1={X(e)} x2={X(e)} y1={14} y2={118} stroke={C.ink} strokeWidth={3} strokeDasharray={i === 0 || i === k ? undefined : "6 4"} /><text className="anim" x={X(e)} y={134} textAnchor="middle" fontSize={12} fontWeight={800}>{fmt(e, 1)}</text></g>)}
        {counts.map((c, b) => {
          const w = 520 / k, x = 60 + b * w;
          return <g key={b}><rect className="anim" x={x + 6} y={288 - c * 6.5} width={w - 12} height={c * 6.5} fill={cols[b]} stroke={C.ink} strokeWidth={2.5} /><text x={x + w / 2} y={282 - c * 6.5} textAnchor="middle" fontWeight={900}>{c}</text></g>;
        })}
        <line x1={50} x2={590} y1={288} y2={288} stroke={C.ink} strokeWidth={3} />
      </svg>
      <Slider label="number of bins" value={k} min={2} max={6} step={1} onChange={setK} color={C.yellow} format={(v) => String(v)} />
      <div className="row"><Stat label="counts per bin" value={counts.join(" · ")} tone={even ? "good" : undefined} /><Stat label="emptiest bin" value={Math.min(...counts)} tone={Math.min(...counts) < 4 ? "bad" : undefined} /></div>
      <Code>{`KBinsDiscretizer(n_bins=${k}, strategy="${mode}", encode="ordinal")\nedges = [${edges.map((e) => fmt(e, 1)).join(", ")}]`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- regression-trees ---------------- */
interface RNode { split?: number; left?: RNode; right?: RNode; value: number }
function growTree(xs: number[], ys: number[], depth: number): RNode {
  const mean = ys.reduce((s, y) => s + y, 0) / ys.length;
  if (depth === 0 || xs.length < 2) return { value: mean };
  const idx = xs.map((_, i) => i).sort((a, b) => xs[a] - xs[b]);
  let best = { sse: Infinity, t: 0 };
  for (let s = 1; s < idx.length; s++) {
    const L = idx.slice(0, s).map((i) => ys[i]), R = idx.slice(s).map((i) => ys[i]);
    const sse = (v: number[]) => { const m = v.reduce((a, b) => a + b, 0) / v.length; return v.reduce((a, b) => a + (b - m) ** 2, 0); };
    const total = sse(L) + sse(R);
    if (total < best.sse - 1e-9 && xs[idx[s]] !== xs[idx[s - 1]]) best = { sse: total, t: (xs[idx[s - 1]] + xs[idx[s]]) / 2 };
  }
  if (!isFinite(best.sse)) return { value: mean };
  const li = xs.map((x, i) => (x <= best.t ? i : -1)).filter((i) => i >= 0), ri = xs.map((x, i) => (x > best.t ? i : -1)).filter((i) => i >= 0);
  return { value: mean, split: best.t, left: growTree(li.map((i) => xs[i]), li.map((i) => ys[i]), depth - 1), right: growTree(ri.map((i) => xs[i]), ri.map((i) => ys[i]), depth - 1) };
}
const predictTree = (n: RNode, x: number): number => (n.split === undefined ? n.value : predictTree(x <= n.split ? n.left! : n.right!, x));
const splitsOf = (n: RNode): number[] => (n.split === undefined ? [] : [n.split, ...splitsOf(n.left!), ...splitsOf(n.right!)]);
export function RegTreeLab() {
  const { train, test } = useMemo(() => {
    const r = createRng(17);
    const f = (x: number) => 2 + 3 * Math.sin(x * 0.75) + x * 0.35;
    const pts = Array.from({ length: 36 }, (_, i) => { const x = 0.15 + i * 0.28; return { x, y: f(x) + gauss(r) * 0.75 }; });
    return { train: pts.filter((_, i) => i % 3 !== 1), test: pts.filter((_, i) => i % 3 === 1) };
  }, []);
  const [depth, setDepth] = useState(1);
  const trees = useMemo(() => Array.from({ length: 7 }, (_, d) => growTree(train.map((p) => p.x), train.map((p) => p.y), d)), [train]);
  const mse = (t: RNode, s: typeof train) => s.reduce((a, p) => a + (p.y - predictTree(t, p.x)) ** 2, 0) / s.length;
  const errs = trees.map((t) => ({ tr: mse(t, train), te: mse(t, test) }));
  const bestDepth = errs.reduce((b, e, i) => (e.te < errs[b].te ? i : b), 0);
  const tree = trees[depth];
  const X = (v: number) => 30 + v * 46, Y = (v: number) => 250 - v * 26;
  const steps: string[] = [];
  for (let x = 0; x <= 12; x += 0.02) steps.push(`${X(x).toFixed(1)},${Y(predictTree(tree, x)).toFixed(1)}`);
  return (
    <WidgetFrame
      title="Grow a regression tree"
      say="Each split picks the threshold that most reduces squared error, and each leaf predicts the average of its points. Deeper trees make finer steps. Hollow dots are test points the tree never saw."
      goal="Find the depth with the lowest test error."
      done={depth === bestDepth && depth > 0}
      onReset={() => setDepth(1)}
    >
      <svg className="wsvg" viewBox="0 0 620 270" role="img" aria-label={`Depth ${depth} tree, train error ${fmt(errs[depth].tr)}, test error ${fmt(errs[depth].te)}`}>
        <rect x={X(10.2)} y={10} width={X(12) - X(10.2)} height={245} fill={C.yellowSoft} />
        <text x={X(11.1)} y={28} textAnchor="middle" fontSize={11} fontWeight={800}>no data here:</text>
        <text x={X(11.1)} y={42} textAnchor="middle" fontSize={11} fontWeight={800}>flat forever</text>
        {splitsOf(tree).map((s, i) => <line key={i} className="anim" x1={X(s)} x2={X(s)} y1={10} y2={255} stroke={C.blue} strokeWidth={1.5} strokeDasharray="4 4" />)}
        <line x1={20} x2={X(12)} y1={255} y2={255} stroke={C.ink} strokeWidth={2} />
        {train.map((p, i) => <circle key={`t${i}`} cx={X(p.x)} cy={Y(p.y)} r={5.5} fill={C.blue} stroke={C.ink} strokeWidth={1.5} />)}
        {test.map((p, i) => <circle key={`s${i}`} cx={X(p.x)} cy={Y(p.y)} r={5.5} fill={C.paper} stroke={C.pink} strokeWidth={2.5} />)}
        <polyline points={steps.join(" ")} fill="none" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      </svg>
      <Slider label="max_depth" value={depth} min={0} max={6} step={1} onChange={(v) => { setDepth(v); sound.note(0.3 + v * 0.1, 0.2); }} color={C.yellow} format={(v) => String(v)} />
      <div className="row">
        <Stat label="leaves" value={splitsOf(tree).length + 1} />
        <Stat label="train MSE" value={fmt(errs[depth].tr)} />
        <Stat label="test MSE" value={fmt(errs[depth].te)} tone={depth === bestDepth ? "good" : undefined} />
      </div>
      <div className="mini-bars" aria-hidden>
        {errs.map((e, d) => <span key={d} className={d === depth ? "on" : ""} title={`depth ${d}`}><i style={{ height: `${Math.min(100, e.te * 28)}%`, background: C.pink }} /><i style={{ height: `${Math.min(100, e.tr * 28)}%`, background: C.blue }} /><b>{d}</b></span>)}
      </div>
      <p className="muted" style={{ margin: "4px 0 0", fontSize: "0.88rem" }}>Bars per depth: blue = training error, pink = test error.</p>
      <Code>{`DecisionTreeRegressor(max_depth=${depth}).fit(X, y)\npredict at x = 12  →  ${fmt(predictTree(tree, 12))}  (same as the last leaf)`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- support-vector-machines ---------------- */
export function SvmLab() {
  const pts = useMemo(() => {
    const r = createRng(44);
    return Array.from({ length: 24 }, (_, i) => { const c = i % 2 ? 1 : -1; return { x: (c > 0 ? 6.4 : 3.2) + gauss(r) * 0.75, y: (c > 0 ? 6.2 : 3.6) + gauss(r) * 0.75, c }; });
  }, []);
  const [mode, setMode] = useState<"line" | "rings">("line");
  const [angle, setAngle] = useState(10);
  const [off, setOff] = useState(4.2);
  const margin = (ang: number, o: number) => {
    const a = (ang * Math.PI) / 180, nx = Math.cos(a), ny = Math.sin(a);
    let m = Infinity;
    for (const p of pts) { const d = (nx * (p.x - 5) + ny * (p.y - 5) - (o - 5)) * p.c; m = Math.min(m, d); }
    return m;
  };
  const best = useMemo(() => { let b = -Infinity; for (let ang = 0; ang < 360; ang += 1) for (let o = 1; o <= 9; o += 0.05) b = Math.max(b, margin(ang, o)); return b; }, [pts]); // eslint-disable-line react-hooks/exhaustive-deps
  const m = margin(angle, off);
  const a = (angle * Math.PI) / 180, nx = Math.cos(a), ny = Math.sin(a);
  const S = 31, X = (v: number) => 165 + v * S, Y = (v: number) => 295 - v * S; // same scale on both axes so distances look true
  const linePts = (shift: number) => { const cx = 5 + nx * (off - 5 + shift), cy = 5 + ny * (off - 5 + shift); return { x1: X(cx - ny * 20), y1: Y(cy + nx * 20), x2: X(cx + ny * 20), y2: Y(cy - nx * 20) }; };
  const sv = pts.filter((p) => m > 0 && Math.abs((nx * (p.x - 5) + ny * (p.y - 5) - (off - 5)) * p.c - m) < 0.05);
  const goal = m >= best * 0.9;
  const rings = useMemo(() => { const r = createRng(9); return Array.from({ length: 40 }, (_, i) => { const c = i % 2; const rad = c ? 3.2 + gauss(r) * 0.3 : 1.1 + gauss(r) * 0.35; const t = r.next() * Math.PI * 2; return { x: 5 + rad * Math.cos(t), y: 5 + rad * Math.sin(t), c, rad }; }); }, []);
  const [R, setR] = useState(1.2);
  const ringAcc = rings.filter((p) => (p.rad > R ? 1 : 0) === p.c).length / rings.length;
  return (
    <WidgetFrame
      title="Widen the margin"
      say={mode === "line" ? "Many lines separate these two groups. An SVM picks the one with the widest empty street around it. The points touching the street edges are the support vectors." : "No straight line splits a ring from its centre. An RBF kernel compares distances, which is like looking at each point's distance from the middle: then one cut does it."}
      goal="Separate the classes with a margin at least 90% as wide as the best possible."
      done={goal}
      onReset={() => { setAngle(10); setOff(4.2); setMode("line"); }}
    >
      <Seg value={mode} onChange={setMode} options={[{ v: "line", label: "straight line" }, { v: "rings", label: "rings: kernel trick" }]} />
      {mode === "line" ? (
        <>
          <svg className="wsvg" viewBox="0 0 640 300" role="img" aria-label={`Margin ${fmt(m)}; best ${fmt(best)}`}>
            <defs><clipPath id="svmclip"><rect x={0} y={0} width={640} height={300} /></clipPath></defs>
            <g clipPath="url(#svmclip)">
              {m > 0 && (() => { const p1 = linePts(-m), p2 = linePts(m); return <polygon className="anim" points={`${p1.x1},${p1.y1} ${p1.x2},${p1.y2} ${p2.x2},${p2.y2} ${p2.x1},${p2.y1}`} fill={C.yellow} opacity={0.35} />; })()}
              {m > 0 && [-m, m].map((s, i) => <line key={i} className="anim" {...linePts(s)} stroke={C.ink} strokeWidth={1.5} strokeDasharray="6 5" />)}
              <line className="anim" {...linePts(0)} stroke={m > 0 ? C.ink : C.pink} strokeWidth={4} />
            </g>
            {pts.map((p, i) => {
              const isSv = sv.includes(p);
              return p.c > 0
                ? <rect key={i} x={X(p.x) - 7} y={Y(p.y) - 7} width={14} height={14} fill={C.pink} stroke={C.ink} strokeWidth={isSv ? 4 : 2} />
                : <circle key={i} cx={X(p.x)} cy={Y(p.y)} r={isSv ? 9 : 7} fill={C.blue} stroke={C.ink} strokeWidth={isSv ? 4 : 2} />;
            })}
          </svg>
          <div className="controls">
            <Slider label="line angle" value={angle} min={0} max={180} step={1} onChange={setAngle} color={C.yellow} format={(v) => `${v}°`} />
            <Slider label="line position" value={off} min={1} max={9} step={0.05} onChange={setOff} color={C.yellow} format={(v) => v.toFixed(2)} />
          </div>
          <div className="row">
            <Stat label="margin" value={m > 0 ? fmt(m) : "misclassified!"} tone={goal ? "good" : m > 0 ? undefined : "bad"} />
            <Stat label="best possible" value={fmt(best)} />
            <Stat label="support vectors" value={m > 0 ? sv.length : "–"} />
          </div>
        </>
      ) : (
        <>
          <div className="pair-plots">
            <svg className="wsvg" viewBox="0 0 300 300" role="img" aria-label="Ring data with a circular boundary">
              <circle cx={150} cy={150} r={R * 28} fill={C.blueSoft} stroke={C.ink} strokeWidth={3} strokeDasharray="6 4" />
              {rings.map((p, i) => (p.c ? <rect key={i} x={150 + (p.x - 5) * 28 - 6} y={150 - (p.y - 5) * 28 - 6} width={12} height={12} fill={C.pink} stroke={C.ink} strokeWidth={1.5} /> : <circle key={i} cx={150 + (p.x - 5) * 28} cy={150 - (p.y - 5) * 28} r={6} fill={C.blue} stroke={C.ink} strokeWidth={1.5} />))}
            </svg>
            <svg className="wsvg" viewBox="0 0 300 300" role="img" aria-label="Same points by distance from the centre: one threshold separates them">
              <text x={150} y={22} textAnchor="middle" fontWeight={800} fontSize={13}>kernel view: distance from centre</text>
              <line x1={20} x2={280} y1={150} y2={150} stroke={C.ink} strokeWidth={2} />
              <line x1={20 + R * 60} x2={20 + R * 60} y1={40} y2={260} stroke={C.ink} strokeWidth={4} />
              {rings.map((p, i) => (p.c ? <rect key={i} x={20 + p.rad * 60 - 6} y={110 + (i % 5) * 18 - 6} width={12} height={12} fill={C.pink} stroke={C.ink} strokeWidth={1.5} /> : <circle key={i} cx={20 + p.rad * 60} cy={110 + (i % 5) * 18} r={6} fill={C.blue} stroke={C.ink} strokeWidth={1.5} />))}
            </svg>
          </div>
          <Slider label="boundary radius" value={R} min={0.5} max={4} step={0.05} onChange={setR} color={C.yellow} format={(v) => v.toFixed(2)} />
          <div className="row"><Stat label="accuracy with the circle" value={`${Math.round(ringAcc * 100)}%`} tone={ringAcc === 1 ? "good" : undefined} /><Stat label="best straight line" value="about 56%" tone="bad" /></div>
        </>
      )}
      <Code>{mode === "line" ? `SVC(kernel="linear", C=1.0)   # margin = ${m > 0 ? fmt(m) : "–"}` : `SVC(kernel="rbf")   # curved boundary, ${Math.round(ringAcc * 100)}% here`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- training-neural-networks: live XOR ---------------- */
const XOR_X = [[0, 0], [0, 1], [1, 0], [1, 1]];
const XOR_Y = [0, 1, 1, 0];
const sig = (z: number) => 1 / (1 + Math.exp(-z));
type Net = { W1: number[][]; b1: number[]; W2: number[]; b2: number };
function initNet(hidden: number, seed: number): Net {
  const r = createRng(seed);
  return { W1: Array.from({ length: 2 }, () => Array.from({ length: hidden }, () => gauss(r))), b1: Array(hidden).fill(0), W2: Array.from({ length: hidden }, () => gauss(r)), b2: 0 };
}
function forward(n: Net, x: number[]) {
  const H = n.b1.length;
  if (H === 0) return { h: [] as number[], out: sig(x[0] * (n.W1[0][0] ?? 0) + x[1] * (n.W1[1][0] ?? 0) + n.b2) };
  const h = n.b1.map((b, j) => Math.tanh(x[0] * n.W1[0][j] + x[1] * n.W1[1][j] + b));
  return { h, out: sig(h.reduce((s, v, j) => s + v * n.W2[j], n.b2)) };
}
function trainStep(n: Net, lr: number): { net: Net; loss: number } {
  const H = n.b1.length;
  const W1 = n.W1.map((r) => [...r]), b1 = [...n.b1], W2 = [...n.W2];
  let b2 = n.b2, loss = 0;
  const gW1 = W1.map((r) => r.map(() => 0)), gb1 = b1.map(() => 0), gW2 = W2.map(() => 0);
  let gb2 = 0;
  const lin = H === 0 ? [n.W1[0][0] ?? 0, n.W1[1][0] ?? 0] : [];
  const gLin = [0, 0];
  XOR_X.forEach((x, k) => {
    const { h, out } = forward(n, x);
    const y = XOR_Y[k];
    loss += -(y * Math.log(out + 1e-9) + (1 - y) * Math.log(1 - out + 1e-9)) / 4;
    const d = out - y;
    gb2 += d;
    if (H === 0) { gLin[0] += d * x[0]; gLin[1] += d * x[1]; return; }
    for (let j = 0; j < H; j++) {
      gW2[j] += d * h[j];
      const dh = d * n.W2[j] * (1 - h[j] ** 2);
      gb1[j] += dh;
      gW1[0][j] += dh * x[0];
      gW1[1][j] += dh * x[1];
    }
  });
  b2 -= lr * gb2;
  if (H === 0) return { net: { W1: [[lin[0] - lr * gLin[0]], [lin[1] - lr * gLin[1]]], b1: [], W2: [], b2 }, loss };
  for (let j = 0; j < H; j++) { W2[j] -= lr * gW2[j]; b1[j] -= lr * gb1[j]; W1[0][j] -= lr * gW1[0][j]; W1[1][j] -= lr * gW1[1][j]; }
  return { net: { W1, b1, W2, b2 }, loss };
}
export function XorTrainer() {
  const [hidden, setHidden] = useState(4);
  const [lr, setLr] = useState(0.005);
  const [seed, setSeed] = useState(1);
  const net = useRef<Net>(initNet(4, 1));
  const [, force] = useState(0);
  const [epoch, setEpoch] = useState(0);
  const [losses, setLosses] = useState<number[]>([]);
  const { run, stop, running } = useRunner();
  const reset = (h = hidden, s = seed) => { stop(); net.current = initNet(h, s); setEpoch(0); setLosses([]); force((x) => x + 1); };
  const train = () => run(async (pause) => {
    let e = epoch;
    const ls = [...losses];
    for (let frame = 0; frame < 150; frame++) {
      let loss = 0;
      for (let k = 0; k < 20; k++) { const r = trainStep(net.current, lr); net.current = r.net; loss = r.loss; }
      e += 20;
      ls.push(loss);
      setEpoch(e); setLosses([...ls]);
      if (frame % 10 === 0) sound.note(Math.max(0.1, 1 - loss), 0.12);
      if (!isFinite(loss)) break;
      await pause(30);
    }
  });
  const outs = XOR_X.map((x) => forward(net.current, x).out);
  const loss = losses.length ? losses[losses.length - 1] : XOR_X.reduce((s, x, k) => s - (XOR_Y[k] * Math.log(outs[k] + 1e-9) + (1 - XOR_Y[k]) * Math.log(1 - outs[k] + 1e-9)) / 4, 0);
  const allRight = outs.every((o, k) => (o > 0.5 ? 1 : 0) === XOR_Y[k]);
  const G = 14;
  const maxL = Math.max(0.8, ...losses.slice(0, 5));
  return (
    <WidgetFrame
      title="Train a network on XOR"
      say="XOR is 1 when exactly one input is on. Press Train and watch backpropagation reshape the decision map (pink = predicts 1, blue = predicts 0). If it crawls, try a bigger learning rate; if it goes wild, a smaller one. With no hidden layer it can never get all four right."
      goal="Train until all four XOR cases are correct and the loss is below 0.05."
      done={allRight && loss < 0.05 && hidden > 0}
      onReset={() => { setHidden(4); setLr(0.005); setSeed(1); reset(4, 1); }}
    >
      <div className="row" style={{ gap: 14 }}>
        <Seg label="hidden neurons" value={hidden} onChange={(v) => { setHidden(v); reset(v); }} options={[{ v: 0, label: "none" }, { v: 2, label: "2" }, { v: 4, label: "4" }, { v: 8, label: "8" }]} />
        <Seg label="learning rate" value={lr} onChange={setLr} options={[{ v: 0.005, label: "0.005" }, { v: 0.5, label: "0.5" }, { v: 3, label: "3" }]} />
      </div>
      <div className="pair-plots" style={{ marginTop: 10 }}>
        <svg className="wsvg" viewBox="0 0 300 300" role="img" aria-label={`Decision map after ${epoch} epochs. Outputs ${outs.map((o) => fmt(o)).join(", ")}`}>
          {Array.from({ length: G * G }, (_, k) => {
            const i = k % G, j = Math.floor(k / G);
            const p = forward(net.current, [i / (G - 1), 1 - j / (G - 1)]).out;
            return <rect key={k} x={20 + i * (260 / G)} y={20 + j * (260 / G)} width={260 / G + 0.5} height={260 / G + 0.5} fill={p > 0.5 ? C.pink : C.blue} opacity={0.15 + Math.abs(p - 0.5) * 1.1} />;
          })}
          {XOR_X.map((x, k) => (
            <g key={k}>
              <circle cx={20 + x[0] * 260} cy={280 - x[1] * 260} r={18} fill={XOR_Y[k] ? C.pink : C.blue} stroke={(outs[k] > 0.5 ? 1 : 0) === XOR_Y[k] ? C.ink : "#fff"} strokeWidth={4} />
              <text x={20 + x[0] * 260} y={286 - x[1] * 260} textAnchor="middle" fill="#fff" fontWeight={900}>{XOR_Y[k]}</text>
            </g>
          ))}
        </svg>
        <svg className="wsvg" viewBox="0 0 300 300" role="img" aria-label={`Loss curve, latest loss ${fmt(loss, 3)}`}>
          <text x={150} y={22} textAnchor="middle" fontWeight={800} fontSize={13}>loss over epochs</text>
          <line x1={30} x2={290} y1={270} y2={270} stroke={C.ink} strokeWidth={2} />
          <line x1={30} x2={30} y1={30} y2={270} stroke={C.ink} strokeWidth={2} />
          <line x1={30} x2={290} y1={270 - (0.05 / maxL) * 240} y2={270 - (0.05 / maxL) * 240} stroke={C.mint} strokeWidth={2} strokeDasharray="5 4" />
          <polyline fill="none" stroke={C.pink} strokeWidth={3} points={losses.map((l, i) => `${30 + (i / Math.max(150, losses.length - 1)) * 260},${270 - Math.min(1, (isFinite(l) ? l : maxL) / maxL) * 240}`).join(" ")} />
          <text x={286} y={262 - (0.05 / maxL) * 240} textAnchor="end" fontSize={11} fontWeight={800} fill={C.mint}>goal 0.05</text>
        </svg>
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <button type="button" className="btn btn-pink" onClick={train} disabled={running}>▶ Train 3,000 epochs</button>
        <button type="button" className="btn btn-sm" onClick={() => { const s = seed + 1; setSeed(s); reset(hidden, s); }} disabled={running}>🎲 New random start</button>
        <Stat label="epoch" value={epoch} />
        <Stat label="loss" value={loss < 0.001 ? "< 0.001" : fmt(loss, 3)} tone={loss < 0.05 ? "good" : undefined} />
        <Stat label="correct" value={`${outs.filter((o, k) => (o > 0.5 ? 1 : 0) === XOR_Y[k]).length}/4`} tone={allRight ? "good" : undefined} />
      </div>
      <Code>{`outputs = [${outs.map((o) => fmt(o, 2)).join(", ")}]\nround   = [${outs.map((o) => (o > 0.5 ? 1 : 0)).join(", ")}]   # target [0, 1, 1, 0]`}</Code>
    </WidgetFrame>
  );
}
