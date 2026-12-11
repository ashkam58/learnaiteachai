"use client";

/**
 * The musical layer. Tone.js is loaded lazily (after the page is idle) so it never slows the
 * first paint, and sound only starts after the learner's first tap (browser autoplay rules).
 *
 * Every sound has a job:
 *  - click / snap / pop: tactile feedback for buttons, drops and chips
 *  - note(v): sonification, maps a 0..1 value to the pentatonic scale
 *  - correct(streak): ascending pentatonic phrase that climbs with the streak
 *  - oops(): a soft woodblock, never a buzzer
 *  - levelUp(): Rhodes chord + kalimba run
 *  - the groove: quiet 84 BPM half-time beat with Rhodes chords and a kalimba sprinkle
 */
import type * as ToneType from "tone";

type ToneNS = typeof ToneType;

const SCALE = ["C4", "D4", "E4", "G4", "A4", "C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6"];
const CHORDS = [
  ["C3", "G3", "B3", "E4"],
  ["A2", "E3", "G3", "C4"],
  ["F2", "C3", "E3", "A3"],
  ["G2", "D3", "B3", "E4"],
];
const ROOTS = ["C2", "A1", "F1", "G1"];
const ARP = ["E5", "G5", "A5", "C6", "D6", "E5", "D5", "G5"];
const MUSIC_DB = -15;

interface Graph {
  T: ToneNS;
  sfxBus: ToneType.Volume;
  musicBus: ToneType.Volume;
  kalimba: ToneType.PolySynth<ToneType.FMSynth>;
  marimba: ToneType.PolySynth<ToneType.Synth>;
  wood: ToneType.MembraneSynth;
  pluck: ToneType.PluckSynth;
  bubble: ToneType.Synth;
  rhodes: ToneType.PolySynth<ToneType.FMSynth>;
  noise: ToneType.NoiseSynth;
  noiseFilter: ToneType.Filter;
  loops: ToneType.Loop[];
}

const state = { music: true, sfx: true, volume: 0.7, unlocked: false, musicRunning: false };
let graph: Graph | null = null;
let loading: Promise<Graph | null> | null = null;
let lastNote = 0;

