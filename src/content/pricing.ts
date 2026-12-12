/**
 * Proposed global prices (December 2026). Benchmarks (see docs/PLAN.md):
 *  - US small-group live coding: Outschool ~$17–35 per class; CodeWizardsHQ ~$99–149/month
 *  - US private/small-group: Juni Learning ~$275–299/month for 4 classes
 *  - Self-paced: Brilliant ~$25–30/month
 *  - India: Codingal group ₹650–800/class, 1:1 ₹1,300/class
 * Regional prices are set by hand (not exchange rates) so they feel fair locally. Edit freely.
 */
export type Currency = "USD" | "INR" | "GBP" | "EUR" | "CAD" | "AUD" | "AED";

export const CURRENCIES: { id: Currency; label: string; region: string }[] = [
  { id: "USD", label: "US$", region: "United States and other countries" },
  { id: "INR", label: "₹", region: "India" },
  { id: "GBP", label: "£", region: "United Kingdom" },
  { id: "EUR", label: "€", region: "Europe" },
  { id: "CAD", label: "CA$", region: "Canada" },
  { id: "AUD", label: "A$", region: "Australia" },
  { id: "AED", label: "AED", region: "UAE and Gulf" },
];

type Prices = Record<Currency, number>;

export interface Plan {
  id: string;
  name: string;
  tagline: string;
  kind: "self" | "live";
  per: string;
  price: Prices;
  yearly?: Prices;
  classesPerMonth?: number;
  features: string[];
  cta: string;
  whatsapp: string;
  payKey?: string;
  highlight?: boolean;
}

const zero: Prices = { USD: 0, INR: 0, GBP: 0, EUR: 0, CAD: 0, AUD: 0, AED: 0 };

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    tagline: "Every lab and lesson, every day",
    kind: "self",
    per: "forever",
    price: zero,
    features: [
      "All 7 interactive AI labs, with music and voice",
      "Every lesson, from AI basics and Python to LLMs, with quizzes",
      "Unlimited practice with new numbers every round",
      "Question of the Day, streaks and spaced review",
      "AI engineer roadmap and free resource library",
    ],
    cta: "Start learning free",
    whatsapp: "",
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "Self-paced, with a teacher in the loop",
    kind: "self",
    per: "month",
    price: { USD: 9, INR: 299, GBP: 7, EUR: 8, CAD: 12, AUD: 14, AED: 33 },
    yearly: { USD: 79, INR: 2499, GBP: 65, EUR: 75, CAD: 109, AUD: 119, AED: 289 },
    features: [
      "Everything in Free",
      "A student login: progress and quiz scores saved for your teacher",
      "Weekly live AI Clinic: 45-minute group Q&A",
      "Project feedback and a monthly progress report",
    ],
    cta: "Get Pro",
    whatsapp: "Hi LearnFun! I'd like to join AI Lab Pro",
    payKey: "pro",
  },
  {
    id: "group",
    name: "Live small group",
    tagline: "Ages 8–17 · max 6 learners",
    kind: "live",
    per: "month",
    classesPerMonth: 8,
    price: { USD: 99, INR: 2999, GBP: 79, EUR: 92, CAD: 135, AUD: 149, AED: 365 },
    features: [
      "8 live classes a month, 60 minutes each",
      "Batches scheduled in your time zone",
      "Follows the LearnFun curriculum, with quizzes after every lesson",
      "Teacher dashboard tracks every answer; monthly parent report",
      "Everything in Pro included",
    ],
    cta: "Book a free demo",
    whatsapp: "Hi LearnFun! I'd like a free demo for the Live small group AI class. Learner's age and city:",
    highlight: true,
  },
  {
    id: "one",
    name: "Live 1:1",
    tagline: "Any age · fully personal",
    kind: "live",
    per: "month",
    classesPerMonth: 8,
    price: { USD: 199, INR: 7999, GBP: 159, EUR: 185, CAD: 269, AUD: 299, AED: 729 },
    features: [
      "8 private classes a month, 60 minutes each",
      "Times that fit your family, any time zone",
      "Pace, projects and track planned around the learner",
      "School AI syllabus, interview or competition support",
      "Everything in Pro included",
    ],
    cta: "Book a free demo",
    whatsapp: "Hi LearnFun! I'd like a free demo for 1:1 AI classes. Learner's age and city:",
  },
  {
    id: "cohort",
    name: "AI Engineer cohort",
    tagline: "18+ · 12 weekends · portfolio",
    kind: "live",
    per: "full course",
    price: { USD: 499, INR: 24999, GBP: 399, EUR: 459, CAD: 679, AUD: 749, AED: 1829 },
    features: [
      "24 live weekend sessions across all 6 curriculum modules",
      "4 portfolio projects: data pipeline, ML model, RAG app with evals, deployed API",
      "Code reviews and a final demo day",
      "Interview practice: algorithms and ML trade-offs",
    ],
    cta: "Ask about the next cohort",
    whatsapp: "Hi LearnFun! I'd like details about the next AI Engineer cohort. My city/time zone:",
  },
];

export const LIVE_CLASS_FLOW = [
  { t: "Warm-up (5 min)", d: "A puzzle or the Question of the Day, to switch the brain on." },
  { t: "Discover (10 min)", d: "A lab or a live demo: learners predict first, then test." },
  { t: "Build (25 min)", d: "Learners build something themselves: a model, a program, an experiment." },
  { t: "Debug and share (10 min)", d: "What broke, why, and how we fixed it. Mistakes are part of the plan." },
  { t: "Quiz and recap (10 min)", d: "The lesson quiz, saved to the teacher dashboard, plus a small challenge for the week." },
];

export function formatPrice(amount: number, c: Currency): string {
  return new Intl.NumberFormat(c === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency: c,
    maximumFractionDigits: amount % 1 ? 2 : 0,
    currencyDisplay: c === "AED" ? "code" : "narrowSymbol",
  }).format(amount);
}

/** Price of one class: whole units for rupees and other large amounts (₹375, not ₹374.90), cents otherwise ($12.38). */
export function perClassPrice(monthly: number, classes: number, c: Currency): string {
  const v = monthly / classes;
  return formatPrice(c === "INR" || v >= 100 ? Math.round(v) : Math.round(v * 100) / 100, c);
}

/** Best-guess currency from the browser's time zone (falls back to USD). */
export function guessCurrency(): Currency {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    if (/^Asia\/(Kolkata|Calcutta)$/.test(tz)) return "INR";
    if (tz === "Europe/London" || tz === "Europe/Belfast") return "GBP";
    if (/^Asia\/(Dubai|Muscat|Qatar|Bahrain|Kuwait|Riyadh)$/.test(tz)) return "AED";
    if (/^Australia\//.test(tz)) return "AUD";
    if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Moncton|Whitehorse|Yellowknife|Iqaluit)$/.test(tz)) return "CAD";
    if (/^Europe\//.test(tz)) return "EUR";
  } catch {
    /* default below */
  }
  return "USD";
}
