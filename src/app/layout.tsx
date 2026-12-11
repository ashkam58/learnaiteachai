import type { Metadata, Viewport } from "next";
import { Bangers, JetBrains_Mono, Lexend } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppFab } from "@/components/WhatsAppFab";
import { FxLayer } from "@/components/FxLayer";
import { AudioBridge } from "@/components/AudioBridge";
import { JsonLd } from "@/components/JsonLd";
import { SITE_URL, site } from "@/lib/site";

const bangers = Bangers({ weight: "400", subsets: ["latin"], variable: "--font-bangers", display: "swap" });
const lexend = Lexend({ subsets: ["latin"], variable: "--font-lexend", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap", weight: ["500", "700"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "LearnFun AI Lab: learn AI by playing with it (ages 8 to adult)",
    template: "%s | LearnFun AI Lab",
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "learn AI",
    "AI for kids",
    "AI course India",
    "how to become an AI engineer",
    "machine learning for beginners",
    "interactive AI lessons",
    "live AI classes",
    "LearnFun",
  ],
  authors: [{ name: "LearnFun", url: site.mainWebsite }],
  creator: "LearnFun",
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: site.locale,
    title: "LearnFun AI Lab: learn AI by playing with it",
    description: site.description,
  },
  twitter: { card: "summary_large_image", title: "LearnFun AI Lab", description: site.description },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
  // Google Search Console: the HTML file in /public verifies the live domain; this meta tag is an
  // alternative for other domains (set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION to the code Google gives you).
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : undefined,
};

export const viewport: Viewport = {
  themeColor: "#fff7e8",
  width: "device-width",
  initialScale: 1,
};

const orgLd = [
  {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "@id": `${site.mainWebsite}/#organization`,
    name: site.brand,
    url: site.mainWebsite,
    telephone: site.phoneDisplay,
    contactPoint: [
      { "@type": "ContactPoint", telephone: "+91-88396-94312", contactType: "customer service", areaServed: "IN" },
      { "@type": "ContactPoint", telephone: "+91-80024-16363", contactType: "sales", description: "WhatsApp" },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: SITE_URL,
    publisher: { "@id": `${site.mainWebsite}/#organization` },
    inLanguage: "en-IN",
  },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${bangers.variable} ${lexend.variable} ${jetbrains.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <WhatsAppFab />
        <FxLayer />
        <AudioBridge />
        <JsonLd data={orgLd} />
      </body>
    </html>
  );
}
