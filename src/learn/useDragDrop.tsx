"use client";

import { useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { sound } from "@/lib/audio";

/**
 * Drag a token onto any element with data-zone="id", or tap a token then tap a zone.
 * Works with mouse, touch and pen; keyboard users get the tap path (Enter/Space on token, then zone).
 */
export function useDragDrop(onDrop: (itemId: string, zoneId: string, at: { x: number; y: number } | null) => void) {
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; label: ReactNode } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const startPt = useRef<{ x: number; y: number; id: string; moved: boolean; label: ReactNode } | null>(null);

  const zoneAt = (x: number, y: number) =>
    (document.elementFromPoint(x, y) as HTMLElement | null)?.closest<HTMLElement>("[data-zone]")?.dataset.zone ?? null;

  const bind = (id: string, label: ReactNode) => ({
    onPointerDown: (e: RPointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* some browsers refuse capture for synthetic or pen events; dragging still works */
      }
      startPt.current = { x: e.clientX, y: e.clientY, id, moved: false, label };
    },
    onPointerMove: (e: RPointerEvent<HTMLElement>) => {
      const s = startPt.current;
      if (!s || s.id !== id) return;
      if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 6) {
        s.moved = true;
        sound.pop();
      }
      if (s.moved) {
        setDrag({ id, x: e.clientX, y: e.clientY, label: s.label });
        setOver(zoneAt(e.clientX, e.clientY));
      }
    },
    onPointerUp: (e: RPointerEvent<HTMLElement>) => {
      const s = startPt.current;
      startPt.current = null;
      if (!s || s.id !== id) return;
      if (s.moved) {
        const z = zoneAt(e.clientX, e.clientY);
        setDrag(null);
        setOver(null);
        if (z) onDrop(id, z, { x: e.clientX, y: e.clientY });
      } else {
        sound.pop();
        setSelected((cur) => (cur === id ? null : id));
      }
    },
    onPointerCancel: () => {
      startPt.current = null;
      setDrag(null);
      setOver(null);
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
    className: over === zoneId ? "dropzone over" : "dropzone",
  });

  const ghost = drag ? (
    <div
      aria-hidden
      style={{
        position: "fixed",
        left: drag.x,
        top: drag.y,
        transform: "translate(-50%, -60%) rotate(-4deg) scale(1.08)",
        pointerEvents: "none",
        zIndex: 80,
      }}
    >
      {drag.label}
    </div>
  ) : null;

  return { bind, zone, ghost, dragging: drag?.id ?? null, selected, setSelected };
}
