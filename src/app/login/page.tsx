import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/portal/Forms";
import { Mascot } from "@/components/Mascot";
import { getUser } from "@/server/auth";
import { countAdmins } from "@/server/queries";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sign in: students and teachers",
  description: "Sign in to your LearnFun AI Lab class: your curriculum, quizzes and live-class schedule.",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: true },
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getUser();
  const { next } = await searchParams;
  if (user) redirect(user.role === "student" ? "/my" : "/teach");
  const noAdmin = (await countAdmins()) === 0;

  return (
    <div className="wrap section-tight">
      <div className="grid grid-2" style={{ alignItems: "center" }}>
        <div>
          <span className="eyebrow">Students and teachers</span>
          <h1>Sign in to your class</h1>
          <p className="lead">Your teacher gives you a username and password. You don&apos;t need an account to use the free labs and lessons.</p>
          <LoginForm next={next} />
          <p className="muted" style={{ marginTop: 18 }}>
            Not enrolled yet? <Link href="/live-classes">See live classes</Link> or{" "}
            <a href={whatsappLink("Hi LearnFun! I'd like to enrol in AI classes.")} target="_blank" rel="noopener noreferrer">
              message us on WhatsApp
            </a>
            .
          </p>
          {noAdmin && (
            <p className="feedback show" style={{ marginTop: 12 }}>
              First time running this site? <Link href="/setup">Create the admin account</Link>.
            </p>
          )}
        </div>
        <div className="panel panel-blue halftone" style={{ display: "grid", justifyItems: "center", gap: 12 }}>
          <Mascot mood="happy" size={140} />
          <p className="bubble">Welcome back! Your progress, quizzes and next class are waiting.</p>
        </div>
      </div>
    </div>
  );
}
