import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/server/auth";
import { logoutAction } from "@/server/actions";
import { countNewSubmissions } from "@/server/queries";

export const metadata: Metadata = {
  title: { default: "Teacher dashboard", template: "%s | Teacher | LearnFun AI Lab" },
  robots: { index: false, follow: false },
};

export default async function TeachLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["admin", "teacher"], "/teach");
  const unread = await countNewSubmissions().catch(() => 0);
  return (
    <div className="wrap section-tight">
      <div className="row" style={{ justifyContent: "space-between", marginBottom: 18 }}>
        <nav className="filter-bar" aria-label="Teacher" style={{ margin: 0 }}>
          <Link href="/teach" className="btn btn-sm">Students</Link>
          <Link href="/teach/batches" className="btn btn-sm">Live batches</Link>
          <Link href="/teach/inbox" className={`btn btn-sm${unread ? " btn-yellow" : ""}`}>
            Inbox{unread ? ` (${unread})` : ""}
          </Link>
          <Link href="/teach/health" className="btn btn-sm">Content health</Link>
          {user.role === "admin" && <Link href="/teach/team" className="btn btn-sm">Team</Link>}
          <Link href="/curriculum" className="btn btn-sm btn-flat">Curriculum</Link>
          <Link href="/dashboard" className="btn btn-sm btn-flat">Answer key</Link>
        </nav>
        <form action={logoutAction} className="row">
          <span className="muted">
            {user.name} · {user.role}
          </span>
          <button type="submit" className="btn btn-sm">Sign out</button>
        </form>
      </div>
      {children}
    </div>
  );
}
