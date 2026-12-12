"use client";

import { useEffect, useRef, type ReactNode } from "react";

let visible = 0;

/**
 * While its contents fill the middle of the screen, the floating WhatsApp button steps aside:
 * it sits exactly where Continue / Next buttons are on a phone.
 */
export function FabShy({ children, id, className }: { children: ReactNode; id?: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let on = false;
    const set = (v: boolean) => {
      if (v === on) return;
      on = v;
      visible += v ? 1 : -1;
      document.body.classList.toggle("fab-shy", visible > 0);
    };
    const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: "-35% 0px -35% 0px" });
    io.observe(el);
    return () => {
      io.disconnect();
      set(false);
    };
  }, []);
  return (
    <div ref={ref} id={id} className={className}>
      {children}
    </div>
  );
}
