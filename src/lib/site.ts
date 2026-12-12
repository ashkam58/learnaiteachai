/**
 * One place for every fact about the site: names, URLs, contact numbers.
 * SITE_URL is where THIS app is served. Canonical URLs, the sitemap, robots.txt and social cards are
 * built from it, so it must be the live domain: pointing it at another site tells Google to index that
 * site instead. Override with NEXT_PUBLIC_SITE_URL (for a staging domain, say).
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://learnaiteachai.com").replace(/\/$/, "");

export const site = {
  name: "LearnFun AI Lab",
  shortName: "AI Lab",
  brand: "LearnFun",
  tagline: "Learn AI by playing with it",
  description:
    "Interactive, musical, comic-style AI lessons for ages 8 to adult. Drag, build and hear how machines learn, practise every day for free, and join live AI classes with LearnFun.",
  url: SITE_URL,
  mainWebsite: "https://learnfun.in",
  locale: "en_IN",
  whatsappNumber: "918002416363",
  whatsappDisplay: "+91 80024 16363",
  phoneNumber: "+918839694312",
  phoneDisplay: "+91 88396 94312",
} as const;

/** A wa.me link with an optional pre-filled message. */
export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${site.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const phoneLink = `tel:${site.phoneNumber}`;

export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Optional hosted payment links (Razorpay Payment Pages / Stripe Payment Links).
 * When one is set, the plan's button opens it; otherwise the button opens WhatsApp with the
 * plan named, so no button on the site ever goes nowhere.
 */
export const paymentLinks: Record<string, string | undefined> = {
  "pro-monthly": process.env.NEXT_PUBLIC_PAY_PRO_MONTHLY,
  "pro-yearly": process.env.NEXT_PUBLIC_PAY_PRO_YEARLY,
};

export const mainNav = [
  { href: "/learn", label: "Learn" },
  { href: "/curriculum", label: "Curriculum" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/live-classes", label: "Live classes" },
  { href: "/pricing", label: "Pricing" },
  { href: "/resources", label: "Resources" },
] as const;
