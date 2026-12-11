import { ImageResponse } from "next/og";

export const alt = "LearnFun AI Lab: learn AI by playing with it";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Comic-style social card, generated at build time. */
export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 70,
          background: "#fff7e8",
          backgroundImage: "radial-gradient(rgba(22,19,26,0.12) 2px, transparent 2.5px)",
          backgroundSize: "22px 22px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", background: "#ffd23f", border: "6px solid #16131a", borderRadius: 18, padding: "6px 22px", fontSize: 44, fontWeight: 900, boxShadow: "8px 8px 0 #16131a" }}>
            AI LAB
          </div>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 800, color: "#16131a" }}>by LearnFun</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", fontSize: 92, fontWeight: 900, color: "#16131a", marginTop: 40, lineHeight: 1.05, letterSpacing: -2 }}>
          Learn AI by&nbsp;
          <span style={{ display: "flex", background: "#ff3d7f", border: "6px solid #16131a", borderRadius: 20, padding: "0 20px", boxShadow: "8px 8px 0 #16131a" }}>playing</span>
          &nbsp;with it.
        </div>
        <div style={{ display: "flex", fontSize: 36, color: "#4a4453", marginTop: 34, fontWeight: 700 }}>
          Interactive, musical lessons · ages 8 to adult · free daily practice
        </div>
      </div>
    ),
    size,
  );
}
