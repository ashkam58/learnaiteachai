"use client";

import { useMemo, useRef, useState } from "react";
import { LabFrame, type LabProps, type LabStep } from "@/learn/LabFrame";
import { useDragDrop } from "@/learn/useDragDrop";
import { sound } from "@/lib/audio";
import { svgPoint } from "./plane";

type Group = "animals" | "food" | "vehicles" | "people";
interface Word { w: string; x: number; y: number; g: Group }

const WORDS: Word[] = [
  { w: "dog", x: 3, y: 2, g: "animals" },
  { w: "puppy", x: 1.5, y: 2, g: "animals" },
  { w: "cat", x: 3, y: 3.5, g: "animals" },
  { w: "lion", x: 4.2, y: 3, g: "animals" },
  { w: "apple", x: 1, y: 8.5, g: "food" },
  { w: "banana", x: 2.2, y: 9.2, g: "food" },
  { w: "pizza", x: 3.4, y: 8.8, g: "food" },
  { w: "car", x: 7, y: 1.5, g: "vehicles" },
  { w: "bike", x: 6.3, y: 2.8, g: "vehicles" },
  { w: "train", x: 9, y: 1, g: "vehicles" },
  { w: "man", x: 6, y: 5.5, g: "people" },
  { w: "woman", x: 6, y: 7.5, g: "people" },
  { w: "king", x: 8.5, y: 5.5, g: "people" },
];
const MYSTERY: Word[] = [
  { w: "kitten", x: 1.5, y: 3.5, g: "animals" },
  { w: "mango", x: 1.6, y: 7.6, g: "food" },
  { w: "bus", x: 8.5, y: 2.2, g: "vehicles" },
  { w: "queen", x: 8.5, y: 7.5, g: "people" },
];
const GROUP_COLOR: Record<Group, string> = { animals: "#ffd23f", food: "#ff9cbd", vehicles: "#9fb6ff", people: "#7ff0c6" };

const STEPS: LabStep[] = [
  {
    tag: "I do",
    title: "Meaning has a place",
    say: "On this map, words with similar meanings live close together. Drag each mystery word to where you think it belongs, or tap it and choose a group below.",
    goal: "Place all 4 mystery words near the right group.",
  },
  {
    tag: "We do",
    title: "Nearest neighbours",
    say: "Similarity is just distance. Tap any word to draw lines to its 3 nearest neighbours. Short line, similar meaning.",
    goal: "Explore the neighbours of 3 different words.",
  },
  {
    tag: "You do",
    title: "Maths with meaning",
    say: "Here's the famous trick. The arrow from man to king means “royal”. Add that arrow to woman and… Pick three words and compute A − B + C.",
    goal: "Find 2 analogies that land right on a word (try king − man + woman, then puppy − dog + cat).",
  },
];

const S = 46;
const PX = (x: number) => 30 + x * S;
const PY = (y: number) => 470 - y * S;
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

