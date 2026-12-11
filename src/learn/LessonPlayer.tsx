"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { labBySlug, nextLab, type LabSlug } from "@/labs/registry";
import { buildRound } from "@/practice";
import { randomSeed } from "@/lib/rng";
import { labStars, useHydrated, useProgress } from "@/lib/store";
import { sound } from "@/lib/audio";
import { burst } from "@/lib/fx";
import { Mascot } from "@/components/Mascot";
import { IconArrow, IconBack, IconFocus, IconReset } from "@/components/Icons";
import { PracticeRound } from "./PracticeRound";
import type { LabProps } from "./LabFrame";

gsap.registerPlugin(useGSAP);

const Loading = () => (
  <div className="viz center" style={{ minHeight: 320, display: "grid", placeItems: "center" }}>
    <p className="display" style={{ fontSize: "2.4rem" }}>LOADING…</p>
  </div>
);

const LAB_VIEWS: Record<LabSlug, ComponentType<LabProps>> = {
  "teach-a-machine": dynamic(() => import("@/labs/SorterLab"), { ssr: false, loading: Loading }),
  "build-a-neuron": dynamic(() => import("@/labs/NeuronLab"), { ssr: false, loading: Loading }),
  "loss-valley": dynamic(() => import("@/labs/DescentLab"), { ssr: false, loading: Loading }),
  "how-computers-see": dynamic(() => import("@/labs/PixelLab"), { ssr: false, loading: Loading }),
  "token-chopper": dynamic(() => import("@/labs/TokenLab"), { ssr: false, loading: Loading }),
  "next-word-machine": dynamic(() => import("@/labs/NextWordLab"), { ssr: false, loading: Loading }),
  "word-map": dynamic(() => import("@/labs/EmbeddingLab"), { ssr: false, loading: Loading }),
};

type Phase = "title" | "lab" | "warmup" | "core" | "boss" | "recap";
const PHASES: { id: Phase; label: string }[] = [
  { id: "title", label: "Intro" },
  { id: "lab", label: "Lab" },
  { id: "warmup", label: "Warm-up" },
  { id: "core", label: "Core" },
  { id: "boss", label: "Boss" },
  { id: "recap", label: "Recap" },
];

