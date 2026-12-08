import type { Metadata } from "next";
import { LeagueWordmark } from "@/components/league-wordmark";

export const metadata: Metadata = {
  title: "Rules",
  description: "FUTSOUL rules for the Bristol Youth Futsal League, covering the basics, time, kick-ins, substitutions, keepers, fouls, and cards.",
};

const slides = [
  {
    src: "/rules/title.webp",
    alt: "FUTSOUL futsal rules.",
  },
  {
    src: "/rules/basics.webp",
    alt: "The basics. No walls. Goals are 3 by 2 metres. Size 4 heavier ball. Hard indoor surface. Five versus five, with up to 9 substitutes. Court size is 16 to 25 metres wide by 25 to 40 metres long.",
  },
  {
    src: "/rules/time.webp",
    alt: "Time. Local league format: two 20-minute rolling halves, the final minute is stop clock, and there are no timeouts. Non-stop format: one 35-minute period, and each team has one timeout. Elite futsal: two 20-minute halves of stop clock, and each team has a one-minute timeout per half.",
  },
  {
    src: "/rules/kick-ins.webp",
    alt: "Kick-ins, not throw-ins. Taken from where the ball left the court. The ball must be placed on the line and taken within 4 seconds. Direct goals from a kick-in are not allowed. In FUTSOUL leagues the opposition must retreat 4 metres, and referees can issue free kicks or cards. In elite leagues the opposition must retreat 5 metres when requested.",
  },
  {
    src: "/rules/substitutions.webp",
    alt: "Substitutions can be made at any time through a designated gate by the team’s bench. The game never stops for a substitution. Players are booked for a false entry. Substitutes wear bibs when they are not on court.",
  },
  {
    src: "/rules/keepers.webp",
    alt: "Keepers. Goalkeeper restarts must be thrown, not kicked, from anywhere in the area and released within 4 seconds. A goalkeeper can kick from their hands in open play. Keepers cannot possess the ball for more than 4 seconds, and cannot have the ball returned until the opposition has touched it. In the attacking half these rules do not apply.",
  },
  {
    src: "/rules/fouls.webp",
    alt: "Fouls. In FUTSOUL leagues a team may commit 3 fouls per half, then each further foul is a 10-metre penalty. In the 35-minute non-stop league the limit is 5 fouls per match. In elite leagues the limit is 5 fouls per team per half. Further fouls are a 10-metre penalty.",
  },
  {
    src: "/rules/cards.webp",
    alt: "Cards. In FUTSOUL leagues a yellow card means 1 minute off the court for that player. A red card means the player is evicted, and the team plays with one fewer player for 2 minutes unless the opposition scores. In elite leagues a yellow card does not require a substitution. Otherwise the rule is the same.",
  },
];

export default function RulesPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">
        FUTSOUL
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand">Rules</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
        How matches are played in the Bristol Youth Futsal League, from the court itself through to cards.
      </p>
      <LeagueWordmark className="mt-10 w-full rounded-3xl" />
      <ul className="mt-8 grid gap-6 sm:grid-cols-2">
        {slides.map((slide) => (
          <li key={slide.src} className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
            <img src={slide.src} alt={slide.alt} width={1500} height={1500} className="h-auto w-full" />
          </li>
        ))}
      </ul>
    </section>
  );
}
