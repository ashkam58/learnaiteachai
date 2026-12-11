"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Mascot, type Mood } from "@/components/Mascot";
import { IconArrow, IconBack, IconSpeak } from "@/components/Icons";
import { useProgress } from "@/lib/store";
import { canSpeak, speak, stopSpeaking } from "@/lib/voice";
import { sound } from "@/lib/audio";
import { burst } from "@/lib/fx";

export interface LabStep {
  tag: "I do" | "We do" | "You do" | "Create" | "Boss";
  title: string;
  say: string;
  goal: string;
}

export interface LabProps {
  onComplete: () => void;
}

interface Props {
  steps: LabStep[];
  index: number;
  goalMet: boolean;
  onNext: () => void;
  onBack: () => void;
  onComplete: () => void;
  mood?: Mood;
  /** Extra line under the goal (live feedback, e.g. "7 of 10 correct"). */
  status?: ReactNode;
  children: ReactNode;
}

/** Shared layout for every lab: a speech bubble with the step, a goal, and the visual. */
export function LabFrame({ steps, index, goalMet, onNext, onBack, onComplete, mood, status, children }: Props) {
  const step = steps[index];
  const narrate = useProgress((s) => s.settings.narrate);
  const celebrated = useRef<number>(-1);
  const last = index === steps.length - 1;

  useEffect(() => {
    if (narrate) speak(`${step.title}. ${step.say}`);
    return () => stopSpeaking();
  }, [index, narrate, step.say, step.title]);

  useEffect(() => {
    if (goalMet && celebrated.current !== index) {
      celebrated.current = index;
      sound.correct(3);
      burst(["NICE!", "ZAP!", "YES!", "POP!", "BOOM!"][index % 5], "mint");
    }
  }, [goalMet, index]);

  return (
    <div className="lab-frame">
      <section className="lab-head" aria-label="Instructions">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <span className="step-tag">
            Step {index + 1} of {steps.length} · {step.tag}
          </span>
          <span className="phase-dots" aria-hidden>
            {steps.map((_, i) => (
              <span key={i} data-state={i < index ? "done" : i === index ? "now" : ""} style={{ padding: "2px 7px" }} />
            ))}
          </span>
        </div>
        <h2 style={{ margin: 0, fontSize: "clamp(1.5rem,2.6vw,2rem)" }}>{step.title}</h2>
        <div className="row" style={{ alignItems: "flex-end", flexWrap: "nowrap" }}>
          <div className="bubble step-say" style={{ flex: 1 }}>
            {step.say}
            {canSpeak() && (
              <button
                type="button"
                className="btn btn-sm btn-flat"
                style={{ marginTop: 6, paddingInline: 8 }}
                onClick={() => speak(`${step.title}. ${step.say}`)}
                data-sfx="none"
              >
                <IconSpeak size={20} /> Read to me
              </button>
            )}
          </div>
          <div className="lab-mascot" style={{ flex: "none" }} aria-hidden>
            <Mascot mood={mood ?? (goalMet ? "wow" : "think")} size={84} />
          </div>
        </div>
      </section>
      <div className="lab-main">{children}</div>
      <div className="lab-ctrl">
        <div className={`goal${goalMet ? " met" : ""}`} role="status" aria-live="polite">
          <span className="tick" aria-hidden>
            {goalMet ? "✓" : ""}
          </span>
          <span>
            <span className="sr-only">{goalMet ? "Goal reached: " : "Goal: "}</span>
            {step.goal}
            {status && <span style={{ display: "block", fontWeight: 600, marginTop: 4 }}>{status}</span>}
          </span>
        </div>
        <div className="row">
          <button type="button" className="btn btn-sm" onClick={onBack} disabled={index === 0} aria-label="Previous step">
            <IconBack size={20} />
          </button>
          <button
            type="button"
            className={`btn ${goalMet ? "btn-blue squash" : ""}`}
            style={{ flex: 1 }}
            onClick={last ? onComplete : onNext}
            disabled={!goalMet}
          >
            {last ? "On to practice" : "Next step"} <IconArrow size={20} />
          </button>
        </div>
        {!goalMet && (
          <button type="button" className="btn btn-sm btn-flat" onClick={last ? onComplete : onNext} style={{ justifySelf: "start" }}>
            Skip this step
          </button>
        )}
      </div>
    </div>
  );
}

/** Small helper: a labelled slider with a live value and sonification. */
export function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  color,
  disabled,
  format = (v: number) => String(Math.round(v * 100) / 100),
}: {
  label: ReactNode;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  color?: string;
  disabled?: boolean;
  format?: (v: number) => string;
}) {
  return (
    <label style={{ display: "block", opacity: disabled ? 0.45 : 1 }}>
      <span className="slider-label">
        <span>{label}</span>
        <output>{format(value)}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-label={typeof label === "string" ? label : undefined}
        style={color ? ({ ["--thumb" as string]: color } as React.CSSProperties) : undefined}
        onChange={(e) => {
          const v = Number(e.target.value);
          onChange(v);
          sound.note((v - min) / (max - min), 0.35);
        }}
      />
    </label>
  );
}