function build(T: ToneNS): Graph {
  const reverb = new T.Reverb({ decay: 2.8, wet: 0.28 }).toDestination();
  const sfxBus = new T.Volume(-6).connect(reverb);
  const musicBus = new T.Volume(MUSIC_DB).connect(reverb);

  const kalimba = new T.PolySynth(T.FMSynth, {
    harmonicity: 3.01,
    modulationIndex: 2.2,
    oscillator: { type: "sine" },
    envelope: { attack: 0.002, decay: 0.9, sustain: 0, release: 0.5 },
    modulation: { type: "sine" },
    modulationEnvelope: { attack: 0.002, decay: 0.15, sustain: 0, release: 0.1 },
    volume: -8,
  }).connect(sfxBus);

  const marimba = new T.PolySynth(T.Synth, {
    oscillator: { type: "triangle" },
    envelope: { attack: 0.001, decay: 0.35, sustain: 0, release: 0.2 },
    volume: -10,
  }).connect(sfxBus);

  const wood = new T.MembraneSynth({
    pitchDecay: 0.008,
    octaves: 2,
    envelope: { attack: 0.001, decay: 0.07, sustain: 0, release: 0.02 },
    volume: -10,
  }).connect(sfxBus);

  const pluck = new T.PluckSynth({ attackNoise: 1.2, dampening: 3800, resonance: 0.86, volume: -6 }).connect(sfxBus);

  const bubble = new T.Synth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.001, decay: 0.09, sustain: 0, release: 0.03 },
    volume: -12,
  }).connect(sfxBus);

  const rhodes = new T.PolySynth(T.FMSynth, {
    harmonicity: 1,
    modulationIndex: 3.5,
    oscillator: { type: "sine" },
    envelope: { attack: 0.01, decay: 1.4, sustain: 0.2, release: 1.6 },
    modulation: { type: "sine" },
    modulationEnvelope: { attack: 0.01, decay: 0.6, sustain: 0.1, release: 0.8 },
    volume: -14,
  }).connect(sfxBus);

  const noiseFilter = new T.Filter(1200, "bandpass").connect(sfxBus);
  const noise = new T.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.05, decay: 0.35, sustain: 0 }, volume: -20 }).connect(noiseFilter);

  // ---- the groove ----
  const kick = new T.MembraneSynth({ pitchDecay: 0.04, octaves: 5, envelope: { attack: 0.001, decay: 0.32, sustain: 0 }, volume: -10 }).connect(musicBus);
  const hatFilter = new T.Filter(7000, "highpass").connect(musicBus);
  const hat = new T.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.04, sustain: 0 }, volume: -26 }).connect(hatFilter);
  const pad = new T.PolySynth(T.FMSynth, {
    harmonicity: 1,
    modulationIndex: 2,
    envelope: { attack: 0.6, decay: 1.5, sustain: 0.5, release: 2.5 },
    volume: -20,
  }).connect(musicBus);
  const bass = new T.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.02, decay: 0.5, sustain: 0.4, release: 0.6 },
    filterEnvelope: { attack: 0.01, decay: 0.2, sustain: 0.3, baseFrequency: 120, octaves: 1.5 },
    volume: -14,
  }).connect(musicBus);
  const sprinkle = new T.PolySynth(T.FMSynth, {
    harmonicity: 3.01,
    modulationIndex: 1.6,
    envelope: { attack: 0.002, decay: 0.7, sustain: 0, release: 0.4 },
    volume: -22,
  }).connect(musicBus);

  const transport = T.getTransport();
  transport.bpm.value = 84;
  let bar = 0;
  let eighth = 0;
  const loops = [
    new T.Loop((time) => {
      const i = bar % CHORDS.length;
      pad.triggerAttackRelease(CHORDS[i], "1m", time, 0.5);
      bass.triggerAttackRelease(ROOTS[i], "2n", time, 0.6);
      bar++;
    }, "1m"),
    new T.Loop((time) => {
      const beat = eighth % 8;
      if (beat === 0 || beat === 5) kick.triggerAttackRelease("C1", "8n", time, beat === 0 ? 0.7 : 0.4);
      if (beat % 2 === 1) hat.triggerAttackRelease("32n", time, 0.5);
      if (Math.random() < 0.28) sprinkle.triggerAttackRelease(ARP[(eighth * 3 + bar) % ARP.length], "8n", time, 0.35);
      eighth++;
    }, "8n"),
  ];

  return { T, sfxBus, musicBus, kalimba, marimba, wood, pluck, bubble, rhodes, noise, noiseFilter, loops };
}

async function ensure(): Promise<Graph | null> {
  if (graph) return graph;
  if (typeof window === "undefined") return null;
  loading ??= import("tone")
    .then((T) => {
      graph = build(T);
      applyVolume();
      return graph;
    })
    .catch(() => null);
  return loading;
}

function applyVolume() {
  if (!graph) return;
  const dest = graph.T.getDestination();
  dest.mute = state.volume <= 0.001;
  dest.volume.value = 20 * Math.log10(Math.max(state.volume, 0.001));
}

function syncMusic() {
  if (!graph || !state.unlocked) return;
  const transport = graph.T.getTransport();
  if (state.music && !state.musicRunning) {
    graph.loops.forEach((l) => l.start(0));
    graph.musicBus.volume.value = -60;
    graph.musicBus.volume.rampTo(MUSIC_DB, 2.5);
    transport.start("+0.05");
    state.musicRunning = true;
  } else if (!state.music && state.musicRunning) {
    graph.musicBus.volume.rampTo(-60, 0.4);
    const g = graph;
    setTimeout(() => {
      if (!state.music) {
        g.T.getTransport().stop();
        g.loops.forEach((l) => l.stop());
      }
    }, 450);
    state.musicRunning = false;
  }
}

