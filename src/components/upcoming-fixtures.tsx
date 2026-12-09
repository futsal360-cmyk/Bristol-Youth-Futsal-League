import { upcomingFixtures } from "@/data/demo";
import { FixtureTicket, MatchBoard } from "@/components/match-ticket";
import { SectionHeading } from "@/components/section-heading";

export function FixtureList() {
  if (upcomingFixtures.length === 0) {
    return (
      <MatchBoard>
        <div className="px-6 py-10 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f0b45a]">Winter League</p>
          <p className="mt-3 text-3xl font-black uppercase tracking-tight">Fixtures to follow</p>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/60">No fixtures have been added yet.</p>
        </div>
      </MatchBoard>
    );
  }

  return (
    <ul className="grid gap-4 lg:grid-cols-3">
      {upcomingFixtures.map((fixture) => (
        <FixtureTicket
          key={`${fixture.home}-${fixture.away}-${fixture.kickOff}`}
          ageGroup={fixture.ageGroup}
          home={fixture.home}
          away={fixture.away}
          when={`${fixture.date} · ${fixture.kickOff}`}
        />
      ))}
    </ul>
  );
}

export function UpcomingFixtures() {
  return (
    <section className="band-b" aria-labelledby="fixtures-heading">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
      <SectionHeading
        id="fixtures-heading"
        eyebrow="Schedule"
        title="Upcoming fixtures"
        description="Match dates and kick-off times will appear here once they are added."
        onDark
      />
      <div className="mt-8">
        <FixtureList />
      </div>
      </div>
    </section>
  );
}