export function LessonPlayer({ slug }: { slug: LabSlug }) {
  const lab = labBySlug(slug)!;
  const LabView = LAB_VIEWS[slug];
  const hydrated = useHydrated();
  const [phase, setPhase] = useState<Phase>("title");
  const [seed, setSeed] = useState(1);
  const [focus, setFocus] = useState(false);
  const [sessionXp, setSessionXp] = useState(0);
  const lens = useProgress((s) => s.settings.lens);
  const progress = useProgress((s) => s.labs[slug]);
  const xp = useProgress((s) => s.xp);
  const markExplored = useProgress((s) => s.markExplored);
  const addXp = useProgress((s) => s.addXp);
  const addLabTime = useProgress((s) => s.addLabTime);
  const recordRound = useProgress((s) => s.recordRound);
  const stage = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const phaseStart = useRef(Date.now());
  const xpAtStart = useRef<number | null>(null);

  useEffect(() => setSeed(randomSeed()), []);
  useEffect(() => {
    if (hydrated && xpAtStart.current === null) xpAtStart.current = useProgress.getState().xp;
  }, [hydrated]);
  useEffect(() => {
    if (xpAtStart.current !== null) setSessionXp(xp - xpAtStart.current);
  }, [xp]);

  // focus mode hides every bit of chrome
  useEffect(() => {
    document.body.classList.toggle("focus", focus);
    return () => document.body.classList.remove("focus");
  }, [focus]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      if (e.key === "f" || e.key === "F") setFocus((f) => !f);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // time on task, per lab
  useEffect(() => {
    phaseStart.current = Date.now();
    return () => {
      const ms = Date.now() - phaseStart.current;
      if (ms > 1500) addLabTime(slug, Math.min(ms, 30 * 60_000));
    };
  }, [phase, slug, addLabTime]);

  const rounds = useMemo(
    () => ({
      warmup: buildRound(slug, "warmup", lens, seed),
      core: buildRound(slug, "core", lens, seed + 1),
      boss: buildRound(slug, "boss", lens, seed + 2),
    }),
    [slug, lens, seed],
  );

  // cinematic title card
  useGSAP(
    () => {
      if (phase !== "title" || !titleRef.current) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline()
          .from(".tc-ep", { y: -30, autoAlpha: 0, duration: 0.4, ease: "back.out(2)" })
          .from(".tc-title", { scale: 0.6, autoAlpha: 0, duration: 0.55, ease: "elastic.out(1, 0.55)" }, "-=0.1")
          .from(".tc-sfx", { scale: 0, rotate: -30, duration: 0.45, ease: "back.out(3)" }, "-=0.3")
          .from(".tc-mascot", { y: 60, autoAlpha: 0, duration: 0.5, ease: "bounce.out" }, "-=0.35")
          .from(".tc-rest > *", { y: 20, autoAlpha: 0, stagger: 0.08, duration: 0.35 }, "-=0.2");
      });
      return () => mm.revert();
    },
    { scope: titleRef, dependencies: [phase] },
  );

  // smooth stage transitions
  useGSAP(
    () => {
      if (!stage.current || phase === "title") return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(stage.current, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out" });
      });
      return () => mm.revert();
    },
    { dependencies: [phase] },
  );

  const go = (p: Phase) => {
    sound.whoosh();
    setPhase(p);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const start = () => {
    setFocus(true);
    go("lab");
  };

  const labDone = () => {
    if (!progress?.explored) addXp(20);
    markExplored(slug);
    burst("LAB DONE!", "mint");
    sound.levelUp();
    go("warmup");
  };

  const roundDone = (kind: "warmup" | "core" | "boss") => (score: number) => {
    recordRound(slug, kind, score);
    go(kind === "warmup" ? "core" : kind === "core" ? "boss" : "recap");
  };

  const idx = PHASES.findIndex((p) => p.id === phase);
  const canJump = (p: Phase) => p === "title" || p === "lab" || !!progress?.explored;
  const next = nextLab(slug);
  const stars = labStars(progress);

  return (
    <div className="lesson-shell wrap">
      <div className="lesson-top">
        <Link href="/learn" className="btn btn-sm" aria-label="Back to Today">
          <IconBack size={20} /> <span className="hide-sm">Today</span>
        </Link>
        <span className="title">
          Ep {lab.episode} · {lab.title}
        </span>
        <nav className="phase-dots" aria-label="Lesson parts">
          {PHASES.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className="chip"
              data-state={i < idx ? "done" : i === idx ? "now" : ""}
              style={{ cursor: canJump(p.id) ? "pointer" : "not-allowed", minHeight: 34, background: i === idx ? "var(--yellow)" : i < idx ? "var(--mint-soft)" : undefined }}
              disabled={!canJump(p.id)}
              aria-current={i === idx ? "step" : undefined}
              onClick={() => canJump(p.id) && go(p.id)}
            >
              {p.label}
            </button>
          ))}
        </nav>
        <button type="button" className="btn btn-sm" aria-pressed={focus} aria-label={focus ? "Exit focus mode (F)" : "Focus mode (F)"} onClick={() => setFocus((f) => !f)} title="Focus mode (F)">
          <IconFocus size={20} /> <span className="hide-sm">{focus ? "Exit focus" : "Focus"}</span>
        </button>
      </div>
      <div className="progress-track" aria-hidden style={{ marginBottom: 18 }}>
        <div className="progress-fill" style={{ width: `${(idx / (PHASES.length - 1)) * 100}%` }} />
      </div>

      {phase === "title" && (
        <div ref={titleRef} className="panel halftone title-card">
          <p className="tc-ep ep-num chip chip-yellow" style={{ fontSize: "1.2rem" }}>
            EPISODE {lab.episode}
          </p>
          <div style={{ position: "relative" }}>
            <h1 className="tc-title">{lab.title}</h1>
            <span
              className="tc-sfx display"
              aria-hidden
              style={{ position: "absolute", right: "-8%", top: "-40%", fontSize: "clamp(1.6rem,4vw,2.6rem)", background: "var(--pink)", border: "var(--border)", borderRadius: 12, padding: "4px 12px 0", transform: "rotate(8deg)" }}
            >
              {lab.sfx}
            </span>
          </div>
          <div className="tc-mascot">
            <Mascot mood="happy" size={130} />
          </div>
          <div className="tc-rest" style={{ display: "grid", gap: 14, justifyItems: "center" }}>
            <p className="lead" style={{ margin: 0, fontWeight: 700, color: "var(--ink)" }}>
              {lab.bigIdea}
            </p>
            <div className="row" style={{ justifyContent: "center" }}>
              <span className="chip">Ages {lab.ages}</span>
              <span className="chip">~{lab.minutes} min</span>
              <span className="chip chip-blue">Lab → 3 rounds → recap</span>
              {hydrated && stars > 0 && <span className="chip chip-yellow">{"★".repeat(stars)} earned</span>}
            </div>
            <div className="row" style={{ justifyContent: "center" }}>
              <button type="button" className="btn btn-pink btn-lg" onClick={start}>
                Start the lab <IconArrow />
              </button>
              {hydrated && progress?.explored && (
                <button type="button" className="btn btn-lg" onClick={() => { setFocus(true); go("warmup"); }}>
                  Jump to practice
                </button>
              )}
            </div>
            <p className="muted" style={{ margin: 0, fontSize: "0.95rem" }}>
              Tip: press <kbd>F</kbd> for focus mode, <kbd>M</kbd> to mute.
            </p>
          </div>
        </div>
      )}

      <div ref={stage}>
        {phase === "lab" && <LabView onComplete={labDone} />}
        {phase === "warmup" && <PracticeRound key={`w${seed}${lens}`} questions={rounds.warmup} kind="warmup" onDone={roundDone("warmup")} doneLabel="On to the core round" />}
        {phase === "core" && <PracticeRound key={`c${seed}${lens}`} questions={rounds.core} kind="core" onDone={roundDone("core")} doneLabel="Face the boss" />}
        {phase === "boss" && <PracticeRound key={`b${seed}${lens}`} questions={rounds.boss} kind="boss" onDone={roundDone("boss")} doneLabel="See your recap" />}
        {phase === "recap" && (
          <Recap
            slug={slug}
            sessionXp={sessionXp}
            stars={stars}
            next={next ? { slug: next.slug, title: next.title } : undefined}
            onAgain={() => {
              setSeed(randomSeed());
              go("warmup");
            }}
          />
        )}
      </div>
    </div>
  );
}

