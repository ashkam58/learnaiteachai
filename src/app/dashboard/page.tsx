import type { Metadata } from "next";
import { Dashboard } from "@/learn/Dashboard";

export const metadata: Metadata = {
  title: "Parent and teacher dashboard",
  description: "See what your child practised: answers, hints, time, ideas mastered, common mistakes and a full teacher answer key.",
  alternates: { canonical: "/dashboard" },
  robots: { index: false, follow: true },
};

export default function DashboardPage() {
  return (
    <div className="wrap section-tight">
      <span className="eyebrow">For parents and teachers</span>
      <h1>Parent and teacher dashboard</h1>
      <p className="lead">
        More than a score: what was attempted, what was answered, where hints were needed, which ideas are mastered and which need another look.
        Everything here comes from this device only.
      </p>
      <div style={{ marginTop: 22 }}>
        <Dashboard />
      </div>
    </div>
  );
}
