"use client";

import { useEffect, useState } from "react";
import { nextClass } from "@/lib/timezones";

/** "Next class: Saturday 9:30 AM (your time) · in 2 days", computed in the viewer's own time zone. */
export function NextClass({ days, time, timezone, durationMin }: { days: string; time: string; timezone: string; durationMin: number }) {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    const update = () => {
      const ts = nextClass(days, time, timezone, durationMin);
      if (!ts) return setLabel(null);
      const when = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZoneName: "short" }).format(ts);
      const mins = Math.round((ts - Date.now()) / 60_000);
      const rel =
        mins <= 0 ? "happening now" : mins < 60 ? `in ${mins} min` : mins < 48 * 60 ? `in ${Math.round(mins / 60)} h` : `in ${Math.round(mins / 1440)} days`;
      setLabel(`${when} · ${rel}`);
    };
    update();
    const t = setInterval(update, 60_000);
    return () => clearInterval(t);
  }, [days, time, timezone, durationMin]);
  return <span>{label ?? "Schedule to be confirmed"}</span>;
}
