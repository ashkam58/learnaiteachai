"use client";

import { useRef, type PointerEvent as RPointerEvent } from "react";
import { appendWord, branchTaken, greedyText, nextOptions, pyRange, RANGE_STEP_MAX, thresholdStats, type VisualState } from "@/content/steps/logic";
export { initialState } from "@/content/steps/logic";
import type { TraceFrame, Visual } from "@/content/steps/types";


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

/* ---------- a one-rule model: slide the line, count the mistakes (per group) ---------- */

function ThresholdViz({ v, s, set }: { v: Extract<Visual, { kind: "threshold" }>; s: Extract<VisualState, { kind: "threshold" }>; set: (s: VisualState) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);
  const groups = v.groups?.length ? v.groups : [""];
  const st = thresholdStats(v, s.t);
  const W = 640;
  const pad = 30;
  const lane = 64;
  const H = groups.length * lane + 46;
  const X = (n: number) => pad + ((n - v.min) / (v.max - v.min)) * (W - pad * 2);
  const fromX = (clientX: number) => {
    const r = svg.current!.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * W;
    return Math.round(Math.max(v.min, Math.min(v.max, v.min + ((x - pad) / (W - pad * 2)) * (v.max - v.min))));
  };
  const move = (e: RPointerEvent) => {
    if (!dragging.current || v.locked) return;
    const t = fromX(e.clientX);
    if (t !== s.t) set({ kind: "threshold", t });
  };
  return (
    <div className="sv sv-threshold">
      {!v.locked && <Slider label={`rule: ${v.labels[1]} if ${v.feature} ≥`} value={s.t} min={v.min} max={v.max} onChange={(t) => set({ kind: "threshold", t })} />}
      <svg
        ref={svg}
        viewBox={`0 0 ${W} ${H}`}
        className="th-svg"
        role="img"
        aria-label={`Rule: ${v.labels[1]} if ${v.feature} is at least ${s.t}. ${st.total} mistakes.`}
        onPointerDown={(e) => {
          if (v.locked) return;
          dragging.current = true;
          (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
          set({ kind: "threshold", t: fromX(e.clientX) });
        }}
        onPointerMove={move}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        style={{ touchAction: v.locked ? "auto" : "none", cursor: v.locked ? "default" : "ew-resize" }}
      >
        <rect x={X(s.t)} y={4} width={Math.max(0, X(v.max) - X(s.t) + 10)} height={groups.length * lane} className="th-yes" />
        {groups.map((g, gi) => {
          const y = gi * lane + lane / 2 + 4;
          return (
            <g key={gi}>
              {g && (
                <text x={pad - 22} y={gi * lane + 16} className="th-lane">
                  {g}: {st.byGroup[gi]} wrong
                </text>
              )}
              <line x1={pad - 10} x2={W - pad + 10} y1={y} y2={y} className="th-axis" />
              {v.items.map((it, i) =>
                (it.g ?? 0) === gi ? (
                  <g key={i} transform={`translate(${X(it.v)}, ${y + ((i % 3) - 1) * 9})`}>
                    {st.wrong[i] && <circle r={13} className="th-wrong" />}
                    <circle r={8} className={it.y ? "th-pos" : "th-neg"} />
                  </g>
                ) : null,
              )}
            </g>
          );
        })}
        <g className="th-rule">
          <line x1={X(s.t)} x2={X(s.t)} y1={0} y2={groups.length * lane + 8} />
          <text x={X(s.t)} y={groups.length * lane + 26}>
            {v.feature} ≥ {s.t}
          </text>
        </g>
        <text x={pad - 10} y={H - 4} className="th-scale">{v.min}</text>
        <text x={W - pad + 10} y={H - 4} className="th-scale" textAnchor="end">{v.max}</text>
      </svg>
      <div className="sv-readout" aria-live="polite">
        <span className="th-key">
          <i className="th-dot th-pos" /> {v.labels[1]} <i className="th-dot th-neg" /> {v.labels[0]} <i className="th-dot th-wrong-key" /> model is wrong
        </span>
        <span>
          Mistakes: <b>{st.total}</b> of {v.items.length}
          {groups.length > 1 && <> ({groups.map((g, i) => `${g} ${st.byGroup[i]}`).join(", ")})</>}
        </span>
      </div>
      {!v.locked && <p className="sv-tip">Drag across the picture or use the slider. Everything in the shaded part is called “{v.labels[1]}”.</p>}
    </div>
  );
}

/* ---------- next-word prediction ---------- */

function NextWordViz({ v, s, set }: { v: Extract<Visual, { kind: "nextword" }>; s: Extract<VisualState, { kind: "nextword" }>; set: (s: VisualState) => void }) {
  const options = nextOptions(v, s.text);
  const playing = useRef(false);
  const autoplay = async () => {
    if (playing.current) return;
    playing.current = true;
    let text = v.start;
    set({ kind: "nextword", text });
    const end = greedyText(v);
    while (text !== end) {
      await new Promise((r) => setTimeout(r, 650));
      text = appendWord(text, nextOptions(v, text)[0].w);
      set({ kind: "nextword", text });
    }
    playing.current = false;
  };
  return (
    <div className="sv sv-nextword">
      <p className="nw-text" aria-live="polite">
        <span className="muted">{v.start}</span>
        {s.text.slice(v.start.length)}
        {options.length > 0 && <span className="nw-cursor" aria-hidden>▌</span>}
      </p>
      {options.length ? (
        <div className="nw-options" role="group" aria-label="Likely next words">
          {options.map((o) => (
            <button key={o.w} type="button" className="nw-opt" onClick={() => set({ kind: "nextword", text: appendWord(s.text, o.w) })}>
              <span className="nw-word">{o.w}</span>
              <span className="nw-bar" style={{ width: `${Math.round(o.p * 100)}%` }} aria-hidden />
              <span className="nw-p">{Math.round(o.p * 100)}%</span>
            </button>
          ))}
        </div>
      ) : (
        <p className="muted" style={{ margin: 0 }}>(end of the answer)</p>
      )}
      <div className="row" style={{ gap: 8 }}>
        <button type="button" className="btn btn-sm btn-blue" onClick={autoplay}>
          Always pick the most likely word
        </button>
        <button type="button" className="btn btn-sm btn-flat" onClick={() => set({ kind: "nextword", text: v.start })} disabled={s.text === v.start}>
          Start again
        </button>
      </div>
      <p className="sv-tip">The percentages are made up to show the idea; a real model weighs tens of thousands of possible next words.</p>
    </div>
  );
}

export function VisualView({ visual, state, onChange }: { visual: Visual; state: VisualState; onChange: (s: VisualState) => void }) {
  if (visual.kind === "threshold" && state.kind === "threshold") return <ThresholdViz v={visual} s={state} set={onChange} />;
  if (visual.kind === "nextword" && state.kind === "nextword") return <NextWordViz v={visual} s={state} set={onChange} />;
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