/** Start loading Tone.js without blocking anything. */
export function preloadAudio() {
  if (typeof window === "undefined") return;
  const go = () => void ensure();
  if ("requestIdleCallback" in window) (window as Window & { requestIdleCallback: (cb: () => void) => number }).requestIdleCallback(go);
  else setTimeout(go, 1200);
}

/** Call from a user gesture. Resumes the audio context and starts the groove if enabled. */
export async function unlockAudio() {
  const g = await ensure();
  if (!g) return;
  if (g.T.getContext().state !== "running") {
    try {
      await g.T.start();
    } catch {
      return;
    }
  }
  state.unlocked = true;
  syncMusic();
}

export function configureAudio(opts: { music: boolean; sfx: boolean; volume: number }) {
  state.music = opts.music;
  state.sfx = opts.sfx;
  state.volume = opts.volume;
  applyVolume();
  syncMusic();
}

function play(fn: (g: Graph, now: number) => void) {
  if (!state.sfx || !state.unlocked || !graph) return;
  try {
    fn(graph, graph.T.now());
  } catch {
    /* audio must never break the lesson */
  }
}

function duck() {
  if (!graph || !state.musicRunning) return;
  const v = graph.musicBus.volume;
  v.cancelScheduledValues(graph.T.now());
  v.rampTo(MUSIC_DB - 10, 0.05);
  v.rampTo(MUSIC_DB, 0.8, graph.T.now() + 0.6);
}

export const sound = {
  click: () => play((g, t) => g.wood.triggerAttackRelease("G4", "32n", t, 0.5)),
  snap: () => play((g, t) => g.pluck.triggerAttackRelease("C5", "16n", t)),
  pop: () =>
    play((g, t) => {
      g.bubble.triggerAttackRelease(420, 0.08, t);
      g.bubble.frequency.exponentialRampToValueAtTime(1100, t + 0.07);
    }),
  /** Sonify a value in 0..1 on the pentatonic scale (throttled for sliders). */
  note: (v: number, velocity = 0.5) =>
    play((g, t) => {
      if (t - lastNote < 0.06) return;
      lastNote = t;
      const i = Math.max(0, Math.min(SCALE.length - 1, Math.round(v * (SCALE.length - 1))));
      g.marimba.triggerAttackRelease(SCALE[i], "16n", t, velocity);
    }),
  /** Play scale degree i on the kalimba. */
  kalimba: (i: number, velocity = 0.6) =>
    play((g, t) => g.kalimba.triggerAttackRelease(SCALE[((i % SCALE.length) + SCALE.length) % SCALE.length], "8n", t, velocity)),
  correct: (streak = 1) =>
    play((g, t) => {
      duck();
      const start = Math.min(streak - 1, 6);
      const len = Math.min(2 + streak, 5);
      for (let k = 0; k < len; k++) g.kalimba.triggerAttackRelease(SCALE[Math.min(start + k * 1, SCALE.length - 1)], "16n", t + k * 0.075, 0.65);
    }),
  oops: () =>
    play((g, t) => {
      g.wood.triggerAttackRelease("E3", "32n", t, 0.45);
      g.wood.triggerAttackRelease("C3", "32n", t + 0.12, 0.35);
    }),
  levelUp: () =>
    play((g, t) => {
      duck();
      g.rhodes.triggerAttackRelease(["C4", "E4", "G4", "B4", "D5"], "2n", t, 0.6);
      ["C5", "E5", "G5", "A5", "C6", "E6"].forEach((n, k) => g.kalimba.triggerAttackRelease(n, "16n", t + 0.12 + k * 0.07, 0.6));
    }),
  whoosh: () =>
    play((g, t) => {
      g.noiseFilter.frequency.setValueAtTime(400, t);
      g.noiseFilter.frequency.exponentialRampToValueAtTime(3200, t + 0.3);
      g.noise.triggerAttackRelease(0.3, t);
    }),
  chord: (i: number) => play((g, t) => g.rhodes.triggerAttackRelease(CHORDS[((i % 4) + 4) % 4].map((n) => n.replace(/\d/, (d) => String(Number(d) + 1))), "4n", t, 0.45)),
};
