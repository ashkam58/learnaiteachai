/** Time zones offered in forms (validated with Intl on the server). */
export const TIMEZONES = [
  "America/Los_Angeles",
  "America/Denver",
  "America/Chicago",
  "America/New_York",
  "America/Toronto",
  "America/Vancouver",
  "America/Sao_Paulo",
  "Europe/London",
  "Europe/Dublin",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Madrid",
  "Europe/Amsterdam",
  "Africa/Lagos",
  "Africa/Nairobi",
  "Africa/Johannesburg",
  "Asia/Dubai",
  "Asia/Riyadh",
  "Asia/Kolkata",
  "Asia/Kathmandu",
  "Asia/Dhaka",
  "Asia/Singapore",
  "Asia/Kuala_Lumpur",
  "Asia/Hong_Kong",
  "Asia/Tokyo",
  "Australia/Perth",
  "Australia/Sydney",
  "Pacific/Auckland",
  "UTC",
];

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export function validTimezone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

function tzOffset(ts: number, tz: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(ts));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second")) - ts;
}

/** Wall-clock time in a time zone → UTC timestamp. */
export function zonedTimeToUtc(y: number, m: number, d: number, hh: number, mm: number, tz: string): number {
  const naive = Date.UTC(y, m - 1, d, hh, mm);
  let guess = naive - tzOffset(naive, tz);
  guess = naive - tzOffset(guess, tz);
  return guess;
}

/** Next start time of a weekly class (days like "Mon,Wed", time "18:30" in tz), or null. */
export function nextClass(days: string, time: string, tz: string, durationMin = 60, now = Date.now()): number | null {
  const want = days.split(",").map((d) => d.trim()).filter(Boolean);
  const m = time.match(/^(\d{1,2}):(\d{2})$/);
  if (!want.length || !m || !validTimezone(tz)) return null;
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(now));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const base = Date.UTC(get("year"), get("month") - 1, get("day"));
  for (let k = 0; k <= 7; k++) {
    const day = new Date(base + k * 86_400_000);
    const name = WEEKDAYS[(day.getUTCDay() + 6) % 7];
    if (!want.includes(name)) continue;
    const ts = zonedTimeToUtc(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), Number(m[1]), Number(m[2]), tz);
    if (ts + durationMin * 60_000 > now) return ts;
  }
  return null;
}
