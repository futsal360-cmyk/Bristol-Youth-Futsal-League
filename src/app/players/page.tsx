import type { Metadata } from "next";
import { PlayersExplorer } from "@/components/players-explorer";

export const metadata: Metadata = {
  title: "Players",
  description:
    "Sample player profiles for the Bristol Youth Futsal League, with games, goals, wins, and MVP awards.",
};

export default function PlayersPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">
        Players
      </p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-brand sm:text-5xl">
        Player profiles
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
        Each player gets a match card: games played, goals scored, wins, and MVP awards, plus assists, form, and where they play on the court.
      </p>
      <div className="mt-8">
        <PlayersExplorer />
      </div>
    </section>
  );
}