export default function EmbeddingLab({ onComplete }: LabProps) {
  const [step, setStep] = useState(0);
  const [placed, setPlaced] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [explored, setExplored] = useState<string[]>([]);
  const [focus, setFocus] = useState<string | null>(null);
  const [abc, setAbc] = useState<[string, string, string]>(["king", "man", "woman"]);
  const [result, setResult] = useState<{ x: number; y: number; nearest: string; d: number } | null>(null);
  const [wins, setWins] = useState<string[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);

  const all = useMemo(() => [...WORDS, ...MYSTERY.filter((m) => placed.includes(m.w) || step > 0)], [placed, step]);
  const byWord = (w: string) => all.find((x) => x.w === w)!;

  const tryPlace = (w: string, guess: Group | null, at: { x: number; y: number } | null) => {
    const m = MYSTERY.find((x) => x.w === w);
    if (!m || placed.includes(w)) return;
    let g = guess;
    let near: Word | undefined;
    if (!g && at && svgRef.current) {
      const p = svgPoint(svgRef.current, at.x, at.y);
      const pt = { x: (p.x - 30) / S, y: (470 - p.y) / S };
      near = WORDS.reduce((a, b) => (dist(b, pt) < dist(a, pt) ? b : a));
      g = near.g;
    }
    if (g === m.g) {
      sound.snap();
      sound.kalimba(placed.length * 2 + 4);
      setPlaced((p) => [...p, w]);
      setMsg(`“${w}” belongs with the ${m.g}. It snaps to its spot: the model already knows where it lives.`);
    } else {
      sound.oops();
      setMsg(near ? `That spot is closest to “${near.w}”. Is a ${w} like a ${near.w}?` : `Hmm, is a ${w} one of the ${g}? Try another group.`);
    }
  };
  const dd = useDragDrop((id, _zone, at) => tryPlace(id, null, at));

  const neighbours = (w: string) =>
    all.filter((x) => x.w !== w).map((x) => ({ x, d: dist(x, byWord(w)) })).sort((a, b) => a.d - b.d).slice(0, 3);

  const compute = () => {
    const [A, B, C] = abc.map(byWord);
    const r = { x: A.x - B.x + C.x, y: A.y - B.y + C.y };
    const cands = all.filter((x) => !abc.includes(x.w));
    const n = cands.reduce((a, b) => (dist(b, r) < dist(a, r) ? b : a));
    const d = dist(n, r);
    setResult({ ...r, nearest: n.w, d });
    if (d < 0.3) {
      sound.levelUp();
      const key = abc.join(",");
      if (!wins.includes(key)) setWins((wn) => [...wn, key]);
    } else sound.kalimba(3);
  };

  const goalMet = [placed.length === MYSTERY.length, explored.length >= 3, wins.length >= 2][step];
  const A = byWord(abc[0]);
  const B = byWord(abc[1]);
  const C = byWord(abc[2]);

  return (
    <LabFrame
      steps={STEPS}
      index={step}
      goalMet={goalMet}
      onNext={() => { setStep((s) => s + 1); setMsg(""); setFocus(null); }}
      onBack={() => setStep((s) => Math.max(0, s - 1))}
      onComplete={onComplete}
      status={step === 0 ? `${placed.length} of 4 placed` : step === 1 ? `${explored.length} of 3 explored` : `${wins.length} of 2 analogies`}
    >
      <div className="viz">
        {step === 0 && (
          <div className="row" style={{ marginBottom: 10 }}>
            <span style={{ fontWeight: 800 }}>Mystery words:</span>
            {MYSTERY.filter((m) => !placed.includes(m.w)).map((m) => (
              <span key={m.w} className={`token${dd.selected === m.w ? " selected" : ""}`} style={{ opacity: dd.dragging === m.w ? 0.3 : 1 }} {...dd.bind(m.w, <span className="token selected">{m.w}</span>)}>
                {m.w}
              </span>
            ))}
          </div>
        )}
        <div {...(step === 0 ? dd.zone("map") : {})} className="" style={{ border: 0, padding: 0 }}>
          <svg ref={svgRef} viewBox="0 0 520 500" role="img" aria-label="Word map" style={{ maxHeight: "60vh" }}>
            <rect x={30} y={10} width={460} height={460} fill="#fffdf8" stroke="#16131a" strokeWidth={2} rx={10} />
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => (
              <g key={g} stroke="#16131a14">
                <line x1={PX(g)} y1={PY(0)} x2={PX(g)} y2={PY(10)} />
                <line x1={PX(0)} y1={PY(g)} x2={PX(10)} y2={PY(g)} />
              </g>
            ))}
            {step === 1 && focus &&
              neighbours(focus).map(({ x, d }) => (
                <g key={x.w}>
                  <line x1={PX(byWord(focus).x)} y1={PY(byWord(focus).y)} x2={PX(x.x)} y2={PY(x.y)} stroke="#2d5bff" strokeWidth={3} strokeDasharray="6 4" />
                  <text x={(PX(byWord(focus).x) + PX(x.x)) / 2} y={(PY(byWord(focus).y) + PY(x.y)) / 2 - 6} fontSize={14} fontWeight={800} fill="#1a3bc4" textAnchor="middle">
                    {d.toFixed(1)}
                  </text>
                </g>
              ))}
            {step === 2 && (
              <g>
                <defs>
                  <marker id="arr" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
                    <path d="M0,0 L10,5 L0,10 z" fill="#ff3d7f" />
                  </marker>
                </defs>
                <line x1={PX(B.x)} y1={PY(B.y)} x2={PX(A.x)} y2={PY(A.y)} stroke="#ff3d7f" strokeWidth={4} markerEnd="url(#arr)" />
                {result && (
                  <>
                    <line x1={PX(C.x)} y1={PY(C.y)} x2={PX(result.x)} y2={PY(result.y)} stroke="#ff3d7f" strokeWidth={4} strokeDasharray="8 5" markerEnd="url(#arr)" />
                    <circle cx={PX(result.x)} cy={PY(result.y)} r={20} fill="none" stroke="#16131a" strokeWidth={3} strokeDasharray="4 3" />
                  </>
                )}
              </g>
            )}
            {all.map((x) => (
              <g
                key={x.w}
                transform={`translate(${PX(x.x)}, ${PY(x.y)})`}
                style={{ cursor: step === 1 ? "pointer" : "default" }}
                onClick={() => {
                  if (step !== 1) return;
                  setFocus(x.w);
                  if (!explored.includes(x.w)) setExplored((e) => [...e, x.w]);
                  sound.kalimba(Math.round(x.y));
                }}
              >
                <circle r={9} fill={GROUP_COLOR[x.g]} stroke="#16131a" strokeWidth={2.5} />
                <text y={-14} textAnchor="middle" fontSize={16} fontWeight={800} paintOrder="stroke" stroke="#fffdf8" strokeWidth={5}>
                  {x.w}
                </text>
                {focus === x.w && <circle r={16} fill="none" stroke="#2d5bff" strokeWidth={4} />}
              </g>
            ))}
          </svg>
        </div>

        {step === 0 && (
          <>
            <div className="row" style={{ marginTop: 8 }}>
              <span className="muted">Tap a word, then a group:</span>
              {(Object.keys(GROUP_COLOR) as Group[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  className="btn btn-sm"
                  style={{ ["--btn-bg" as string]: GROUP_COLOR[g] }}
                  disabled={!dd.selected}
                  onClick={() => { if (dd.selected) { tryPlace(dd.selected, g, null); dd.setSelected(null); } }}
                >
                  {g}
                </button>
              ))}
            </div>
            {msg && <p className="feedback try" role="status">{msg}</p>}
          </>
        )}

        {step === 1 && focus && (
          <p className="feedback good" aria-live="polite">
            Nearest to “{focus}”: {neighbours(focus).map(({ x, d }) => `${x.w} (${d.toFixed(1)})`).join(", ")}
          </p>
        )}

        {step === 2 && (
          <>
            <div className="row" style={{ marginTop: 10, fontWeight: 800, fontSize: "1.2rem" }}>
              {[0, 1, 2].map((i) => (
                <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  {i === 1 && "−"}
                  {i === 2 && "+"}
                  <select
                    aria-label={["A", "B", "C"][i]}
                    value={abc[i]}
                    onChange={(e) => { const n = [...abc] as [string, string, string]; n[i] = e.target.value; setAbc(n); setResult(null); }}
                    style={{ font: "inherit", minHeight: 48, padding: "0 10px", border: "var(--border)", borderRadius: 12, background: "var(--card)" }}
                  >
                    {all.map((x) => (
                      <option key={x.w} value={x.w}>{x.w}</option>
                    ))}
                  </select>
                </span>
              ))}
              <button type="button" className="btn btn-pink" onClick={compute}>= ?</button>
            </div>
            {result && (
              <div className="equation" style={{ marginTop: 12, whiteSpace: "normal" }} aria-live="polite">
                ({A.x}, {A.y}) − ({B.x}, {B.y}) + ({C.x}, {C.y}) = (<span className="v3">{+result.x.toFixed(2)}</span>, <span className="v3">{+result.y.toFixed(2)}</span>) → nearest word:{" "}
                <span className="v4">{result.nearest}</span> {result.d < 0.3 ? "✓ exact hit!" : `(${result.d.toFixed(1)} away)`}
              </div>
            )}
            <p className="muted" style={{ marginBottom: 0 }}>Our map has 2 numbers per word so we can see it. Real models use hundreds or thousands.</p>
          </>
        )}
      </div>
    </LabFrame>
  );
}
