"use client";

import { useMemo, useState } from "react";
import { Slider } from "@/learn/LabFrame";
import { sound } from "@/lib/audio";
import { createRng } from "@/lib/rng";
import { C, Code, Seg, Stat, WidgetFrame, fmt, useRunner } from "./kit";

/* ---------------- big-o: growth race ---------------- */
const GROWTH = [
  { k: "O(1)", f: () => 1, c: C.mint },
  { k: "O(log n)", f: (n: number) => Math.max(1, Math.log2(n)), c: C.blue },
  { k: "O(n)", f: (n: number) => n, c: C.yellow },
  { k: "O(n log n)", f: (n: number) => n * Math.max(1, Math.log2(n)), c: "#ff9a3c" },
  { k: "O(n²)", f: (n: number) => n * n, c: C.pink },
];
export function GrowthChart() {
  const [n, setN] = useState(8);
  const [doubles, setDoubles] = useState(0);
  const max = 1024 * 1024;
  const H = (v: number) => (Math.log10(v + 1) / Math.log10(max + 1)) * 230;
  return (
    <WidgetFrame
      title="The growth race"
      say="Each bar is how many steps an algorithm needs for n items (log scale). Double n and see who explodes."
      goal="Press Double n three times in a row and see O(n²) grow 64 times."
      done={doubles >= 3}
      onReset={() => { setN(8); setDoubles(0); }}
    >
      <svg className="wsvg" viewBox="0 0 640 290" role="img" aria-label={`Steps for n = ${n}`}>
        {GROWTH.map((g, i) => {
          const v = g.f(n);
          const h = H(v);
          return (
            <g key={g.k}>
              <rect className="anim" x={40 + i * 120} y={250 - h} width={80} height={h} rx={8} fill={g.c} stroke={C.ink} strokeWidth={3} />
              <text x={80 + i * 120} y={240 - h} textAnchor="middle" fontSize={15} fontWeight={800}>{v >= 1000 ? Math.round(v).toLocaleString() : fmt(v, 1)}</text>
              <text x={80 + i * 120} y={276} textAnchor="middle" fontSize={16} fontWeight={800}>{g.k}</text>
            </g>
          );
        })}
        <line x1={20} y1={250} x2={630} y2={250} stroke={C.ink} strokeWidth={3} />
      </svg>
      <Slider label="n (items)" value={n} min={1} max={1024} step={1} onChange={(v) => { setN(v); setDoubles(0); }} color={C.blue} />
      <div className="row">
        <button type="button" className="btn btn-pink" disabled={n > 512} onClick={() => { setN(n * 2); setDoubles((d) => d + 1); sound.kalimba(4 + doubles); }}>× Double n</button>
        <Stat label="doublings in a row" value={doubles} />
        <Stat label="O(n²) grew" value={`${4 ** doubles}×`} tone={doubles >= 3 ? "bad" : undefined} />
      </div>
      <Code>{`n = ${n}\nO(n)  → ${n} steps\nO(n²) → ${(n * n).toLocaleString()} steps   (doubling n multiplies this by 4)`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- stacks-queues-deques ---------------- */
export function StackQueue() {
  const [stack, setStack] = useState<string[]>([]);
  const [queue, setQueue] = useState<string[]>([]);
  const [next, setNext] = useState(0);
  const [text, setText] = useState("{[()()]}");
  const [check, setCheck] = useState<{ i: number; st: string[]; ok: boolean | null }>({ i: -1, st: [], ok: null });
  const [solved, setSolved] = useState(false);
  const { run, running } = useRunner();
  const letter = () => {
    const l = String.fromCharCode(65 + (next % 26));
    setNext(next + 1);
    return l;
  };
  const runCheck = () =>
    run(async (pause) => {
      const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
      const st: string[] = [];
      let ok = true;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if ("([{".includes(ch)) {
          st.push(ch);
          sound.kalimba(st.length + 2);
        } else if (ch in pairs) {
          if (!st.length || st.pop() !== pairs[ch]) ok = false;
          else sound.kalimba(st.length + 3, 0.4);
        }
        setCheck({ i, st: [...st], ok: null });
        await pause(380);
        if (!ok) break;
      }
      ok = ok && st.length === 0;
      setCheck({ i: text.length, st, ok });
      if (ok) {
        sound.correct(4);
        if (text.replace(/[^()[\]{}]/g, "").length >= 6) setSolved(true);
      } else sound.oops();
    });
  return (
    <WidgetFrame
      title="Stack and queue playground"
      say="A stack gives back the LAST thing you put in. A queue gives back the FIRST. Then watch a stack check brackets."
      goal="Write a balanced string of at least 6 brackets and check it."
      done={solved}
      onReset={() => { setStack([]); setQueue([]); setNext(0); setCheck({ i: -1, st: [], ok: null }); setSolved(false); }}
    >
      <div className="grid grid-2" style={{ gap: 16, alignItems: "end" }}>
        <div>
          <strong>Stack (LIFO)</strong>
          <div style={{ display: "flex", flexDirection: "column-reverse", gap: 4, minHeight: 200, justifyContent: "flex-start", border: "3px dashed #16131a55", borderTop: 0, borderRadius: "0 0 14px 14px", padding: 6, margin: "6px 0" }}>
            {stack.map((s, i) => <span key={`${s}${i}`} className="cell hot" style={{ animation: "rise .3s ease both" }}>{s}</span>)}
          </div>
          <div className="row">
            <button type="button" className="btn btn-sm btn-blue" disabled={stack.length >= 6} onClick={() => { setStack([...stack, letter()]); sound.snap(); }}>push</button>
            <button type="button" className="btn btn-sm" disabled={!stack.length} onClick={() => { setStack(stack.slice(0, -1)); sound.pop(); }}>pop → {stack[stack.length - 1] ?? "—"}</button>
          </div>
        </div>
        <div>
          <strong>Queue (FIFO)</strong>
          <div className="row" style={{ minHeight: 60, gap: 4, border: "3px dashed #16131a55", borderRadius: 14, padding: 6, margin: "6px 0", flexWrap: "nowrap", overflowX: "auto" }}>
            <span className="muted">front →</span>
            {queue.map((s, i) => <span key={`${s}${i}`} className="cell good" style={{ animation: "rise .3s ease both" }}>{s}</span>)}
          </div>
          <div className="row">
            <button type="button" className="btn btn-sm btn-blue" disabled={queue.length >= 6} onClick={() => { setQueue([...queue, letter()]); sound.snap(); }}>enqueue</button>
            <button type="button" className="btn btn-sm" disabled={!queue.length} onClick={() => { setQueue(queue.slice(1)); sound.pop(); }}>dequeue → {queue[0] ?? "—"}</button>
          </div>
        </div>
      </div>
      <h4 style={{ margin: "18px 0 6px" }}>Bracket checker</h4>
      <div className="row">
        <input value={text} onChange={(e) => { setText(e.target.value.slice(0, 24)); setCheck({ i: -1, st: [], ok: null }); }} aria-label="Brackets to check" style={{ fontFamily: "var(--font-mono)", fontSize: "1.3rem", minHeight: 48, border: "var(--border)", borderRadius: 12, padding: "0 12px", flex: "1 1 200px" }} />
        <button type="button" className="btn btn-pink" onClick={runCheck} disabled={running}>▶ Check</button>
      </div>
      <div className="row" style={{ gap: 3, marginTop: 8 }}>
        {text.split("").map((ch, i) => <span key={i} className={`cell${i === check.i ? " hot" : i < check.i ? " dim" : ""}`} style={{ minWidth: 34, minHeight: 38 }}>{ch}</span>)}
      </div>
      <div className="row" style={{ marginTop: 8 }}>
        <span>stack:</span>
        {check.st.map((s, i) => <span key={i} className="cell hot" style={{ minWidth: 34, minHeight: 34 }}>{s}</span>)}
        {check.ok !== null && <span className={`chip ${check.ok ? "chip-mint" : "chip-pink"}`}>{check.ok ? "balanced ✓" : "not balanced"}</span>}
      </div>
    </WidgetFrame>
  );
}

/* ---------------- linked-lists ---------------- */
export function LinkedListViz() {
  const [nodes, setNodes] = useState<number[]>([7, 3, 9]);
  const [walk, setWalk] = useState(-1);
  const [steps, setSteps] = useState(0);
  const [appendedBig, setAppendedBig] = useState(false);
  const { run, running } = useRunner();
  const val = () => Math.floor(Math.random() * 90) + 10;
  const append = () =>
    run(async (pause) => {
      let s = 0;
      for (let i = 0; i < nodes.length; i++) {
        setWalk(i);
        s++;
        setSteps(s);
        sound.kalimba(i + 2, 0.35);
        await pause(330);
      }
      if (nodes.length >= 6) setAppendedBig(true);
      setNodes((n) => [...n, val()]);
      setWalk(-1);
      sound.snap();
    });
  const W = 92;
  return (
    <WidgetFrame
      title="Linked list builder"
      say="Each node points to the next. Adding at the front just re-points the head: 1 step. Appending means walking to the end first."
      goal="Grow the list to 6+ nodes, then append and count the walking steps."
      done={appendedBig}
      onReset={() => { setNodes([7, 3, 9]); setSteps(0); setAppendedBig(false); }}
    >
      <svg className="wsvg" viewBox={`0 0 ${Math.max(640, nodes.length * W + 120)} 120`} role="img" aria-label={`Linked list with ${nodes.length} nodes`}>
        <defs>
          <marker id="ll" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10z" fill={C.ink} /></marker>
        </defs>
        <text x={10} y={30} fontSize={14} fontWeight={800}>head</text>
        <path d="M30 38 V55 H38" stroke={C.ink} strokeWidth={3} fill="none" markerEnd="url(#ll)" />
        {nodes.map((v, i) => (
          <g key={i} className="anim" style={{ transform: `translate(${40 + i * W}px, 40px)` }}>
            <rect width={60} height={46} rx={10} fill={i === walk ? C.yellow : C.blueSoft} stroke={C.ink} strokeWidth={3} />
            <text x={30} y={30} textAnchor="middle" fontSize={20} fontWeight={800}>{v}</text>
            {i < nodes.length - 1 ? (
              <path d={`M60 23 H${W - 4}`} stroke={C.ink} strokeWidth={3} markerEnd="url(#ll)" />
            ) : (
              <text x={78} y={30} fontSize={14} fontWeight={700} fill="#4a4453">None</text>
            )}
          </g>
        ))}
      </svg>
      <div className="row">
        <button type="button" className="btn btn-blue" disabled={running || nodes.length >= 9} onClick={() => { setNodes([val(), ...nodes]); setSteps(1); sound.snap(); }}>push_front (1 step)</button>
        <button type="button" className="btn btn-pink" disabled={running || nodes.length >= 9} onClick={append}>append (walk to the end)</button>
        <button type="button" className="btn" disabled={running || !nodes.length} onClick={() => { setNodes(nodes.slice(1)); setSteps(1); sound.pop(); }}>pop_front</button>
        <Stat label="steps for last action" value={steps} tone={steps > 4 ? "bad" : "good"} />
      </div>
      <Code>{`# ${nodes.length} nodes\npush_front: O(1)   append (no tail pointer): O(n)   get(k): O(k)`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- recursion: call-stack tower ---------------- */
export function RecursionTower() {
  const [fn, setFn] = useState<"fact" | "fib">("fib");
  const [n, setN] = useState(5);
  const [memo, setMemo] = useState(false);
  const [frames, setFrames] = useState<string[]>([]);
  const [calls, setCalls] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const [runsDone, setRunsDone] = useState<Record<string, number>>({});
  const { run, running } = useRunner();
  const go = () =>
    run(async (pause) => {
      setResult(null);
      setCalls(0);
      let count = 0;
      const stack: string[] = [];
      const cache = new Map<number, number>();
      const speed = fn === "fib" && !memo && n > 5 ? 90 : 220;
      const push = async (label: string) => {
        stack.push(label);
        count++;
        setCalls(count);
        setFrames([...stack]);
        sound.note(Math.min(1, stack.length / 9), 0.3);
        await pause(speed);
      };
      const popf = async () => {
        stack.pop();
        setFrames([...stack]);
        await pause(speed * 0.6);
      };
      const fact = async (k: number): Promise<number> => {
        await push(`fact(${k})`);
        const r = k <= 1 ? 1 : k * (await fact(k - 1));
        await popf();
        return r;
      };
      const fib = async (k: number): Promise<number> => {
        if (memo && cache.has(k)) return cache.get(k)!;
        await push(`fib(${k})`);
        const r = k < 2 ? k : (await fib(k - 1)) + (await fib(k - 2));
        if (memo) cache.set(k, r);
        await popf();
        return r;
      };
      const r = fn === "fact" ? await fact(n) : await fib(n);
      setResult(r);
      sound.correct(3);
      if (fn === "fib") setRunsDone((d) => ({ ...d, [`${n}-${memo}`]: count }));
    });
  const compared = Object.keys(runsDone).some((k) => k.endsWith("-true") && runsDone[k.replace("-true", "-false")] !== undefined && Number(k.split("-")[0]) >= 5);
  return (
    <WidgetFrame
      title="The call-stack tower"
      say="Every call waits on the stack until the smaller call returns. Plain fib() asks the same questions again and again; memo remembers the answers."
      goal="Run fib(5) or bigger with memo OFF and then ON, and compare the number of calls."
      done={compared}
      onReset={() => { setFrames([]); setCalls(0); setResult(null); setRunsDone({}); }}
    >
      <div className="row">
        <Seg value={fn} onChange={(v) => setFn(v)} options={[{ v: "fact", label: "factorial(n)" }, { v: "fib", label: "fib(n)" }]} />
        {fn === "fib" && <label className="toggle-row" style={{ gap: 8 }}><input type="checkbox" className="switch" checked={memo} onChange={(e) => setMemo(e.target.checked)} /> memo (lru_cache)</label>}
      </div>
      <Slider label="n" value={n} min={1} max={fn === "fib" ? 7 : 6} step={1} onChange={setN} color={C.blue} />
      <div style={{ display: "flex", flexDirection: "column-reverse", gap: 4, minHeight: 230, border: "3px dashed #16131a55", borderTop: 0, borderRadius: "0 0 16px 16px", padding: 8, margin: "8px 0" }}>
        {frames.map((f, i) => (
          <span key={i} className="cell" style={{ background: i === frames.length - 1 ? C.yellow : C.blueSoft, width: `${100 - i * 6}%`, alignSelf: "center", animation: "rise .25s ease both" }}>{f}</span>
        ))}
      </div>
      <div className="row">
        <button type="button" className="btn btn-pink" onClick={go} disabled={running}>▶ Call {fn === "fact" ? "factorial" : "fib"}({n})</button>
        <Stat label="calls" value={calls} />
        <Stat label="result" value={result ?? "…"} />
        {Object.entries(runsDone).map(([k, v]) => <span key={k} className="chip">fib({k.split("-")[0]}) memo {k.endsWith("true") ? "on" : "off"}: {v} calls</span>)}
      </div>
    </WidgetFrame>
  );
}

/* ---------------- searching: binary search game ---------------- */
export function BinarySearchViz() {
  const [seed, setSeed] = useState(1);
  const cards = useMemo(() => {
    const rng = createRng(seed * 977);
    const set = new Set<number>();
    while (set.size < 16) set.add(rng.int(1, 99));
    return [...set].sort((a, b) => a - b);
  }, [seed]);
  const target = useMemo(() => cards[createRng(seed * 31).int(0, 15)], [cards, seed]);
  const [lo, setLo] = useState(0);
  const [hi, setHi] = useState(15);
  const [guesses, setGuesses] = useState(0);
  const [found, setFound] = useState(false);
  const [msg, setMsg] = useState("");
  const [best, setBest] = useState(99);
  const reset = (s = seed + 1) => { setSeed(s); setLo(0); setHi(15); setGuesses(0); setFound(false); setMsg(""); };
  const guess = (i: number) => {
    if (found || i < lo || i > hi) return;
    const g = guesses + 1;
    setGuesses(g);
    if (cards[i] === target) {
      setFound(true);
      setMsg(`Found ${target} in ${g} guess${g === 1 ? "" : "es"}!`);
      setBest((b) => Math.min(b, g));
      sound.correct(4);
    } else if (cards[i] < target) {
      setLo(i + 1);
      setMsg(`${cards[i]} is too small: everything to its left is gone.`);
      sound.kalimba(3);
    } else {
      setHi(i - 1);
      setMsg(`${cards[i]} is too big: everything to its right is gone.`);
      sound.kalimba(6);
    }
  };
  const mid = Math.floor((lo + hi) / 2);
  return (
    <WidgetFrame
      title="Guess the card"
      say={`The cards are sorted. Find ${target}. Each wrong guess throws away part of the row. Tip: always pick the middle.`}
      goal="Find the target in 4 guesses or fewer (log₂ 16 = 4)."
      done={best <= 4}
      onReset={() => { reset(1); setBest(99); }}
    >
      <div className="cell-grid" style={{ gridTemplateColumns: "repeat(8, 1fr)" }}>
        {cards.map((c, i) => (
          <button
            key={i}
            type="button"
            className={`cell${found && cards[i] === target ? " good" : i < lo || i > hi ? " dim" : i === mid && !found ? " hot" : ""}`}
            style={{ cursor: "pointer", fontSize: "1.15rem", minHeight: 52 }}
            onClick={() => guess(i)}
            data-sfx="none"
            aria-label={`Card ${c}`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <Stat label="target" value={target} />
        <Stat label="guesses" value={guesses} tone={found ? (guesses <= 4 ? "good" : "bad") : undefined} />
        <Stat label="cards left" value={found ? 0 : hi - lo + 1} />
        <button type="button" className="btn btn-sm" onClick={() => reset()}>New cards</button>
      </div>
      {msg && <p className="feedback try" style={{ marginBottom: 0 }}>{msg}</p>}
      <Code>{`lo, hi = ${lo}, ${hi}\nmid = (lo + hi) // 2   # = ${mid}, the highlighted card`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- sorting visualizer ---------------- */
type Op = { t: "cmp" | "swap" | "set"; i: number; j?: number; v?: number };
function opsFor(algo: string, input: number[]): Op[] {
  const a = [...input];
  const ops: Op[] = [];
  const swap = (i: number, j: number) => { [a[i], a[j]] = [a[j], a[i]]; ops.push({ t: "swap", i, j }); };
  if (algo === "bubble") {
    for (let end = a.length - 1; end > 0; end--) for (let i = 0; i < end; i++) { ops.push({ t: "cmp", i, j: i + 1 }); if (a[i] > a[i + 1]) swap(i, i + 1); }
  } else if (algo === "insertion") {
    for (let i = 1; i < a.length; i++) for (let j = i; j > 0; j--) { ops.push({ t: "cmp", i: j - 1, j }); if (a[j - 1] > a[j]) swap(j - 1, j); else break; }
  } else if (algo === "selection") {
    for (let i = 0; i < a.length - 1; i++) { let m = i; for (let j = i + 1; j < a.length; j++) { ops.push({ t: "cmp", i: m, j }); if (a[j] < a[m]) m = j; } if (m !== i) swap(i, m); }
  } else {
    const ms = (lo: number, hi: number) => {
      if (hi - lo < 1) return;
      const mid = (lo + hi) >> 1;
      ms(lo, mid); ms(mid + 1, hi);
      const merged: number[] = [];
      let i = lo, j = mid + 1;
      while (i <= mid && j <= hi) { ops.push({ t: "cmp", i, j }); merged.push(a[i] <= a[j] ? a[i++] : a[j++]); }
      while (i <= mid) merged.push(a[i++]);
      while (j <= hi) merged.push(a[j++]);
      merged.forEach((v, k) => { a[lo + k] = v; ops.push({ t: "set", i: lo + k, v }); });
    };
    ms(0, a.length - 1);
  }
  return ops;
}
export function SortViz() {
  const [seed, setSeed] = useState(7);
  const base = useMemo(() => createRng(seed).shuffle(Array.from({ length: 12 }, (_, i) => i + 1)), [seed]);
  const [arr, setArr] = useState<number[]>(base);
  const [algo, setAlgo] = useState("bubble");
  const [hl, setHl] = useState<number[]>([]);
  const [counts, setCounts] = useState({ cmp: 0, swap: 0 });
  const [results, setResults] = useState<Record<string, number>>({});
  const [speed, setSpeed] = useState(5);
  const { run, running } = useRunner();
  const play = () =>
    run(async (pause) => {
      const a = [...base];
      setArr(a);
      const ops = opsFor(algo, base);
      let cmp = 0, sw = 0;
      for (const op of ops) {
        if (op.t === "cmp") { cmp++; setHl([op.i, op.j!]); sound.note(a[op.i] / 12, 0.25); }
        else if (op.t === "swap") { sw++; [a[op.i], a[op.j!]] = [a[op.j!], a[op.i]]; setArr([...a]); }
        else { sw++; a[op.i] = op.v!; setArr([...a]); sound.note(op.v! / 12, 0.2); }
        setCounts({ cmp, swap: sw });
        await pause(Math.round(520 / speed));
      }
      setHl([]);
      sound.levelUp();
      setResults((r) => ({ ...r, [`${seed}:${algo}`]: cmp }));
    });
  const sameShuffle = Object.keys(results).filter((k) => k.startsWith(`${seed}:`));
  return (
    <WidgetFrame
      title="Sorting, out loud"
      say="Yellow bars are being compared; listen to their pitch. Try different algorithms on the SAME shuffle and compare the counts."
      goal="Sort the same shuffle with two different algorithms."
      done={sameShuffle.length >= 2}
      onReset={() => { setResults({}); setArr(base); setCounts({ cmp: 0, swap: 0 }); }}
    >
      <Seg value={algo} onChange={setAlgo} options={[{ v: "bubble", label: "bubble" }, { v: "insertion", label: "insertion" }, { v: "selection", label: "selection" }, { v: "merge", label: "merge" }]} label="Algorithm:" />
      <svg className="wsvg" viewBox="0 0 640 230" role="img" aria-label={`Bars: ${arr.join(", ")}`} style={{ marginTop: 10 }}>
        {arr.map((v, i) => (
          <rect key={i} className="anim" x={20 + i * 51} y={215 - v * 16} width={42} height={v * 16} rx={6} fill={hl.includes(i) ? C.yellow : C.blue} stroke={C.ink} strokeWidth={2.5} />
        ))}
      </svg>
      <Slider label="speed" value={speed} min={1} max={10} step={1} onChange={setSpeed} color={C.mint} />
      <div className="row">
        <button type="button" className="btn btn-pink" onClick={play} disabled={running}>▶ Sort</button>
        <button type="button" className="btn" disabled={running} onClick={() => { const s = seed + 1; setSeed(s); setArr(createRng(s).shuffle(Array.from({ length: 12 }, (_, i) => i + 1))); setCounts({ cmp: 0, swap: 0 }); }}>New shuffle</button>
        <Stat label="comparisons" value={counts.cmp} />
        <Stat label="moves" value={counts.swap} />
      </div>
      {sameShuffle.length > 0 && (
        <div className="row" style={{ marginTop: 8 }}>
          {sameShuffle.map((k) => <span key={k} className="chip chip-mint">{k.split(":")[1]}: {results[k]} comparisons</span>)}
        </div>
      )}
    </WidgetFrame>
  );
}

/* ---------------- trees: BST builder ---------------- */
interface TNode { k: number; l?: TNode; r?: TNode }
const insertBST = (t: TNode | undefined, k: number): TNode => (!t ? { k } : k < t.k ? { ...t, l: insertBST(t.l, k) } : k > t.k ? { ...t, r: insertBST(t.r, k) } : t);
const heightOf = (t?: TNode): number => (!t ? -1 : 1 + Math.max(heightOf(t.l), heightOf(t.r)));
const inorder = (t?: TNode): number[] => (!t ? [] : [...inorder(t.l), t.k, ...inorder(t.r)]);
export function BSTViz() {
  const [root, setRoot] = useState<TNode | undefined>({ k: 50, l: { k: 30 }, r: { k: 70 } });
  const [val, setVal] = useState(40);
  const [lit, setLit] = useState<number | null>(null);
  const { run, running } = useRunner();
  const keys = inorder(root);
  const h = heightOf(root);
  const pos = new Map<number, { x: number; y: number }>();
  const layout = (t: TNode | undefined, depth: number) => { if (!t) return; layout(t.l, depth + 1); pos.set(t.k, { x: 0, y: depth }); layout(t.r, depth + 1); };
  layout(root, 0);
  keys.forEach((k, i) => (pos.get(k)!.x = i));
  const W = 620 / Math.max(keys.length, 1);
  const P = (k: number) => ({ x: 20 + W / 2 + pos.get(k)!.x * W, y: 34 + pos.get(k)!.y * 62 });
  const edges: [number, number][] = [];
  const walkE = (t?: TNode) => { if (!t) return; if (t.l) { edges.push([t.k, t.l.k]); walkE(t.l); } if (t.r) { edges.push([t.k, t.r.k]); walkE(t.r); } };
  walkE(root);
  const traverse = () => run(async (pause) => { for (const [i, k] of keys.entries()) { setLit(k); sound.kalimba(i + 2); await pause(450); } setLit(null); });
  const done = keys.length >= 7 && h === 2;
  return (
    <WidgetFrame
      title="Binary search tree builder"
      say="Smaller keys go left, bigger go right. In-order traversal visits them sorted. Insert in a good order and the tree stays short."
      goal="Build a tree with 7 keys and height 2 (perfectly balanced)."
      done={done}
      onReset={() => setRoot({ k: 50, l: { k: 30 }, r: { k: 70 } })}
    >
      <svg className="wsvg" viewBox={`0 0 660 ${Math.max(4, h + 2) * 62}`} role="img" aria-label={`Tree with ${keys.length} keys, height ${h}`}>
        {edges.map(([a, b]) => <line key={`${a}-${b}`} className="anim" x1={P(a).x} y1={P(a).y} x2={P(b).x} y2={P(b).y} stroke={C.ink} strokeWidth={3} />)}
        {keys.map((k) => (
          <g key={k} className="anim" style={{ transform: `translate(${P(k).x}px, ${P(k).y}px)` }}>
            <circle r={22} fill={lit === k ? C.yellow : C.mintSoft} stroke={C.ink} strokeWidth={3} />
            <text textAnchor="middle" y={6} fontSize={16} fontWeight={800}>{k}</text>
          </g>
        ))}
      </svg>
      <div className="row">
        <input type="number" value={val} min={1} max={99} onChange={(e) => setVal(Number(e.target.value))} aria-label="Key to insert" style={{ width: 90, minHeight: 48, font: "inherit", fontSize: "1.2rem", border: "var(--border)", borderRadius: 12, padding: "0 10px" }} />
        <button type="button" className="btn btn-blue" disabled={running || keys.length >= 15 || val < 1 || val > 99} onClick={() => { setRoot(insertBST(root, val)); sound.snap(); setVal(Math.floor(Math.random() * 98) + 1); }}>insert</button>
        <button type="button" className="btn" disabled={running} onClick={traverse}>▶ in-order</button>
        <button type="button" className="btn btn-sm" disabled={running} onClick={() => setRoot([1, 2, 3, 4, 5, 6, 7].reduce<TNode | undefined>((t, k) => insertBST(t, k), undefined))}>insert 1…7 in order</button>
        <button type="button" className="btn btn-sm" onClick={() => setRoot(undefined)}>clear</button>
        <Stat label="height" value={h < 0 ? "—" : h} tone={keys.length >= 7 ? (h === 2 ? "good" : "bad") : undefined} />
      </div>
      <Code>{`inorder = [${keys.join(", ")}]`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- graphs: BFS and DFS ---------------- */
const G_NODES: Record<string, [number, number]> = { A: [80, 60], B: [230, 40], C: [200, 160], D: [370, 110], E: [340, 230], F: [510, 60], G: [520, 200], H: [620, 130] };
const G_EDGES: [string, string][] = [["A", "B"], ["A", "C"], ["B", "D"], ["C", "D"], ["C", "E"], ["D", "F"], ["E", "G"], ["F", "H"], ["G", "H"], ["D", "G"]];
const ADJ: Record<string, string[]> = Object.fromEntries(Object.keys(G_NODES).map((k) => [k, G_EDGES.filter((e) => e.includes(k)).map((e) => (e[0] === k ? e[1] : e[0])).sort()]));
export function GraphViz() {
  const [start, setStart] = useState("A");
  const [order, setOrder] = useState<string[]>([]);
  const [dist, setDist] = useState<Record<string, number>>({});
  const [frontier, setFrontier] = useState<string[]>([]);
  const [ran, setRan] = useState<Record<string, string>>({});
  const { run, running } = useRunner();
  const go = (kind: "bfs" | "dfs") =>
    run(async (pause) => {
      setOrder([]);
      setDist({});
      const seen = new Set([start]);
      const d: Record<string, number> = { [start]: 0 };
      const front = [start];
      const vis: string[] = [];
      while (front.length) {
        const node = kind === "bfs" ? front.shift()! : front.pop()!;
        vis.push(node);
        setOrder([...vis]);
        setDist({ ...d });
        sound.kalimba(vis.length + 1);
        const nbrs = kind === "bfs" ? ADJ[node] : [...ADJ[node]].reverse();
        for (const nb of nbrs) if (!seen.has(nb)) { seen.add(nb); d[nb] = d[node] + 1; front.push(nb); }
        setFrontier([...front]);
        await pause(650);
      }
      setFrontier([]);
      setRan((r) => ({ ...r, [`${start}:${kind}`]: vis.join("") }));
    });
  const done = !!ran[`${start}:bfs`] && !!ran[`${start}:dfs`];
  return (
    <WidgetFrame
      title="Explore the city map"
      say="Tap a city to start. BFS uses a queue and spreads in rings (numbers = hops). DFS uses a stack and dives deep first."
      goal="Run BFS and DFS from the same start city and compare the visiting order."
      done={done}
      onReset={() => { setOrder([]); setDist({}); setRan({}); }}
    >
      <svg className="wsvg" viewBox="0 0 680 270" role="img" aria-label={`Graph explored from ${start}: ${order.join(", ")}`}>
        {G_EDGES.map(([a, b]) => <line key={a + b} x1={G_NODES[a][0]} y1={G_NODES[a][1]} x2={G_NODES[b][0]} y2={G_NODES[b][1]} stroke={C.ink} strokeWidth={3} />)}
        {Object.entries(G_NODES).map(([k, [x, y]]) => {
          const i = order.indexOf(k);
          return (
            <g key={k} onClick={() => !running && (setStart(k), setOrder([]), setDist({}))} style={{ cursor: "pointer" }}>
              <circle cx={x} cy={y} r={24} className="anim" fill={k === start ? C.pink : i >= 0 ? C.mint : frontier.includes(k) ? C.yellow : C.paper} stroke={C.ink} strokeWidth={3} />
              <text x={x} y={y + 6} textAnchor="middle" fontSize={18} fontWeight={800}>{k}</text>
              {dist[k] !== undefined && i >= 0 && <text x={x + 26} y={y - 18} fontSize={14} fontWeight={800} fill={C.blue}>{dist[k]}</text>}
            </g>
          );
        })}
      </svg>
      <div className="row">
        <button type="button" className="btn btn-blue" onClick={() => go("bfs")} disabled={running}>▶ BFS (queue)</button>
        <button type="button" className="btn btn-pink" onClick={() => go("dfs")} disabled={running}>▶ DFS (stack)</button>
        <Stat label="visited" value={order.join(" → ") || "—"} />
        <Stat label="waiting" value={frontier.join(", ") || "—"} />
      </div>
      {Object.entries(ran).filter(([k]) => k.startsWith(start)).map(([k, v]) => <span key={k} className="chip" style={{ marginTop: 8 }}>{k.split(":")[1].toUpperCase()} from {start}: {v.split("").join(" → ")}</span>)}
    </WidgetFrame>
  );
}
