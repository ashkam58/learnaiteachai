"use client";

import { useEffect } from "react";
import { useProgress } from "@/lib/store";
import { configureAudio, preloadAudio, sound, unlockAudio } from "@/lib/audio";

/**
 * Connects saved sound settings to the audio engine, loads Tone.js when the page is idle,
 * starts audio on the first tap (autoplay rules), and gives every button a wooden click.
 */
export function AudioBridge() {
  const music = useProgress((s) => s.settings.music);
  const sfx = useProgress((s) => s.settings.sfx);
  const volume = useProgress((s) => s.settings.volume);

  useEffect(() => {
    preloadAudio();
    const unlock = () => void unlockAudio();
    const click = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest(".btn, .tile, .link-card");
      if (el && !el.closest("[data-sfx='none']")) sound.click();
    };
    window.addEventListener("pointerdown", unlock, { capture: true });
    window.addEventListener("keydown", unlock, { capture: true });
    window.addEventListener("pointerdown", click);
    return () => {
      window.removeEventListener("pointerdown", unlock, { capture: true });
      window.removeEventListener("keydown", unlock, { capture: true });
      window.removeEventListener("pointerdown", click);
    };
  }, []);

  useEffect(() => {
    // Wait for the persisted settings before starting music, so a muted learner stays muted.
    const apply = () => configureAudio({ music, sfx, volume });
    if (useProgress.persist.hasHydrated()) apply();
    else return useProgress.persist.onFinishHydration(apply);
  }, [music, sfx, volume]);

  return null;
}