function Recap({
  slug,
  sessionXp,
  stars,
  next,
  onAgain,
}: {
  slug: LabSlug;
  sessionXp: number;
  stars: number;
  next?: { slug: string; title: string };
  onAgain: () => void;
}) {
  const lab = labBySlug(slug)!;
  const rounds = useProgress((s) => s.labs[slug]?.rounds ?? {});
  const [open, setOpen] = useState<number[]>([]);
  return (
    <div className="grid" style={{ gap: 22 }}>
      <div className="panel halftone center" style={{ display: "grid", gap: 10, justifyItems: "center" }}>
        <Mascot mood="wow" size={110} />
        <p className="display" style={{ fontSize: "clamp(2.6rem,8vw,4.8rem)", margin: 0 }}>EPISODE COMPLETE!</p>
        <p className="stars" style={{ fontSize: "2.6rem", margin: 0 }} aria-label={`${stars} of 3 stars`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={i < stars ? "" : "off"}>★</span>
          ))}
        </p>
        <div className="row" style={{ justifyContent: "center" }}>
          <span className="stat">XP this session <b>+{Math.max(0, sessionXp)}</b></span>
          {(["warmup", "core", "boss"] as const).map((k) => (
            <span key={k} className="stat">
              {k === "warmup" ? "Warm-up" : k === "core" ? "Core" : "Boss"} best <b>{Math.round((rounds[k] ?? 0) * 100)}%</b>
            </span>
          ))}
        </div>
      </div>

      <section aria-labelledby="recall">
        <h2 id="recall" style={{ fontSize: "1.6rem" }}>Quick recall: answer in your head, then flip</h2>
        <div className="grid grid-3">
          {lab.recap.map((r, i) => {
            const shown = open.includes(i);
            return (
              <button
                key={i}
                type="button"
                className={`panel ${shown ? "panel-mint" : "panel-yellow"}`}
                style={{ textAlign: "left", cursor: "pointer", font: "inherit", minHeight: 150 }}
                aria-expanded={shown}
                onClick={() => {
                  sound.kalimba(i * 2 + 3);
                  setOpen(shown ? open.filter((x) => x !== i) : [...open, i]);
                }}
              >
                <strong style={{ fontSize: "1.15rem" }}>{r.q}</strong>
                <p style={{ margin: "10px 0 0", fontWeight: 600 }}>{shown ? r.a : "Tap to flip"}</p>
              </button>
            );
          })}
        </div>
      </section>

      <div className="row" style={{ justifyContent: "center" }}>
        {next && (
          <Link href={`/learn/${next.slug}`} className="btn btn-blue btn-lg">
            Next: {next.title} <IconArrow />
          </Link>
        )}
        <button type="button" className="btn btn-lg" onClick={onAgain}>
          <IconReset /> Practise again (new numbers)
        </button>
        <Link href="/learn" className="btn btn-lg btn-yellow">
          Back to Today
        </Link>
      </div>
    </div>
  );
}
