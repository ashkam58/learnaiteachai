"use client";

/** Tiny event bus for comic sound-effect bursts and confetti, rendered once by <FxLayer/>. */
export type BurstTone = "blue" | "pink" | "yellow" | "mint";
export interface FxDetail {
  kind: "burst" | "confetti";
  word?: string;
  tone?: BurstTone;
}

const EVENT = "lf-fx";

export function burst(word: string, tone: BurstTone = "yellow") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<FxDetail>(EVENT, { detail: { kind: "burst", word, tone } }));
}

export function confetti() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<FxDetail>(EVENT, { detail: { kind: "confetti" } }));
}

export function onFx(cb: (d: FxDetail) => void): () => void {
  const h = (e: Event) => cb((e as CustomEvent<FxDetail>).detail);
  window.addEventListener(EVENT, h);
  return () => window.removeEventListener(EVENT, h);
}

const PRAISE = ["ZAP!", "POP!", "NICE!", "BOOM!", "YES!", "WHOA!", "KAPOW!"];
export const praiseWord = (streak: number) => PRAISE[streak % PRAISE.length];
