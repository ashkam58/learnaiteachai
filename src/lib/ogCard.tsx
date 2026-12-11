import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

const ACCENT = { blue: "#2d5bff", pink: "#ff3d7f", yellow: "#ffd23f", mint: "#16c68a" } as const;

/** Comic-style social card shared by lessons, modules and labs (rendered at build time). */
export function ogCard({ eyebrow, title, subtitle, accent = "pink", footer }: { eyebrow: string; title: string; subtitle: string; accent?: keyof typeof ACCENT; footer?: string }) {
  const size = title.length > 46 ? 64 : title.length > 30 ? 76 : 88;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "#fff7e8",
          backgroundImage: "radial-gradient(rgba(22,19,26,0.12) 2px, transparent 2.5px)",
          backgroundSize: "22px 22px",
          fontFamily: "sans-serif",
          color: "#16131a",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", background: "#ffd23f", border: "6px solid #16131a", borderRadius: 18, padding: "4px 20px", fontSize: 38, fontWeight: 900, boxShadow: "7px 7px 0 #16131a" }}>AI LAB</div>
          <div style={{ display: "flex", background: ACCENT[accent], color: accent === "yellow" ? "#16131a" : "#fff", border: "5px solid #16131a", borderRadius: 999, padding: "6px 22px", fontSize: 28, fontWeight: 800 }}>{eyebrow}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", fontSize: size, fontWeight: 900, lineHeight: 1.05, letterSpacing: -1.5 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 32, color: "#4a4453", fontWeight: 600, lineHeight: 1.3 }}>{subtitle.length > 150 ? `${subtitle.slice(0, 147)}…` : subtitle}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 28, fontWeight: 800 }}>
          <span style={{ display: "flex" }}>{footer ?? "Interactive · tested Python · quiz"}</span>
          <span style={{ display: "flex", background: "#16131a", color: "#fff", borderRadius: 14, padding: "8px 18px" }}>LearnFun</span>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
