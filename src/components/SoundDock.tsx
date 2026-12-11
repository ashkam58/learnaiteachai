"use client";

import { useEffect, useRef, useState } from "react";
import { useProgress } from "@/lib/store";
import { unlockAudio, sound } from "@/lib/audio";
import { canSpeak, stopSpeaking } from "@/lib/voice";
import { IconMute, IconSliders, IconSound } from "./Icons";

/** Instant mute (also the M key) plus a small panel for music, effects, narration and volume. */
export function SoundDock() {
  const settings = useProgress((s) => s.settings);
  const setSettings = useProgress((s) => s.setSettings);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const popRef = useRef<HTMLDivElement>(null);
  const last = useRef({ music: true, sfx: true });

  useEffect(() => setMounted(true), []);

  const muted = mounted && !settings.music && !settings.sfx;

  const toggleMute = () => {
    if (muted) {
      setSettings({ music: last.current.music || !last.current.sfx, sfx: true });
      void unlockAudio();
    } else {
      last.current = { music: settings.music, sfx: settings.sfx };
      setSettings({ music: false, sfx: false });
      stopSpeaking();
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "m" || e.key === "M") toggleMute();
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!popRef.current?.parentElement?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [open]);

  return (
    <div className="sound-dock">
      <button
        type="button"
        className="btn btn-icon btn-flat"
        aria-label={muted ? "Turn sound on (M)" : "Mute all sound (M)"}
        title={muted ? "Sound on (M)" : "Mute (M)"}
        onClick={toggleMute}
        data-sfx="none"
      >
        {muted ? <IconMute /> : <IconSound />}
      </button>
      <button
        type="button"
        className="btn btn-icon btn-flat"
        aria-label="Sound settings"
        aria-expanded={open}
        aria-controls="sound-panel"
        onClick={() => setOpen((o) => !o)}
      >
        <IconSliders />
      </button>
      {open && (
        <div id="sound-panel" ref={popRef} className="panel sound-pop" role="group" aria-label="Sound settings">
          <label className="toggle-row">
            Music groove
            <input
              type="checkbox"
              className="switch"
              checked={settings.music}
              onChange={(e) => {
                setSettings({ music: e.target.checked });
                void unlockAudio();
              }}
            />
          </label>
          <label className="toggle-row">
            Sound effects
            <input
              type="checkbox"
              className="switch"
              checked={settings.sfx}
              onChange={(e) => {
                setSettings({ sfx: e.target.checked });
                if (e.target.checked) setTimeout(() => sound.kalimba(5), 30);
              }}
            />
          </label>
          <label className="toggle-row">
            Read steps aloud
            <input
              type="checkbox"
              className="switch"
              checked={settings.narrate}
              disabled={mounted && !canSpeak()}
              onChange={(e) => {
                setSettings({ narrate: e.target.checked });
                if (!e.target.checked) stopSpeaking();
              }}
            />
          </label>
          <div style={{ marginTop: 6 }}>
            <div className="slider-label">
              <span>Volume</span>
              <output>{Math.round(settings.volume * 100)}</output>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.volume}
              aria-label="Volume"
              onChange={(e) => setSettings({ volume: Number(e.target.value) })}
              onPointerUp={() => sound.note(settings.volume)}
            />
          </div>
          <p className="muted" style={{ fontSize: "0.85rem", margin: "6px 0 0" }}>
            Press <kbd>M</kbd> anywhere to mute. Everything works with sound off.
          </p>
        </div>
      )}
    </div>
  );
}
