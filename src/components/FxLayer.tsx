"use client";

import { useEffect, useRef, useState } from "react";
import { onFx, type FxDetail } from "@/lib/fx";

const COLORS = ["#2d5bff", "#ff3d7f", "#ffd23f", "#16c68a", "#16131a"];
const TONES: Record<string, string> = { blue: "#9fb6ff", pink: "#ff9cbd", yellow: "#ffd23f", mint: "#7ff0c6" };

/** Comic bursts (POP!, ZAP!) and confetti, driven by the Web Animations API (no extra library). */
export function FxLayer() {
  const [bursts, setBursts] = useState<{ id: number; word: string; tone: string }[]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const idRef = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return onFx((d: FxDetail) => {
      if (d.kind === "burst" && d.word) {
        const id = ++idRef.current;
        setBursts((b) => [...b.slice(-2), { id, word: d.word!, tone: TONES[d.tone ?? "yellow"] }]);
        setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), reduce ? 700 : 1000);
      }
      if (d.kind === "confetti" && !reduce) runConfetti(canvas.current);
    });
  }, []);

  return (
    <>
      <canvas ref={canvas} className="confetti-canvas" aria-hidden />
      <div className="fx-layer" aria-live="polite">
        {bursts.map((b) => (
          <Burst key={b.id} word={b.word} tone={b.tone} />
        ))}
      </div>
    </>
  );
}

function Burst({ word, tone }: { word: string; tone: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.animate(
      [
        { transform: "scale(0.2) rotate(-24deg)", opacity: 0 },
        { transform: "scale(1.18) rotate(-6deg)", opacity: 1, offset: 0.25 },
        { transform: "scale(0.96) rotate(-9deg)", opacity: 1, offset: 0.4 },
        { transform: "scale(1) rotate(-8deg)", opacity: 1, offset: 0.75 },
        { transform: "scale(1.3) rotate(-8deg)", opacity: 0 },
      ],
      { duration: 950, easing: "cubic-bezier(.2,.9,.3,1.2)", fill: "forwards" },
    );
  }, []);
  return (
    <div ref={ref} className="sfx-burst" style={{ ["--burst" as string]: tone }}>
      {word}
    </div>
  );
}

function runConfetti(c: HTMLCanvasElement | null) {
  if (!c) return;
  const ctx = c.getContext("2d");
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = window.innerWidth * dpr;
  c.height = window.innerHeight * dpr;
  ctx.scale(dpr, dpr);
  const W = window.innerWidth;
  const parts = Array.from({ length: 90 }, () => ({
    x: W / 2 + (Math.random() - 0.5) * 120,
    y: window.innerHeight * 0.45,
    vx: (Math.random() - 0.5) * 14,
    vy: -Math.random() * 15 - 5,
    r: Math.random() * 6 + 5,
    a: Math.random() * Math.PI,
    va: (Math.random() - 0.5) * 0.4,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    square: Math.random() < 0.5,
  }));
  const start = performance.now();
  const tick = (now: number) => {
    const t = now - start;
    ctx.clearRect(0, 0, c.width, c.height);
    for (const p of parts) {
      p.vy += 0.42;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.a += p.va;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = "#16131a";
      ctx.lineWidth = 2;
      if (p.square) {
        ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.6);
        ctx.strokeRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.6);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.r / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    if (t < 1800) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, c.width, c.height);
  };
  requestAnimationFrame(tick);
}
