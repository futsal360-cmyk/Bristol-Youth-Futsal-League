import type { Metadata } from "next";
import { PageBand } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";

export const metadata: Metadata = {
  title: "Rules",
  description: "Futsal rules for the Bristol Youth Futsal League, covering the basics, time, kick-ins, substitutions, keepers, and fouls.",
};

const slides = [
  {
    src: "/rules/title.png",
    alt: "Futsal rules.",
  },
  {
    src: "/rules/basics.png",
    alt: "The basics. No walls. Goals are 3 by 2 metres. Size 3 heavier ball. Hard indoor surface. Five versus five, with up to 5 substitutes. Court size is 16 to 25 metres wide by 25 to 40 metres long.",
  },
  {
    src: "/rules/time.png",
    alt: "Time. Local league format. U9/10s, U10s and U11s play 4 matches per game night on a 13 minute rolling clock. U12/13s, U13s and U15/16s play 2 matches per game night on a 24 minute rolling clock.",
  },
  {
    src: "/rules/kick-ins.png",
    alt: "Kick-ins, not throw-ins. Taken from where the ball left the court. The ball must be placed on the line and taken within 4 seconds. Direct goals from a kick-in are not allowed. In FUTSOUL leagues the opposition must retreat 4 metres, and referees can issue free kicks or cards.",
  },
  {
    src: "/rules/substitutions.png",
    alt: "Substitutions can be made at any time through a designated gate by the team’s bench. The game never stops for a substitution. Players are booked for a false entry. Substitutes wear bibs when they are not on court.",
  },
  {
    src: "/rules/keepers.png",
    alt: "Keepers. Goalkeeper restarts must be thrown, not kicked, from anywhere in the area and released within 4 seconds. A goalkeeper can kick from their hands in open play. Keepers cannot possess the ball for more than 4 seconds, and cannot have the ball returned until the opposition has touched it. In the attacking half these rules do not apply.",
  },
  {
    src: "/rules/fouls.png",
    alt: "Fouls. In the 13 minute non-stop league a team may commit 3 fouls per half, then each further foul is a 10-metre penalty. In the 24 minute non-stop league the limit is 4 fouls per half. In elite leagues the limit is 5 fouls per team per half. Further fouls are a 10-metre penalty.",
  },
];

export default function RulesPage() {
  return (
    <PageBand className="seniors-stage">
      <StagePanel>
      <PageHeading kicker="FUTSOUL" title="Rules" />
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {slides.map((slide, index) => (
          <li key={slide.src} className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#101820]">
            <img src={slide.src} alt={slide.alt} width={1500} height={1500} loading={index < 2 ? "eager" : "lazy"} className="aspect-square w-full object-cover object-top" />
          </li>
        ))}
      </ul>
      </StagePanel>
    </PageBand>
  );
}
