"use client";

import { useProgress } from "./store";

/**
 * Anonymous learning analytics. Small events ("part started", "card right first time", "quiz 80%")
 * are batched and sent with a random device id made here, so teachers can see which parts people
 * finish and which questions trip them up. Never sent: names, emails, anything the learner typed.
 * Nothing is sent when the browser asks not to be tracked (Global Privacy Control or Do Not Track),
 * or when a parent switches it off on /dashboard.
 */
export type TrackEvent =
  | { k: "part_start"; i: string; p: string }
  | { k: "card"; i: string; p: string; c: string; ok: 0 | 1; t: number; r: "learn" | "check" }
  | { k: "part_done"; i: string; p: string; s: number; r: "check" | "testout" }
  | { k: "answer"; i: string; c: string; ok: 0 | 1; t: number; r: string }
  | { k: "quiz_done"; i: string; s: number }
  | { k: "exercise"; i: string; ok: 0 | 1; t: number };

const DEVICE_KEY = "learnfun-device";
let queue: TrackEvent[] = [];
let timer: number | undefined;
let wired = false;

export function trackingAllowed(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.globalPrivacyControl === true || nav.doNotTrack === "1") return false;
  return useProgress.getState().settings.shareStats !== false;
}

function deviceId(): string {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id || !/^[a-z0-9-]{16,64}$/.test(id)) {
      id = (crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`).toLowerCase();
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return "no-storage-device-00";
  }
}

/** Forget this device's id (a fresh random one is made next time). */
export function resetDeviceId() {
  try {
    localStorage.removeItem(DEVICE_KEY);
  } catch {
    /* private mode */
  }
}

function send(batch: TrackEvent[], beacon: boolean) {
  const body = JSON.stringify({ d: deviceId(), e: batch });
  if (beacon && navigator.sendBeacon?.("/api/events", new Blob([body], { type: "application/json" }))) return;
  fetch("/api/events", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true, credentials: "same-origin" }).catch(() => {
    /* offline: these few counts are simply lost */
  });
}

function flush(beacon = false) {
  window.clearTimeout(timer);
  timer = undefined;
  while (queue.length) send(queue.splice(0, 30), beacon);
}

export function track(e: TrackEvent) {
  if (!trackingAllowed()) return;
  if (!wired) {
    wired = true;
    document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flush(true));
    window.addEventListener("pagehide", () => flush(true));
  }
  queue.push(e);
  if (queue.length >= 25) flush();
  else timer ??= window.setTimeout(() => flush(), 5000);
}

/** "lesson:slug" stays as it is; a lab slug becomes "lab:slug". */
export const itemOf = (lab: string) => (lab.startsWith("lesson:") ? lab : `lab:${lab}`);
