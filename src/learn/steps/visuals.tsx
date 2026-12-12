"use client";

import { useRef, type PointerEvent as RPointerEvent } from "react";
import { branchTaken, pyRange, RANGE_STEP_MAX, type VisualState } from "@/content/steps/logic";
import type { TraceFrame, Visual } from "@/content/steps/types";

export function initialState(v: Visual): VisualState {
  if (v.kind === "dots") return { kind: "dots", n: v.n, d: v.d };
  if (v.kind === "slice") return { kind: "slice", start: v.start, stop: v.stop, text: v.text };
  if (v.kind === "range") return { kind: "range", start: v.start, stop: v.stop, step: v.step };
  return { kind: "branch", value: v.value, branch: branchTaken(v.branches, v.value) };
}

function Slider({ label, value, min, max, onChange, disabled }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void; disabled?: boolean }) {
  return (
    <label className="sv-slider">
      <span>
        {label} <b>{value}</b>
      </span>
      <input type="range" min={min} max={max} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

/* ---------- // and % as sharing sweets ---------- */

function DotsViz({ v, s, set }: { v: Extract<Visual, { kind: "dots" }>; s: Extract<VisualState, { kind: "dots" }>; set: (s: VisualState) => void }) {
  const q = Math.floor(s.n / s.d);
  const r = s.n % s.d;
  return (
    <div className="sv sv-dots">
      <div className="sv-controls">
        {!v.lockN && <Slider label="sweets n =" value={s.n} min={1} max={v.maxN ?? 30} onChange={(n) => set({ ...s, n })} />}
        {!v.lockD && <Slider label="friends d =" value={s.d} min={1} max={v.maxD ?? 9} onChange={(d) => set({ ...s, d })} />}
      </div>
      <div className="dots-friends" aria-hidden>
        {Array.from({ length: s.d }, (_, f) => (
          <div key={f} className="dots-friend">
            <span className="dots-face">🙂</span>
            <div className="dots-pile">
              {Array.from({ length: q }, (_, i) => (
                <i key={i} className="dot" style={{ animationDelay: `${Math.min(i * 30 + f * 20, 600)}ms` }} />
              ))}
            </div>
          </div>
        ))}
        <div className={`dots-friend dots-left${r ? "" : " is-empty"}`}>
          <span className="dots-face">🫙</span>
          <div className="dots-pile">
            {Array.from({ length: r }, (_, i) => (
              <i key={i} className="dot dot-left" />
            ))}
          </div>
        </div>
      </div>
      <div className="sv-readout mono" aria-live="polite">
        <span>
          {s.n} // {s.d} = <b>{q}</b> <small>each</small>
        </span>
        <span>
          {s.n} % {s.d} = <b className="pinkish">{r}</b> <small>left over</small>
        </span>
        <span>
          {s.n} / {s.d} = <b>{Number.isInteger(s.n / s.d) ? `${s.n / s.d}.0` : String(Math.round((s.n / s.d) * 1000) / 1000)}</b>
        </span>
      </div>
    </div>
  );
}

/* ---------- slicing with numbered gaps ---------- */

function SliceViz({ v, s, set }: { v: Extract<Visual, { kind: "slice" }>; s: Extract<VisualState, { kind: "slice" }>; set: (s: VisualState) => void }) {
  const strip = useRef<HTMLDivElement>(null);
  const handle = useRef<"start" | "stop" | null>(null);
  const L = v.text.length;
  const gapAt = (clientX: number) => {
    const r = strip.current!.getBoundingClientRect();
    return Math.max(0, Math.min(L, Math.round(((clientX - r.left) / r.width) * L)));
  };
  const down = (e: RPointerEvent) => {
    const g = gapAt(e.clientX);
    handle.current = Math.abs(g - s.start) < Math.abs(g - s.stop) || (g < s.start) ? "start" : "stop";
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    set({ ...s, [handle.current]: g });
  };
  const move = (e: RPointerEvent) => {
    if (!handle.current) return;
    const g = gapAt(e.clientX);
    if (s[handle.current] !== g) set({ ...s, [handle.current]: g });
  };
  const up = () => (handle.current = null);
  const lo = Math.min(s.start, s.stop);
  const hi = Math.max(s.start, s.stop);
  const result = v.text.slice(s.start, s.stop);
  const pct = (g: number) => `${(g / L) * 100}%`;
  return (
    <div className="sv sv-slice">
      {/* the whole band (numbers, letters, negatives) is the grab area, so handles at the very edge are easy to catch */}
      <div className="slice-wrap" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div className="slice-gaps mono" aria-hidden>
          {Array.from({ length: L + 1 }, (_, g) => (
            <span key={g} style={{ left: pct(g) }} className={g === s.start || g === s.stop ? "on" : ""}>
              {g}
            </span>
          ))}
        </div>
        <div ref={strip} className="slice-strip" style={{ gridTemplateColumns: `repeat(${L}, 1fr)` }}>
          {v.text.split("").map((ch, i) => (
            <span key={i} className={`slice-cell mono${i >= lo && i < hi && s.start <= s.stop ? " is-in" : ""}`}>
              {ch}
            </span>
          ))}
          <i className="slice-handle h-start" style={{ left: pct(s.start) }} aria-hidden />
          <i className="slice-handle h-stop" style={{ left: pct(s.stop) }} aria-hidden />
        </div>
        <div className="slice-neg mono" aria-hidden style={{ gridTemplateColumns: `repeat(${L}, 1fr)` }}>
          {v.text.split("").map((_, i) => (
            <span key={i}>{i - L}</span>
          ))}
        </div>
      </div>
      <div className="sv-controls">
        <Slider label="start =" value={s.start} min={0} max={L} onChange={(start) => set({ ...s, start })} />
        <Slider label="stop =" value={s.stop} min={0} max={L} onChange={(stop) => set({ ...s, stop })} />
      </div>
      <div className="sv-readout mono" aria-live="polite">
        <span>
          {v.name ?? "s"}[{s.start}:{s.stop}] → <b>{JSON.stringify(result).replace(/^"|"$/g, "'")}</b>
        </span>
      </div>
      <p className="sv-tip">Drag along the letters, or use the sliders. Gap numbers are on top; negative indexes for single characters are underneath.</p>
    </div>
  );
}

/* ---------- range as hops on a number line ---------- */

function RangeViz({ v, s, set }: { v: Extract<Visual, { kind: "range" }>; s: Extract<VisualState, { kind: "range" }>; set: (s: VisualState) => void }) {
  const max = v.max ?? 12;
  const xs = pyRange(s.start, s.stop, s.step);
  const W = 640;
  const pad = 26;
  const X = (n: number) => pad + (n / max) * (W - pad * 2);
  const key = `${s.start}-${s.stop}-${s.step}`;
  return (
    <div className="sv sv-range">
      <div className="sv-controls">
        <Slider label="start =" value={s.start} min={0} max={max} onChange={(start) => set({ ...s, start })} />
        <Slider label="stop =" value={s.stop} min={0} max={max} onChange={(stop) => set({ ...s, stop })} />
        <Slider label="step =" value={s.step} min={1} max={RANGE_STEP_MAX} onChange={(step) => set({ ...s, step })} />
      </div>
      <svg viewBox={`0 0 ${W} 120`} className="range-svg" role="img" aria-label={`range(${s.start}, ${s.stop}, ${s.step}) gives ${xs.join(", ") || "nothing"}`}>
        <line x1={pad} x2={W - pad} y1={86} y2={86} className="rl-axis" />
        {Array.from({ length: max + 1 }, (_, n) => (
          <g key={n}>
            <line x1={X(n)} x2={X(n)} y1={80} y2={92} className="rl-tick" />
            <text x={X(n)} y={112} className="rl-num">
              {n}
            </text>
          </g>
        ))}
        <g key={key}>
          {xs.slice(1).map((x, i) => {
            const a = X(xs[i]);
            const b = X(x);
            const h = Math.min(60, 18 + (b - a) * 0.35);
            return <path key={i} d={`M${a},80 Q${(a + b) / 2},${80 - h} ${b},80`} className="rl-hop" style={{ animationDelay: `${i * 140}ms` }} />;
          })}
          {xs.map((x, i) => (
            <circle key={x} cx={X(x)} cy={86} r={9} className="rl-dot" style={{ animationDelay: `${i * 140}ms` }} />
          ))}
        </g>
        {s.stop <= max && (
          <g className="rl-stop">
            <line x1={X(s.stop)} x2={X(s.stop)} y1={44} y2={96} />
            <text x={X(s.stop)} y={38}>
              stop
            </text>
          </g>
        )}
      </svg>
      <div className="sv-readout mono" aria-live="polite">
        <span>
          list(range({s.start}, {s.stop}, {s.step})) → <b>[{xs.join(", ")}]</b>
        </span>
      </div>
    </div>
  );
}

/* ---------- a value flowing through if / elif / else ---------- */

function BranchViz({ v, s, set }: { v: Extract<Visual, { kind: "branch" }>; s: Extract<VisualState, { kind: "branch" }>; set: (s: VisualState) => void }) {
  const taken = branchTaken(v.branches, s.value);
  return (
    <div className="sv sv-branch">
      <div className="sv-controls">
        <Slider label={`${v.name} =`} value={s.value} min={v.min} max={v.max} onChange={(value) => set({ kind: "branch", value, branch: branchTaken(v.branches, value) })} />
      </div>
      <div className="branch-code mono">
        <div className="branch-line is-set">
          {v.name} = <b>{s.value}</b>
        </div>
        {v.branches.map((b, i) => {
          const head = b.op === undefined ? "else:" : `${i === 0 ? "if" : "elif"} ${v.name} ${b.op} ${b.n}:`;
          const tested = i <= taken && b.op !== undefined;
          const result = i === taken ? "true" : "false";
          return (
            <div key={i} className={`branch-block${i === taken ? " is-taken" : i > taken ? " is-skipped" : ""}`}>
              <div className="branch-line">
                <span>{head}</span>
                {tested && <span className={`branch-mark ${result}`}>{result === "true" ? "✓ True" : "✗ False"}</span>}
                {b.op === undefined && i === taken && <span className="branch-mark true">runs</span>}
              </div>
              <div className="branch-line branch-body">
                {i === taken && <span className="branch-ball" aria-hidden>▶</span>}
                {b.body}
              </div>
            </div>
          );
        })}
      </div>
      <p className="sv-tip">Green ticks are conditions Python checked and found true; grey crosses were false. Faded lines are never even looked at.</p>
    </div>
  );
}

export function VisualView({ visual, state, onChange }: { visual: Visual; state: VisualState; onChange: (s: VisualState) => void }) {
  if (visual.kind === "dots" && state.kind === "dots") return <DotsViz v={visual} s={state} set={onChange} />;
  if (visual.kind === "slice" && state.kind === "slice") return <SliceViz v={visual} s={state} set={onChange} />;
  if (visual.kind === "range" && state.kind === "range") return <RangeViz v={visual} s={state} set={onChange} />;
  if (visual.kind === "branch" && state.kind === "branch") return <BranchViz v={visual} s={state} set={onChange} />;
  return null;
}

/* ---------- names pointing at values (memory diagram) ---------- */

const ROW = 58;

/** Each name is a tag with an arrow to its value. Values nobody points at fade out: Python frees them. */
export function NamesViz({ frames, at, hide }: { frames: TraceFrame[]; at: number; hide?: string }) {
  const seen: string[] = [];
  const names: string[] = [];
  for (let i = 0; i <= at; i++)
    for (const [k, val] of Object.entries(frames[i].vars)) {
      if (!names.includes(k)) names.push(k);
      if (!seen.includes(val)) seen.push(val);
    }
  const cur = frames[at].vars;
  const used = new Set(Object.values(cur));
  const rows = Math.max(names.length, seen.length, 1);
  return (
    <div className="names-viz" style={{ height: rows * ROW + 16 }} aria-label="Which value each name points to">
      <span className="names-head" style={{ left: 0 }}>names</span>
      <span className="names-head" style={{ right: 0 }}>values</span>
      {names.map((n, i) => {
        const val = cur[n];
        const j = val === undefined ? -1 : seen.indexOf(val);
        const dy = (j - i) * ROW;
        const len = Math.sqrt(120 * 120 + dy * dy);
        const ang = (Math.atan2(dy, 120) * 180) / Math.PI;
        return (
          <div key={n}>
            <span className="name-tag mono" style={{ top: 24 + i * ROW }}>
              {n}
            </span>
            {j >= 0 && n !== hide && <i className="name-arrow" style={{ top: 24 + i * ROW + 19, width: len, transform: `rotate(${ang}deg)` }} />}
          </div>
        );
      })}
      {seen.map((val, j) => (
        <span key={val} className={`value-box mono${used.has(val) ? "" : " is-free"}`} style={{ top: 24 + j * ROW }}>
          {val}
          {!used.has(val) && <small>no name</small>}
        </span>
      ))}
    </div>
  );
}
