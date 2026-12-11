"use client";

/** Read-aloud and speech input using the browser's Web Speech API (free, no server). */

const SAY: [RegExp, string][] = [
  [/→/g, " then "],
  [/≈/g, " about "],
  [/×/g, " times "],
  [/÷/g, " divided by "],
  [/[−]/g, " minus "],
  [/·/g, " times "],
  [/≤/g, " at most "],
  [/≥/g, " at least "],
  [/η/g, " eta "],
  [/Σ/g, " sum of "],
  [/₁/g, " 1"],
  [/₂/g, " 2"],
  [/²/g, " squared"],
  [/√/g, " square root of "],
  [/[|*_#`]/g, " "],
];

export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang === "en-IN") ??
    voices.find((v) => v.lang === "en-GB" && /female|libby|sonia|google/i.test(v.name)) ??
    voices.find((v) => v.lang === "en-GB") ??
    voices.find((v) => v.lang === "en-US") ??
    voices.find((v) => v.lang.startsWith("en"))
  );
}

export function speak(text: string, rate = 1): boolean {
  if (!canSpeak()) return false;
  let clean = text;
  for (const [re, rep] of SAY) clean = clean.replace(re, rep);
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(clean.replace(/\s+/g, " ").trim());
  const v = pickVoice();
  if (v) u.voice = v;
  u.lang = v?.lang ?? "en-IN";
  u.rate = rate;
  u.pitch = 1.05;
  window.speechSynthesis.speak(u);
  return true;
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel();
}

type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export const canListen = () =>
  typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

/** Listen for one sentence. Returns a stop function, or null when the browser can't. */
export function listenOnce(onText: (text: string) => void, onEnd: () => void): (() => void) | null {
  if (!canListen()) return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition!;
  const r = new Ctor();
  r.lang = "en-IN";
  r.interimResults = false;
  r.maxAlternatives = 1;
  r.onresult = (e) => onText(e.results[0][0].transcript);
  r.onend = onEnd;
  r.onerror = onEnd;
  r.start();
  return () => r.stop();
}
