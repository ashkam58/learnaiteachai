import type { Metadata } from "next";
import { IconPhone, IconWhatsApp } from "@/components/Icons";
import { Mascot } from "@/components/Mascot";
import { phoneLink, site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact LearnFun: book a free AI demo class",
  description: "Book a free AI demo class or ask a question. WhatsApp +91 80024 16363, phone +91 88396 94312, website learnfun.in.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="wrap section-tight">
      <span className="eyebrow">Free demo class for every live plan</span>
      <h1>Contact LearnFun</h1>
      <p className="lead">Book a free demo class, ask about plans, or tell us what your child is curious about. Parents and adult learners welcome.</p>
      <div className="grid grid-3" style={{ marginTop: 26 }}>
        <div className="panel panel-mint" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <h2 style={{ fontSize: "1.4rem", margin: 0 }}>WhatsApp</h2>
          <p className="big-number" style={{ fontSize: "2rem", margin: 0 }}>{site.whatsappDisplay}</p>
          <p style={{ margin: 0 }}>Fastest way to book a demo. Tell us the learner&apos;s age and what they&apos;d like to learn.</p>
          <a className="btn btn-mint" href={whatsappLink("Hi LearnFun! I'd like to book a free AI demo class.")} target="_blank" rel="noopener noreferrer" style={{ marginTop: "auto" }}>
            <IconWhatsApp size={22} /> Open WhatsApp chat
          </a>
        </div>
        <div className="panel panel-blue" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <h2 style={{ fontSize: "1.4rem", margin: 0 }}>Phone</h2>
          <p className="big-number" style={{ fontSize: "2rem", margin: 0 }}>{site.phoneDisplay}</p>
          <p style={{ margin: 0 }}>Prefer to talk? Call us.</p>
          <a className="btn btn-blue" href={phoneLink} style={{ marginTop: "auto" }}>
            <IconPhone size={22} /> Call {site.phoneDisplay}
          </a>
        </div>
        <div className="panel panel-yellow" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <h2 style={{ fontSize: "1.4rem", margin: 0 }}>Website</h2>
          <p className="big-number" style={{ fontSize: "2rem", margin: 0 }}>learnfun.in</p>
          <p style={{ margin: 0 }}>Maths, coding and AI classes from LearnFun.</p>
          <a className="btn btn-yellow" href={site.mainWebsite} style={{ marginTop: "auto" }}>
            Visit learnfun.in
          </a>
        </div>
      </div>
      <div className="row" style={{ marginTop: 34, alignItems: "center" }}>
        <Mascot mood="happy" size={90} />
        <p className="bubble left-tail" style={{ margin: 0, maxWidth: 560 }}>
          Tip: the demo class is a real lesson. Your child builds something small and you see how we teach.
        </p>
      </div>
    </div>
  );
}
