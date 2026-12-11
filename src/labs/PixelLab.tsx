"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LabFrame, type LabProps, type LabStep } from "@/learn/LabFrame";
import { sound } from "@/lib/audio";

const N = 10;
const K = 3;
const M = N - K + 1;
type Grid = number[][];

const FILTERS: Record<string, { name: string; k: Grid }> = {
  vertical: { name: "Vertical edges", k: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]] },
  horizontal: { name: "Horizontal edges", k: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]] },
  blur: { name: "Blur (adds all 9)", k: [[1, 1, 1], [1, 1, 1], [1, 1, 1]] },
  sharpen: { name: "Sharpen", k: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] },
};

const STEPS: LabStep[] = [
  {
    tag: "I do",
    title: "Pixels are numbers",
    say: "To a computer, this picture is just a grid of numbers: 0 is dark, 1 is bright. Paint a letter or a shape by dragging across the grid. Switch on the numbers to see what the computer sees.",
    goal: "Paint at least 10 pixels.",
  },
  {
    tag: "We do",
    title: "Slide the window",
    say: "A filter is a tiny 3×3 grid of weights. Put it on a patch of pixels, multiply each pair, add them all up: that's one output number. Tap output squares to see the sum, or press Play to hear the scan.",
    goal: "Inspect 3 different output squares.",
  },
  {
    tag: "You do",
    title: "Edge detectives",
    say: "Here's a bright square. The vertical-edge filter compares the left of each patch with the right. Which parts of the square light up? Then check with the horizontal filter.",
    goal: "Answer the question and try both edge filters.",
  },
  {
    tag: "Create",
    title: "Invent a filter",
    say: "Your turn to be the engineer. Tap the filter weights to change them (they cycle −1, 0, 1, 2) and watch your painting transform. Neural networks learn thousands of filters like these by themselves.",
    goal: "Build your own filter with at least 2 non-zero weights.",
  },
];

const empty = (): Grid => Array.from({ length: N }, () => Array(N).fill(0));
const squareImg = (): Grid => empty().map((r, y) => r.map((_, x) => (x >= 3 && x <= 6 && y >= 3 && y <= 6 ? 1 : 0)));

function convolve(img: Grid, k: Grid): Grid {
  return Array.from({ length: M }, (_, r) =>
    Array.from({ length: M }, (_, c) => {
      let s = 0;
      for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) s += img[r + i][c + j] * k[i][j];
      return s;
    }),
  );
}

const CELL = 34;
const fmt = (v: number) => (v < 0 ? `−${-v}` : String(v));

