import type { Metadata } from "next";
import { TodayHub } from "@/learn/TodayHub";
import { LabTiles } from "@/components/LabTiles";

export const metadata: Metadata = {
  title: "Today's AI practice: daily interactive lessons",
  description:
    "Your daily AI workout: a Question of the Day, spaced review of earlier ideas, and seven interactive labs on how machines learn. Free, about 10 minutes a day.",
  alternates: { canonical: "/learn" },
};

export default function LearnPage() {
  return (
    <div className="wrap section-tight">
      <h1 className="sr-only">Today&apos;s AI practice</h1>
      <TodayHub />
      <section className="section-tight" aria-labelledby="season">
        <span className="eyebrow">Season 1</span>
        <h2 id="season">How machines learn</h2>
        <p className="lead">Seven episodes, each about 10–12 minutes: play with the idea, see it, name it, then practise in three rounds.</p>
        <LabTiles />
      </section>
    </div>
  );
}
