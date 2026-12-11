"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Mascot } from "@/components/Mascot";
import { sound } from "@/lib/audio";
import { burst, confetti } from "@/lib/fx";

export const C = {
  blue: "#2d5bff",
  blueSoft: "#dfe7ff",
  pink: "#ff3d7f",
  pinkSoft: "#ffe1eb",
  yellow: "#ffd23f",
  yellowSoft: "#fff3c4",
  mint: "#16c68a",
  mintSoft: "#d6f7ea",
  ink: "#16131a",
  paper: "#fffdf8",
  grey: "#16131a22",
};

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const CANCEL = Symbol("cancel");

/** Run a cancellable animation script: pause(ms) throws when a newer run starts or the widget unmounts. */
export function useRunner() {
  const token = useRef(0);
  const [running, setRunning] = useState(false);
  useEffect(() => () => void token.current++, []);
  const run = useCallback(async (fn: (pause: (ms: number) => Promise<void>) => Promise<void>) => {
    const mine = ++token.current;
    setRunning(true);
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pause = async (ms: number) => {
      await wait(reduce ? Math.min(ms, 60) : ms);
      if (token.current !== mine) throw CANCEL;
    };
    try {
      await fn(pause);
    } catch (e) {
      if (e !== CANCEL) throw e;
    } finally {
      if (token.current === mine) setRunning(false);
    }
  }, []);
  const stop = useCallback(() => {
    token.current++;
    setRunning(false);
  }, []);
  return { run, stop, running };
}

/** Lets a widget report "challenge beaten" back to the lesson page (for XP). */
export const ChallengeContext = createContext<(() => void) | null>(null);

/** Celebrate once when a challenge is met. */
function useCelebrate(done: boolean) {
  const fired = useRef(false);
  const report = useContext(ChallengeContext);
  useEffect(() => {
    if (done && !fired.current) {
      fired.current = true;
      report?.();
      sound.levelUp();
      confetti();
      burst(["NAILED IT!", "BOOM!", "GENIUS!", "ZAP!"][Math.floor(Math.random() * 4)], "mint");
    }
  }, [done, report]);
}

export function WidgetFrame({
  title,
  say,
  goal,
  done,
  onReset,
  children,
}: {
  title: string;
  say: string;
  goal: string;
  done: boolean;
  onReset?: () => void;
  children: ReactNode;
}) {
  useCelebrate(done);
  return (
    <section className="panel widget" aria-label={`Interactive: ${title}`}>
      <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
        <div className="row" style={{ gap: 10 }}>
          <span className="chip chip-pink display" style={{ fontSize: "1.1rem", letterSpacing: "0.06em" }}>PLAY</span>
          <h3 style={{ margin: 0 }}>{title}</h3>
        </div>
        {onReset && (
          <button type="button" className="btn btn-sm" onClick={onReset}>
            ↺ Reset
          </button>
        )}
      </div>
      <div className="row" style={{ alignItems: "flex-end", flexWrap: "nowrap", marginBottom: 12 }}>
        <p className="bubble" style={{ flex: 1, margin: 0 }}>{say}</p>
        <span className="hide-mobile" aria-hidden>
          <Mascot mood={done ? "wow" : "think"} size={70} />
        </span>
      </div>
      <div className={`goal${done ? " met" : ""}`} role="status" aria-live="polite" style={{ marginBottom: 14 }}>
        <span className="tick" aria-hidden>{done ? "✓" : "★"}</span>
        <span>
          <strong>Challenge: </strong>
          {goal}
        </span>
      </div>
      <div className="widget-body">{children}</div>
    </section>
  );
}

export function Seg<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { v: T; label: ReactNode }[];
  onChange: (v: T) => void;
  label?: string;
}) {
  return (
    <div className="row" role="group" aria-label={label} style={{ gap: 6 }}>
      {label && <span style={{ fontWeight: 800 }}>{label}</span>}
      {options.map((o) => (
        <button
          key={String(o.v)}
          type="button"
          className="btn btn-sm"
          aria-pressed={value === o.v}
          style={value === o.v ? { ["--btn-bg" as string]: C.yellow } : undefined}
          onClick={() => {
            onChange(o.v);
            sound.pop();
          }}
          data-sfx="none"
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Stat({ label, value, tone }: { label: string; value: ReactNode; tone?: "good" | "bad" }) {
  return (
    <span className="stat" style={tone ? { background: tone === "good" ? C.mintSoft : C.pinkSoft } : undefined}>
      {label} <b>{value}</b>
    </span>
  );
}

export function Code({ children }: { children: ReactNode }) {
  return (
    <pre className="equation" style={{ margin: "10px 0 0", whiteSpace: "pre-wrap" }}>
      {children}
    </pre>
  );
}

export const fmt = (v: number, d = 2) => {
  const s = (Math.round(v * 10 ** d) / 10 ** d).toString();
  return s.startsWith("-") ? `−${s.slice(1)}` : s;
};

/** Ordinary least squares / ridge via normal equations, for small polynomial fits. */
export function solveLinear(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    const piv = M[c][c] || 1e-12;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c] / piv;
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return M.map((row, i) => row[n] / (row[i] || 1e-12));
}

export function polyFit(xs: number[], ys: number[], degree: number, ridge = 1e-6): number[] {
  const d = degree + 1;
  const A = Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => xs.reduce((s, x) => s + x ** (i + j), 0) + (i === j ? ridge : 0)));
  const b = Array.from({ length: d }, (_, i) => xs.reduce((s, x, k) => s + ys[k] * x ** i, 0));
  return solveLinear(A, b);
}

export const polyEval = (coef: number[], x: number) => coef.reduce((s, c, i) => s + c * x ** i, 0);

/** Pointer position inside an SVG viewBox. */
export function svgXY(svg: SVGSVGElement, e: { clientX: number; clientY: number }) {
  const pt = svg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  const m = svg.getScreenCTM();
  return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
}
