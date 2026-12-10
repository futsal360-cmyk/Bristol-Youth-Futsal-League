import { fixtureWhen, type AgeGroup } from "@/data/demo";
import { fixtureRecordKey, loadUpcomingFixtures } from "@/data/fixture-sheet";
import { isSiteAdmin, readClubSession } from "@/lib/clubs";
import { FixtureTicket, MatchBoard } from "@/components/match-ticket";
import { SectionHeading } from "@/components/section-heading";

export async function FixtureList({ division }: { division?: AgeGroup } = {}) {
  const [loadedFixtures, club] = await Promise.all([loadUpcomingFixtures(), readClubSession()]);
  const canRecord = isSiteAdmin(club);
  const fixtures = division ? loadedFixtures.fixtures.filter((fixture) => fixture.ageGroup === division) : loadedFixtures.fixtures;
  const loaded = loadedFixtures.loaded;
  if (!loaded) {
    return (
      <MatchBoard>
        <div className="px-6 py-10 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f0b45a]">Winter League</p>
          <p className="mt-3 text-3xl font-black uppercase tracking-tight">Fixtures to follow</p>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/60">The fixture sheet could not be opened. Refresh the page.</p>
        </div>
      </MatchBoard>
    );
  }
  if (fixtures.length === 0) {
    return (
      <MatchBoard>
        <div className="px-6 py-10 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f0b45a]">Winter League</p>
          <p className="mt-3 text-3xl font-black uppercase tracking-tight">Fixtures to follow</p>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/60">
            {division ? "No fixtures for this division yet." : "No fixtures have been added on the sheet yet."}
          </p>
        </div>
      </MatchBoard>
    );
  }

  return (
    <ul className="grid gap-4 lg:grid-cols-3">
      {fixtures.map((fixture, index) => (
        <FixtureTicket
          key={`${fixture.date}-${fixture.kickOff}-${fixture.home}-${fixture.away}-${index}`}
          ageGroup={fixture.ageGroup}
          home={fixture.home}
          away={fixture.away}
          when={fixtureWhen(fixture)}
          recordHref={canRecord ? `/record?game=${encodeURIComponent(fixtureRecordKey(fixture))}` : undefined}
        />
      ))}
    </ul>
  );
}

export function UpcomingFixtures({ division }: { division?: AgeGroup }) {
  return (
    <section className="band-a" aria-labelledby="fixtures-heading">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
      <SectionHeading
        id="fixtures-heading"
        eyebrow="Schedule"
        title="Upcoming fixtures"
        description="Read from the fixture sheet each time this page is opened."
        onDark
      />
      <div className="mt-8">
        <FixtureList division={division} />
      </div>
      </div>
    </section>
  );
}
