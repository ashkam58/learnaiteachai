"use client";

import { useEffect, useMemo, useState } from "react";
import { Slider } from "@/learn/LabFrame";
import { sound } from "@/lib/audio";
import { C, Code, Seg, Stat, WidgetFrame, fmt, useRunner } from "./kit";

/* ---------------- variables-and-types: division blocks + string slicing ---------------- */
export function OperatorLab() {
  const [a, setA] = useState(17);
  const [b, setB] = useState(5);
  const [start, setStart] = useState(0);
  const [stop, setStop] = useState(2);
  const [gotZero, setGotZero] = useState(false);
  const [gotSlice, setGotSlice] = useState(false);
  const word = "python";
  const slice = word.slice(start, stop);
  useEffect(() => {
    if (a >= 12 && b > 1 && a % b === 0) setGotZero(true);
    if (slice === "yth") setGotSlice(true);
  }, [a, b, slice]);
  const S = 28;
  const groups = Math.ceil(a / b);
  return (
    <WidgetFrame
      title="Blocks, remainders and slices"
      say="Share a blocks into groups of b. Full groups are a // b, the leftovers are a % b. Then slide the handles to slice a string."
      goal="Make a % b equal 0 with at least 12 blocks, then slice out 'yth'."
      done={gotZero && gotSlice}
      onReset={() => { setA(17); setB(5); setStart(0); setStop(2); setGotZero(false); setGotSlice(false); }}
    >
      <div className="controls" style={{ marginTop: 0 }}>
        <Slider label="a (blocks)" value={a} min={1} max={30} step={1} onChange={setA} color={C.blue} />
        <Slider label="b (group size)" value={b} min={2} max={9} step={1} onChange={setB} color={C.yellow} />
      </div>
      <svg className="wsvg" viewBox={`0 0 ${Math.max(16, groups) * (S + 6) + 20} ${9 * (S + 4) + 30}`} style={{ maxHeight: 300 }} role="img" aria-label={`${a} blocks in groups of ${b}: ${Math.floor(a / b)} full groups and ${a % b} left over`}>
        {Array.from({ length: a }, (_, i) => {
          const col = Math.floor(i / b);
          const row = i % b;
          const left = i >= a - (a % b);
          return (
            <g key={i} className="anim" style={{ transform: `translate(${10 + col * (S + 6)}px, ${10 + row * (S + 4)}px)` }}>
              <rect width={S} height={S} rx={6} fill={left ? C.pink : C.blue} stroke={C.ink} strokeWidth={2.5} />
            </g>
          );
        })}
      </svg>
      <Code>
        {`${a} / ${b}  = ${fmt(a / b, 3)}\n${a} // ${b} = ${Math.floor(a / b)}   ← full groups (blue)\n${a} % ${b}  = ${a % b}   ← leftovers (pink)\n${b} ** 2 = ${b ** 2}`}
      </Code>

      <h4 style={{ margin: "18px 0 6px" }}>Slicing s = &quot;python&quot;</h4>
      <div className="row" style={{ gap: 4, flexWrap: "nowrap", overflowX: "auto" }}>
        {word.split("").map((ch, i) => (
          <div key={i} style={{ textAlign: "center" }}>
            <div className="muted mono" style={{ fontSize: "0.8rem" }}>{i}</div>
            <div className={`cell${i >= start && i < stop ? " hot" : ""}`} style={{ fontSize: "1.3rem" }}>{ch}</div>
            <div className="muted mono" style={{ fontSize: "0.8rem" }}>{i - word.length}</div>
          </div>
        ))}
      </div>
      <div className="controls">
        <Slider label="start" value={start} min={0} max={6} step={1} onChange={setStart} color={C.mint} />
        <Slider label="stop" value={stop} min={0} max={6} step={1} onChange={setStop} color={C.pink} />
      </div>
      <Code>{`s[${start}:${stop}] = '${slice}'   ${stop <= start ? "(stop ≤ start gives an empty string)" : `(starts at ${start}, stops BEFORE ${stop})`}`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- control-flow: range() frog ---------------- */
export function RangeHopper() {
  const [start, setStart] = useState(0);
  const [stop, setStop] = useState(10);
  const [step, setStep] = useState(2);
  const [pos, setPos] = useState<number | null>(null);
  const [out, setOut] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const { run, running } = useRunner();
  const target = [3, 7, 11, 15];
  const X = (v: number) => 30 + v * 30;
  const play = () =>
    run(async (pause) => {
      setOut([]);
      const vals: number[] = [];
      for (let v = start; v < stop; v += step) {
        setPos(v);
        vals.push(v);
        setOut([...vals]);
        sound.kalimba(vals.length + 2);
        await pause(420);
      }
      setPos(null);
      if (JSON.stringify(vals) === JSON.stringify(target)) setDone(true);
    });
  return (
    <WidgetFrame
      title="The range() frog"
      say="A for loop over range(start, stop, step) hops from start, adding step each time, and stops BEFORE reaching stop."
      goal="Make the loop print exactly 3, 7, 11, 15."
      done={done}
      onReset={() => { setStart(0); setStop(10); setStep(2); setOut([]); setDone(false); }}
    >
      <div className="controls" style={{ marginTop: 0 }}>
        <Slider label="start" value={start} min={0} max={10} step={1} onChange={setStart} color={C.mint} />
        <Slider label="stop" value={stop} min={1} max={20} step={1} onChange={setStop} color={C.pink} />
        <Slider label="step" value={step} min={1} max={6} step={1} onChange={setStep} color={C.yellow} />
      </div>
      <svg className="wsvg" viewBox="0 0 660 120" role="img" aria-label="Number line from 0 to 20">
        <line x1={20} y1={80} x2={640} y2={80} stroke={C.ink} strokeWidth={3} />
        {Array.from({ length: 21 }, (_, v) => (
          <g key={v}>
            <line x1={X(v)} y1={74} x2={X(v)} y2={86} stroke={C.ink} strokeWidth={2} />
            <text x={X(v)} y={106} textAnchor="middle" fontSize={14} fontWeight={700} fill={out.includes(v) ? C.blue : C.ink}>{v}</text>
            {out.includes(v) && <circle cx={X(v)} cy={80} r={7} fill={C.yellow} stroke={C.ink} strokeWidth={2} />}
          </g>
        ))}
        <line x1={X(stop)} y1={30} x2={X(stop)} y2={90} stroke={C.pink} strokeWidth={4} strokeDasharray="6 4" />
        <text x={X(stop)} y={24} textAnchor="middle" fontSize={13} fontWeight={800} fill={C.pink}>stop</text>
        {pos !== null && (
          <g className="anim" style={{ transform: `translate(${X(pos)}px, 52px)` }}>
            <circle r={16} fill={C.mint} stroke={C.ink} strokeWidth={3} />
            <circle cx={-5} cy={-5} r={3} fill={C.ink} />
            <circle cx={5} cy={-5} r={3} fill={C.ink} />
          </g>
        )}
      </svg>
      <div className="row">
        <button type="button" className="btn btn-pink" onClick={play} disabled={running}>▶ Run the loop</button>
        <Stat label="printed" value={`[${out.join(", ")}]`} />
      </div>
      <Code>{`for i in range(${start}, ${stop}, ${step}):\n    print(i)`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- functions: the function machine ---------------- */
const FUNCS = [
  { id: "lin", code: "def f(x):\n    return 2 * x + 1", f: (x: number) => 2 * x + 1 },
  { id: "sq", code: "def f(x):\n    return x ** 2", f: (x: number) => x ** 2 },
  { id: "abs", code: "def f(x):\n    return x if x >= 0 else -x", f: (x: number) => Math.abs(x) },
];
export function FunctionMachine() {
  const [fid, setFid] = useState("lin");
  const [x, setX] = useState(3);
  const [phase, setPhase] = useState<"idle" | "in" | "out">("idle");
  const [history, setHistory] = useState<{ fid: string; x: number; y: number }[]>([]);
  const { run, running } = useRunner();
  const fn = FUNCS.find((f) => f.id === fid)!;
  const y = fn.f(x);
  const done = history.some((h) => h.fid === "lin" && h.y === 15);
  const call = () =>
    run(async (pause) => {
      setPhase("in");
      sound.whoosh();
      await pause(650);
      setPhase("out");
      sound.correct(2);
      setHistory((h) => [{ fid, x, y }, ...h].slice(0, 6));
      await pause(900);
      setPhase("idle");
    });
  return (
    <WidgetFrame
      title="The function machine"
      say="A function takes inputs, runs its body, and returns one result. Pick a machine, choose x and press Call."
      goal="Find the input that makes f(x) = 2 * x + 1 return 15."
      done={done}
      onReset={() => setHistory([])}
    >
      <Seg value={fid} onChange={setFid} options={[{ v: "lin", label: "2x + 1" }, { v: "sq", label: "x²" }, { v: "abs", label: "absolute" }]} label="Machine:" />
      <Slider label="input x" value={x} min={-5} max={10} step={1} onChange={setX} color={C.blue} />
      <svg className="wsvg" viewBox="0 0 640 190" role="img" aria-label={`f(${x}) = ${y}`}>
        <rect x={220} y={30} width={200} height={130} rx={24} fill={C.yellow} stroke={C.ink} strokeWidth={4} />
        <text x={320} y={78} textAnchor="middle" fontSize={22} fontWeight={800} fontFamily="var(--font-mono)">f(x)</text>
        <g style={{ transformOrigin: "290px 120px", animation: running ? "spin 0.8s linear infinite" : undefined }}>
          <circle cx={290} cy={120} r={18} fill={C.paper} stroke={C.ink} strokeWidth={3} strokeDasharray="8 5" />
        </g>
        <g style={{ transformOrigin: "350px 120px", animation: running ? "spin 0.8s linear infinite reverse" : undefined }}>
          <circle cx={350} cy={120} r={18} fill={C.paper} stroke={C.ink} strokeWidth={3} strokeDasharray="8 5" />
        </g>
        <path d="M120 95 H220" stroke={C.ink} strokeWidth={3} markerEnd="url(#fm)" />
        <path d="M420 95 H520" stroke={C.ink} strokeWidth={3} markerEnd="url(#fm)" />
        <defs>
          <marker id="fm" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
            <path d="M0,0 L10,5 L0,10z" fill={C.ink} />
          </marker>
        </defs>
        <g className="anim" style={{ transform: `translate(${phase === "idle" ? 70 : 320}px, 95px) scale(${phase === "in" ? 0.3 : 1})`, opacity: phase === "out" ? 0 : 1 }}>
          <circle r={30} fill={C.blue} stroke={C.ink} strokeWidth={3} />
          <text textAnchor="middle" y={8} fontSize={22} fontWeight={800} fill="#fff">{x}</text>
        </g>
        <g className="anim" style={{ transform: `translate(${phase === "out" ? 570 : 320}px, 95px) scale(${phase === "out" ? 1 : 0.2})`, opacity: phase === "out" ? 1 : 0 }}>
          <circle r={34} fill={C.mint} stroke={C.ink} strokeWidth={3} />
          <text textAnchor="middle" y={8} fontSize={22} fontWeight={800}>{y}</text>
        </g>
      </svg>
      <div className="row">
        <button type="button" className="btn btn-pink" onClick={call} disabled={running}>▶ Call f({x})</button>
        {history.map((h, i) => (
          <span key={i} className="chip" style={{ opacity: 1 - i * 0.12 }}>f({h.x}) → {h.y}</span>
        ))}
      </div>
      <Code>{`${fn.code}\n\nf(${x})   # returns ${y}`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- lists-dicts-sets: list scan vs set lookup race ---------------- */
export function SearchRace() {
  const [n, setN] = useState(60);
  const [target, setTarget] = useState(40);
  const [scan, setScan] = useState(-1);
  const [bucket, setBucket] = useState(-1);
  const [steps, setSteps] = useState({ list: 0, set: 0 });
  const [best, setBest] = useState(0);
  const { run, running } = useRunner();
  const B = 16;
  const race = () =>
    run(async (pause) => {
      const t = Math.floor(n * (0.6 + Math.random() * 0.39));
      setTarget(t);
      setSteps({ list: 0, set: 0 });
      setBucket(-1);
      // set: hash straight to the bucket
      await pause(200);
      setBucket(t % B);
      setSteps((s) => ({ ...s, set: 1 }));
      sound.correct(4);
      // list: check one by one
      const dt = Math.max(6, Math.round(1800 / n));
      for (let i = 0; i <= t; i++) {
        setScan(i);
        setSteps((s) => ({ ...s, list: i + 1 }));
        if (i % 6 === 0) sound.note(i / n, 0.2);
        await pause(dt);
      }
      setBest((b) => Math.max(b, t + 1));
      sound.oops();
    });
  return (
    <WidgetFrame
      title="List vs set: the search race"
      say="x in a_list checks items one by one. x in a_set hashes x straight to its bucket. Press Race and watch the step counters."
      goal="Run a race where the list needs at least 100 steps."
      done={best >= 100}
      onReset={() => { setScan(-1); setBucket(-1); setSteps({ list: 0, set: 0 }); setBest(0); }}
    >
      <Slider label="items n" value={n} min={20} max={200} step={10} onChange={setN} color={C.blue} />
      <div className="grid grid-2" style={{ alignItems: "start", gap: 14 }}>
        <div>
          <strong>list: {steps.list} steps</strong>
          <div className="cell-grid" style={{ gridTemplateColumns: "repeat(20, 1fr)", marginTop: 6 }}>
            {Array.from({ length: n }, (_, i) => (
              <span key={i} style={{ aspectRatio: "1", borderRadius: 3, border: "1px solid #16131a55", background: i === target && scan >= target ? C.mint : i <= scan ? C.yellow : C.paper }} />
            ))}
          </div>
        </div>
        <div>
          <strong>set: {steps.set} step{steps.set === 1 ? "" : "s"}</strong>
          <div className="cell-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", marginTop: 6 }}>
            {Array.from({ length: B }, (_, k) => (
              <span key={k} className={`cell${k === bucket ? " hot" : ""}`} style={{ minHeight: 34, fontSize: "0.8rem" }}>
                {k === bucket ? `#${target}` : k}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <button type="button" className="btn btn-pink" onClick={race} disabled={running}>🏁 Race!</button>
        <Stat label="looking for" value={target} />
        <Stat label="list slower by" value={steps.set ? `${steps.list}×` : "—"} tone={steps.list > 50 ? "bad" : undefined} />
      </div>
      <Code>{`items = list(range(${n}))\nlookup = set(items)\n${target} in items    # checks up to ${target + 1} items: O(n)\n${target} in lookup   # one hash jump: O(1) on average`}</Code>
    </WidgetFrame>
  );
}

/* ---------------- classes-and-objects: object factory ---------------- */
const OWNERS = ["Asha", "Ben", "Chen", "Dev", "Eli", "Fatima", "Gus", "Hana"];
export function ObjectFactory() {
  const [objs, setObjs] = useState<{ id: number; owner: string; balance: number; savings: boolean; flash: number }[]>([]);
  const [log, setLog] = useState<string[]>([]);
  const make = (savings: boolean) => {
    const id = objs.length + 1;
    const owner = OWNERS[(id - 1) % OWNERS.length];
    setObjs([...objs, { id, owner, balance: 0, savings, flash: 0 }]);
    setLog((l) => [`acc${id} = ${savings ? "SavingsAccount" : "Account"}("${owner}")`, ...l].slice(0, 4));
    sound.snap();
  };
  const act = (id: number, kind: "deposit10" | "deposit50" | "interest") => {
    setObjs((os) =>
      os.map((o) => {
        if (o.id !== id) return o;
        const add = kind === "deposit10" ? 10 : kind === "deposit50" ? 50 : Math.round(o.balance * 0.1 * 100) / 100;
        return { ...o, balance: Math.round((o.balance + add) * 100) / 100, flash: o.flash + 1 };
      }),
    );
    setLog((l) => [`acc${id}.${kind === "interest" ? "add_interest(0.1)" : `deposit(${kind === "deposit10" ? 10 : 50})`}`, ...l].slice(0, 4));
    sound.kalimba(kind === "interest" ? 9 : 5);
  };
  const done = objs.length >= 3 && objs.some((o) => o.savings && o.balance >= 110);
  return (
    <WidgetFrame
      title="The object factory"
      say="A class is a blueprint. Every object you build from it keeps its OWN balance. SavingsAccount inherits deposit() and adds add_interest()."
      goal="Build 3 objects and get a savings account to 110 or more."
      done={done}
      onReset={() => { setObjs([]); setLog([]); }}
    >
      <div className="row">
        <button type="button" className="btn btn-blue" onClick={() => make(false)} disabled={objs.length >= 6}>+ Account()</button>
        <button type="button" className="btn btn-mint" onClick={() => make(true)} disabled={objs.length >= 6}>+ SavingsAccount()</button>
      </div>
      <div className="grid grid-3" style={{ marginTop: 12 }}>
        {objs.map((o) => (
          <div key={o.id} className={`panel ${o.savings ? "panel-mint" : "panel-blue"}`} style={{ padding: 14, animation: "rise .4s ease both" }}>
            <div className="mono" style={{ fontWeight: 800 }}>acc{o.id}: {o.savings ? "SavingsAccount" : "Account"}</div>
            <div>owner = &quot;{o.owner}&quot;</div>
            <div key={o.flash} className="big-number flash" style={{ fontSize: "2rem", display: "inline-block" }}>{o.balance}</div>
            <div className="row" style={{ gap: 6, marginTop: 6 }}>
              <button type="button" className="btn btn-sm" onClick={() => act(o.id, "deposit10")} data-sfx="none">deposit(10)</button>
              <button type="button" className="btn btn-sm" onClick={() => act(o.id, "deposit50")} data-sfx="none">deposit(50)</button>
              {o.savings && <button type="button" className="btn btn-sm btn-yellow" onClick={() => act(o.id, "interest")} data-sfx="none">add_interest(0.1)</button>}
            </div>
          </div>
        ))}
      </div>
      {log.length > 0 && <Code>{log.join("\n")}</Code>}
    </WidgetFrame>
  );
}

/* ---------------- files-and-json: Python ↔ JSON mirror ---------------- */
export function JsonMirror() {
  const [name, setName] = useState("Zoe");
  const [s1, setS1] = useState(88);
  const [s2, setS2] = useState(92);
  const [active, setActive] = useState(true);
  const [nick, setNick] = useState("Zee");
  const [saved, setSaved] = useState(false);
  const py = useMemo(() => [
    ["{", ""], [`"name": "${name}", `, ""], [`"scores": [${s1}, ${s2}], `, ""], [`"active": `, ""], [active ? "True" : "False", "kw"], [`, "nickname": `, ""], [nick ? `"${nick}"` : "None", nick ? "" : "kw"], ["}", ""],
  ], [name, s1, s2, active, nick]);
  const js = py.map(([t, k]) => [k === "kw" ? (t === "True" ? "true" : t === "False" ? "false" : "null") : t, k]);
  const done = !active && !nick;
  return (
    <WidgetFrame
      title="Python ↔ JSON mirror"
      say="json.dumps turns a Python dict into JSON text. Watch what happens to True, False and None on the way."
      goal="Make the JSON contain both false and null."
      done={done}
      onReset={() => { setName("Zoe"); setActive(true); setNick("Zee"); setSaved(false); }}
    >
      <div className="grid grid-2" style={{ gap: 14 }}>
        <div className="stack">
          <label style={{ fontWeight: 700 }}>name <input value={name} onChange={(e) => setName(e.target.value.slice(0, 14))} style={{ display: "block", width: "100%", minHeight: 44, font: "inherit", border: "var(--border)", borderRadius: 10, padding: "0 10px" }} /></label>
          <Slider label="score 1" value={s1} min={0} max={100} step={1} onChange={setS1} color={C.blue} />
          <Slider label="score 2" value={s2} min={0} max={100} step={1} onChange={setS2} color={C.blue} />
          <label className="toggle-row" style={{ justifyContent: "flex-start", gap: 10 }}><input type="checkbox" className="switch" checked={active} onChange={(e) => setActive(e.target.checked)} /> active</label>
          <label style={{ fontWeight: 700 }}>nickname (leave empty for None) <input value={nick} onChange={(e) => setNick(e.target.value.slice(0, 12))} style={{ display: "block", width: "100%", minHeight: 44, font: "inherit", border: "var(--border)", borderRadius: 10, padding: "0 10px" }} /></label>
        </div>
        <div className="stack">
          <strong>Python dict</strong>
          <pre className="q-code" style={{ whiteSpace: "pre-wrap" }}>{py.map(([t, k], i) => <span key={i} style={k ? { background: C.yellow, borderRadius: 4 } : undefined}>{t}</span>)}</pre>
          <strong>json.dumps(...) →</strong>
          <pre className="q-code" style={{ whiteSpace: "pre-wrap" }}>{js.map(([t, k], i) => <span key={i} style={k ? { background: C.mint, borderRadius: 4 } : undefined}>{t}</span>)}</pre>
          <button type="button" className="btn btn-sm" onClick={() => { setSaved(true); sound.snap(); }}>💾 json.dump to student.json</button>
          {saved && <p className="feedback good" style={{ margin: 0 }}>Saved as text. json.load gives back {active ? "True" : "False"} and {nick ? `"${nick}"` : "None"}: a perfect round trip.</p>}
        </div>
      </div>
    </WidgetFrame>
  );
}
