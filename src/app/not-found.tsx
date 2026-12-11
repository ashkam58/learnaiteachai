import Link from "next/link";
import { Mascot } from "@/components/Mascot";

export default function NotFound() {
  return (
    <div className="wrap section center" style={{ display: "grid", justifyItems: "center", gap: 16 }}>
      <Mascot mood="oops" size={140} />
      <p className="display" style={{ fontSize: "clamp(3rem,10vw,6rem)", margin: 0 }}>404: BEEP BOOP?</p>
      <h1 style={{ fontSize: "1.6rem" }}>Pixel looked everywhere, but this page doesn&apos;t exist.</h1>
      <div className="row" style={{ justifyContent: "center" }}>
        <Link href="/learn" className="btn btn-pink">Go to today&apos;s lesson</Link>
        <Link href="/" className="btn">Home</Link>
      </div>
    </div>
  );
}