export default function PixelLab({ onComplete }: LabProps) {
  const [step, setStep] = useState(0);
  const [drawing, setDrawing] = useState<Grid>(empty);
  const [showNums, setShowNums] = useState(false);
  const [filter, setFilter] = useState("vertical");
  const [custom, setCustom] = useState<Grid>([[0, 0, 0], [0, 1, 0], [0, 0, 0]]);
  const [sel, setSel] = useState<[number, number] | null>(null);
  const [inspected, setInspected] = useState<Set<string>>(new Set());
  const [tried, setTried] = useState<Set<string>>(new Set());
  const [answer, setAnswer] = useState<string | null>(null);
  const [scan, setScan] = useState<[number, number] | null>(null);
  const paintVal = useRef<number | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    setSel(null);
    if (step === 1 || step === 2) setFilter("vertical");
    if (step === 2) setTried(new Set(["vertical"]));
  }, [step]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const img = step === 0 || step === 3 ? drawing : squareImg();
  const usable = step === 3 && drawing.flat().every((v) => v === 0) ? squareImg() : img;
  const k = step === 3 ? custom : FILTERS[filter].k;
  const out = useMemo(() => convolve(usable, k), [usable, k]);
  const maxAbs = Math.max(1, ...out.flat().map(Math.abs));
  const painted = drawing.flat().filter((v) => v > 0).length;

  const paint = (r: number, c: number, start: boolean) => {
    if (step !== 0 && step !== 3) return;
    if (start) paintVal.current = drawing[r][c] ? 0 : 1;
    if (paintVal.current === null || drawing[r][c] === paintVal.current) return;
    const v = paintVal.current;
    setDrawing((g) => g.map((row, y) => row.map((cell, x) => (y === r && x === c ? v : cell))));
    if (v) sound.kalimba(N - r);
    else sound.pop();
  };

  const inspect = (r: number, c: number) => {
    setSel([r, c]);
    setInspected((s) => new Set(s).add(`${r},${c}`));
    sound.note(Math.min(1, (out[r][c] + maxAbs) / (2 * maxAbs)), 0.5);
  };

  const playScan = () => {
    if (timer.current) clearTimeout(timer.current);
    let i = 0;
    const tick = () => {
      const r = Math.floor(i / M);
      const c = i % M;
      setScan([r, c]);
      const v = out[r][c];
      if (v !== 0) sound.note(Math.min(1, (v + maxAbs) / (2 * maxAbs)), 0.45);
      i++;
      if (i < M * M) timer.current = window.setTimeout(tick, 70);
      else timer.current = window.setTimeout(() => setScan(null), 300);
    };
    tick();
  };

  const nonZero = custom.flat().filter((v) => v !== 0).length;
  const isPreset = Object.values(FILTERS).some((f) => JSON.stringify(f.k) === JSON.stringify(custom));
  const goalMet = [painted >= 10, inspected.size >= 3, answer === "sides" && tried.has("vertical") && tried.has("horizontal"), nonZero >= 2 && !isPreset][step];
  const patch = sel ?? scan;

  const color = (v: number) => {
    const t = Math.min(1, Math.abs(v) / maxAbs);
    if (v > 0) return `rgba(22,198,138,${0.15 + 0.85 * t})`;
    if (v < 0) return `rgba(255,61,127,${0.15 + 0.85 * t})`;
    return "#fffdf8";
  };

  return (
    <LabFrame
      steps={STEPS}
      index={step}
      goalMet={goalMet}
      onNext={() => setStep((s) => s + 1)}
      onBack={() => setStep((s) => Math.max(0, s - 1))}
      onComplete={onComplete}
      status={step === 0 ? `${painted} pixels painted` : step === 1 ? `${inspected.size} of 3 inspected` : undefined}
    >
      <div className="viz">
        <div className="grid" style={{ alignItems: "start", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))" }}>
          <div>
            <p style={{ margin: "0 0 6px", fontWeight: 800 }}>Image ({N}×{N})</p>
            <svg
              viewBox={`0 0 ${N * CELL} ${N * CELL}`}
              style={{ maxWidth: 360, cursor: step === 0 || step === 3 ? "crosshair" : "default" }}
              role="img"
              aria-label={`Pixel grid, ${usable.flat().filter((v) => v).length} bright pixels`}
              onPointerUp={() => (paintVal.current = null)}
              onPointerLeave={() => (paintVal.current = null)}
            >
              {usable.map((row, r) =>
                row.map((v, c) => (
                  <g key={`${r}-${c}`}>
                    <rect
                      x={c * CELL}
                      y={r * CELL}
                      width={CELL}
                      height={CELL}
                      fill={v ? "#16131a" : "#fffdf8"}
                      stroke="#16131a33"
                      onPointerDown={(e) => {
                        (e.target as Element).releasePointerCapture?.(e.pointerId);
                        paint(r, c, true);
                      }}
                      onPointerEnter={() => paint(r, c, false)}
                    />
                    {showNums && (
                      <text x={c * CELL + CELL / 2} y={r * CELL + CELL / 2 + 6} textAnchor="middle" fontSize={16} fontWeight={700} fill={v ? "#ffd23f" : "#16131a88"} pointerEvents="none">
                        {v}
                      </text>
                    )}
                  </g>
                )),
              )}
              {patch && step > 0 && (
                <rect x={patch[1] * CELL} y={patch[0] * CELL} width={K * CELL} height={K * CELL} fill="none" stroke="#2d5bff" strokeWidth={5} rx={4} pointerEvents="none" />
              )}
            </svg>
            <div className="row" style={{ marginTop: 8 }}>
              <label className="toggle-row" style={{ gap: 10 }}>
                <input type="checkbox" className="switch" checked={showNums} onChange={(e) => setShowNums(e.target.checked)} /> Show numbers
              </label>
              {(step === 0 || step === 3) && (
                <button type="button" className="btn btn-sm" onClick={() => setDrawing(empty())}>Clear</button>
              )}
            </div>
          </div>

          {step > 0 && (
            <div>
              <p style={{ margin: "0 0 6px", fontWeight: 800 }}>
                Filter: {step === 3 ? "your own" : FILTERS[filter].name}
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 56px)", gap: 6, marginBottom: 12 }}>
                {k.map((row, i) =>
                  row.map((v, j) =>
                    step === 3 ? (
                      <button
                        key={`${i}${j}`}
                        type="button"
                        className="btn btn-sm"
                        style={{ fontFamily: "var(--font-mono)", fontSize: "1.2rem", ["--btn-bg" as string]: v > 0 ? "var(--mint-soft)" : v < 0 ? "var(--pink-soft)" : undefined }}
                        aria-label={`Weight row ${i + 1} column ${j + 1}: ${v}. Tap to change.`}
                        onClick={() => {
                          const cycle = [-1, 0, 1, 2];
                          const nv = cycle[(cycle.indexOf(v) + 1) % cycle.length];
                          setCustom((g) => g.map((r2, a) => r2.map((x, b) => (a === i && b === j ? nv : x))));
                          sound.kalimba(nv + 4);
                        }}
                      >
                        {fmt(v)}
                      </button>
                    ) : (
                      <span key={`${i}${j}`} className="stat" style={{ textAlign: "center", fontFamily: "var(--font-mono)", fontSize: "1.2rem", padding: "8px 0", background: v > 0 ? "var(--mint-soft)" : v < 0 ? "var(--pink-soft)" : undefined }}>
                        {fmt(v)}
                      </span>
                    ),
                  ),
                )}
              </div>
              {(step === 1 || step === 2) && (
                <div className="row" style={{ marginBottom: 10 }}>
                  {Object.entries(FILTERS).map(([id, f]) => (
                    <button
                      key={id}
                      type="button"
                      className="btn btn-sm"
                      aria-pressed={filter === id}
                      style={filter === id ? { ["--btn-bg" as string]: "var(--yellow)" } : undefined}
                      onClick={() => { setFilter(id); setTried((t) => new Set(t).add(id)); setSel(null); }}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              )}
              <p style={{ margin: "0 0 6px", fontWeight: 800 }}>Output ({M}×{M}): tap a square</p>
              <svg viewBox={`0 0 ${M * CELL} ${M * CELL}`} style={{ maxWidth: 340 }} role="img" aria-label="Filter output heat map">
                {out.map((row, r) =>
                  row.map((v, c) => {
                    const on = patch && patch[0] === r && patch[1] === c;
                    return (
                      <g key={`${r}-${c}`} onClick={() => inspect(r, c)} style={{ cursor: "pointer" }}>
                        <rect x={c * CELL} y={r * CELL} width={CELL} height={CELL} fill={color(v)} stroke={on ? "#2d5bff" : "#16131a33"} strokeWidth={on ? 4 : 1} />
                        <text x={c * CELL + CELL / 2} y={r * CELL + CELL / 2 + 5} textAnchor="middle" fontSize={13} fontWeight={700} pointerEvents="none">
                          {v !== 0 || showNums ? fmt(v) : ""}
                        </text>
                      </g>
                    );
                  }),
                )}
              </svg>
              <div className="row" style={{ marginTop: 8 }}>
                <button type="button" className="btn btn-sm btn-pink" onClick={playScan}>▶ Play the scan</button>
                <span className="muted" style={{ fontSize: "0.9rem" }}>green = positive, pink = negative</span>
              </div>
            </div>
          )}
        </div>

        {sel && step > 0 && (
          <div className="equation" style={{ marginTop: 14, whiteSpace: "normal" }} aria-live="polite">
            output[{sel[0]}][{sel[1]}] ={" "}
            {k.flatMap((row, i) => row.map((w, j) => ({ w, p: usable[sel[0] + i][sel[1] + j] })))
              .filter((t) => t.w !== 0)
              .map((t, n) => (
                <span key={n}>
                  {n > 0 ? " + " : ""}
                  <span className="v1">{t.p}</span>×<span className="v2">{fmt(t.w)}</span>
                </span>
              ))}{" "}
            = <span className="v4">{fmt(out[sel[0]][sel[1]])}</span>
            <span className="muted" style={{ color: "#bbb", display: "block", fontSize: "0.9rem" }}>(weights of 0 are skipped: anything × 0 = 0)</span>
          </div>
        )}

        {step === 2 && (
          <div style={{ marginTop: 14 }}>
            <p style={{ fontWeight: 800 }}>With the vertical-edge filter, which parts of the square light up?</p>
            <div className="options">
              {[
                { id: "sides", t: "The left and right sides" },
                { id: "tb", t: "The top and bottom" },
                { id: "all", t: "The whole square" },
                { id: "none", t: "Nothing at all" },
              ].map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`btn opt ${answer === o.id ? (o.id === "sides" ? "is-right" : "is-wrong") : ""}`}
                  onClick={() => { setAnswer(o.id); if (o.id === "sides") sound.correct(3); else sound.oops(); }}
                  data-sfx="none"
                >
                  {o.t}
                </button>
              ))}
            </div>
            {answer && answer !== "sides" && <p className="feedback try">Look at where the output is coloured with the vertical filter selected. Where does dark meet bright going left to right?</p>}
            {answer === "sides" && <p className="feedback good">Yes! Left side: dark → bright gives positive (green). Right side: bright → dark gives negative (pink). Inside the square everything is equal, so the output is 0.</p>}
          </div>
        )}
      </div>
    </LabFrame>
  );
}
