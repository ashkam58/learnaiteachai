"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { sound } from "@/lib/audio";

/** A drop counts if it lands this close to a zone: the picture under the finger is bigger than the pointer. */
const HIT_PAD = 36;
/** Distance from the top or bottom of the window where the page starts scrolling during a drag. */
const EDGE = 80;
const MAX_SCROLL = 18;

type Pt = { x: number; y: number };

/**
 * Drag a token onto any element spread with `zone(id)`, or tap a token then tap a zone.
 * Works with mouse, touch and pen; keyboard users get the tap path (Enter/Space on token, then zone).
 *
 * Why it is built this way (each line fixed a real "drag doesn't work" report):
 * - drops are matched to the nearest zone within HIT_PAD, not just the exact pixel under the pointer;
 * - moves and the release are read on window, so losing pointer capture can't freeze the drag;
 * - the page scrolls when you hold a token near the top or bottom edge, so off-screen baskets are reachable;
 * - floating buttons (WhatsApp) stop catching the pointer while a drag is on (body.is-dragging);
 * - the picture is portalled to <body>, so a transformed parent can't shift it away from the finger.
 */
export function useDragDrop(
  onDrop: (itemId: string, zoneId: string, at: Pt | null) => void,
  opts: { onMiss?: (itemId: string) => void } = {},
) {
  const owner = useId();
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; label: ReactNode } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const cb = useRef({ onDrop, onMiss: opts.onMiss });
  useLayoutEffect(() => {
    cb.current = { onDrop, onMiss: opts.onMiss };
  });

  const live = useRef<{
    id: string;
    pointerId: number;
    start: Pt;
    at: Pt;
    moved: boolean;
    label: ReactNode;
    raf: number;
    cleanup: () => void;
  } | null>(null);

  const zoneAt = (x: number, y: number): string | null => {
    const hit = (document.elementFromPoint(x, y) as HTMLElement | null)?.closest<HTMLElement>("[data-zone]");
    if (hit && hit.dataset.dzOwner === owner) return hit.dataset.zone ?? null;
    let best: string | null = null;
    let bestD = HIT_PAD;
    document.querySelectorAll<HTMLElement>("[data-zone]").forEach((el) => {
      if (el.dataset.dzOwner !== owner) return;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      if (d <= bestD) {
        bestD = d;
        best = el.dataset.zone ?? null;
      }
    });
    return best;
  };

  const end = (drop: boolean) => {
    const s = live.current;
    if (!s) return;
    live.current = null;
    s.cleanup();
    cancelAnimationFrame(s.raf);
    document.body.classList.remove("is-dragging");
    setDrag(null);
    setOver(null);
    if (!drop) return;
    if (s.moved) {
      const z = zoneAt(s.at.x, s.at.y);
      if (z) cb.current.onDrop(s.id, z, s.at);
      else cb.current.onMiss?.(s.id);
    } else {
      sound.pop();
      setSelected((cur) => (cur === s.id ? null : s.id));
    }
  };

  // Auto-scroll while a token is held near the top or bottom edge.
  const scrollLoop = () => {
    const s = live.current;
    if (!s) return;
    if (s.moved) {
      const top = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0) + EDGE;
      const bottom = window.innerHeight - EDGE;
      let dy = 0;
      if (s.at.y < top) dy = -Math.ceil(((top - s.at.y) / EDGE) * MAX_SCROLL);
      else if (s.at.y > bottom) dy = Math.ceil(((s.at.y - bottom) / EDGE) * MAX_SCROLL);
      if (dy) {
        window.scrollBy(0, Math.max(-MAX_SCROLL, Math.min(MAX_SCROLL, dy)));
        setOver(zoneAt(s.at.x, s.at.y));
      }
    }
    s.raf = requestAnimationFrame(scrollLoop);
  };

  useEffect(() => () => end(false), []); // eslint-disable-line react-hooks/exhaustive-deps

  const bind = (id: string, label: ReactNode) => ({
    onPointerDown: (e: RPointerEvent<HTMLElement>) => {
      if (e.button !== 0 || live.current) return;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* capture is a bonus: the window listeners below do the real work */
      }
      const move = (ev: PointerEvent) => {
        const s = live.current;
        if (!s || ev.pointerId !== s.pointerId) return;
        s.at = { x: ev.clientX, y: ev.clientY };
        if (!s.moved && Math.hypot(ev.clientX - s.start.x, ev.clientY - s.start.y) > 6) {
          s.moved = true;
          sound.pop();
          setSelected(null);
          document.body.classList.add("is-dragging");
        }
        if (s.moved) {
          ev.preventDefault();
          setDrag({ id: s.id, x: ev.clientX, y: ev.clientY, label: s.label });
          setOver(zoneAt(ev.clientX, ev.clientY));
        }
      };
      const up = (ev: PointerEvent) => {
        const s = live.current;
        if (!s || ev.pointerId !== s.pointerId) return;
        s.at = { x: ev.clientX, y: ev.clientY };
        end(true);
      };
      const cancel = (ev: PointerEvent) => {
        if (live.current && ev.pointerId === live.current.pointerId) end(false);
      };
      window.addEventListener("pointermove", move, { passive: false });
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", cancel);
      live.current = {
        id,
        pointerId: e.pointerId,
        start: { x: e.clientX, y: e.clientY },
        at: { x: e.clientX, y: e.clientY },
        moved: false,
        label,
        raf: 0,
        cleanup: () => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
          window.removeEventListener("pointercancel", cancel);
        },
      };
      live.current.raf = requestAnimationFrame(scrollLoop);
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setSelected((cur) => (cur === id ? null : id));
      }
    },
    role: "button",
    tabIndex: 0,
    "aria-pressed": selected === id,
    "data-sfx": "none",
  });

  const zone = (zoneId: string) => ({
    "data-zone": zoneId,
    "data-dz-owner": owner,
    onClick: (e: React.MouseEvent) => {
      if (selected) {
        onDrop(selected, zoneId, { x: e.clientX, y: e.clientY });
        setSelected(null);
      }
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if ((e.key === "Enter" || e.key === " ") && selected) {
        e.preventDefault();
        onDrop(selected, zoneId, null);
        setSelected(null);
      }
    },
    tabIndex: selected ? 0 : -1,
    className: over === zoneId ? "dropzone over" : selected ? "dropzone ready" : "dropzone",
  });

  const ghost = drag
    ? createPortal(
        <div
          aria-hidden
          className={`drag-ghost${over ? " is-over" : ""}`}
          style={{ left: drag.x, top: drag.y }}
        >
          {drag.label}
        </div>,
        document.body,
      )
    : null;

  return { bind, zone, ghost, dragging: drag?.id ?? null, over, selected, setSelected };
}
