"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { sound } from "@/lib/audio";
import { burst } from "@/lib/fx";
import { clipHalfPlane, lineInBox, toPath, type Pt } from "@/labs/plane";

const DOTS: { p: Pt; y: 0 | 1 }[] = [
  { p: [2, 3], y: 1 }, { p: [3.5, 1.5], y: 1 }, { p: [1, 4], y: 1 }, { p: [3, 3.8], y: 1 }, { p: [4, 3], y: 1 },
  { p: [-2, -1], y: 0 }, { p: [-3, 1], y: 0 }, { p: [-1, -3], y: 0 }, { p: [-3.5, -2.5], y: 0 }, { p: [0.5, -3.5], y: 0 },
];
const R = 5;
const S = 30;
const X = (x: number) => 160 + x * S;
const Y = (y: number) => 160 - y * S;
const BOX: Pt[] = [[-R, -R], [R, -R], [R, R], [-R, R]];

/** A live mini-lab in the hero: two knobs, one line, ten dots. Shows the product instead of describing it. */
export function HeroToy() {
  const [turn, setTurn] = useState(150);
  const [shift, setShift] = useState(2);
  const [won, setWon] = useState(false);
  const firstWin = useRef(true);

  const a = Math.cos((turn * Math.PI) / 180);
  const b = Math.sin((turn * Math.PI) / 180);
  const z = (p: Pt) => a * p[0] + b * p[1] + shift;
  const correct = DOTS.filter((d) => (z(d.p) > 0 ? 1 : 0) === d.y).length;

  useEffect(() => {
    if (correct === DOTS.length && !won) {
      setWon(true);
      if (firstWin.current) {
        firstWin.current = false;
        burst("ZAP!", "blue");
        sound.levelUp();
      }
    } else if (correct < DOTS.length && won) setWon(false);
  }, [correct, won]);

  const seg = lineInBox(a, b, shift, R);
  const pos = clipHalfPlane(BOX, a, b, shift);

  return (
    <div className="panel halftone" style={{ padding: 18 }}>
      <div className="row" style={{ justifyContent: "space-between", marginBottom: 6 }}>
        <strong style={{ fontSize: "1.1rem" }}>Try it: split the dots</strong>
        <span className="chip" style={{ background: won ? "var(--mint)" : "var(--yellow-soft)" }} aria-live="polite">
          {correct}/10 right
        </span>
      </div>
      <svg viewBox="0 0 320 320" role="img" aria-label={`A line splitting blue and pink dots. ${correct} of 10 on the correct side.`} style={{ width: "100%", maxHeight: 340 }}>
        <rect x={X(-R)} y={Y(R)} width={2 * R * S} height={2 * R * S} fill="#ffe1eb" rx={12} />
        <path d={toPath(pos, X, Y)} fill="#dfe7ff" />
        <line x1={X(0)} y1={Y(R)} x2={X(0)} y2={Y(-R)} stroke="#16131a22" strokeWidth={2} />
        <line x1={X(-R)} y1={Y(0)} x2={X(R)} y2={Y(0)} stroke="#16131a22" strokeWidth={2} />
        {seg && <line x1={X(seg[0][0])} y1={Y(seg[0][1])} x2={X(seg[1][0])} y2={Y(seg[1][1])} stroke="#2d5bff" strokeWidth={5} strokeLinecap="round" />}
        {DOTS.map((d, i) => {
          const ok = (z(d.p) > 0 ? 1 : 0) === d.y;
          return (
            <g key={i} transform={`translate(${X(d.p[0])}, ${Y(d.p[1])})`}>
              {d.y ? <circle r={10} fill="#2d5bff" stroke="#16131a" strokeWidth={3} /> : <rect x={-9} y={-9} width={18} height={18} rx={3} fill="#ff3d7f" stroke="#16131a" strokeWidth={3} />}
              {!ok && <circle r={15} fill="none" stroke="#16131a" strokeWidth={2} strokeDasharray="4 3" />}
            </g>
          );
        })}
      </svg>
      <label style={{ display: "block" }}>
        <span className="slider-label"><span>Turn the line</span><output>{turn}°</output></span>
        <input type="range" min={0} max={359} value={turn} aria-label="Turn the line" style={{ ["--thumb" as string]: "#9fb6ff" }} onChange={(e) => { setTurn(Number(e.target.value)); sound.note(correct / 10, 0.35); }} />
      </label>
      <label style={{ display: "block" }}>
        <span className="slider-label"><span>Slide the line</span><output>{shift.toFixed(1)}</output></span>
        <input type="range" min={-4} max={4} step={0.1} value={shift} aria-label="Slide the line" style={{ ["--thumb" as string]: "var(--yellow)" }} onChange={(e) => { setShift(Number(e.target.value)); sound.note(correct / 10, 0.35); }} />
      </label>
      <p style={{ margin: "8px 0 0", fontWeight: 700 }} aria-live="polite">
        {won ? (
          <>
            You just set the weights and bias of a neuron.{" "}
            <Link href="/learn/build-a-neuron">Build a real one →</Link>
          </>
        ) : (
          "Blue circles in the blue zone, pink squares outside it. Listen to the notes climb."
        )}
      </p>
    </div>
  );
}
