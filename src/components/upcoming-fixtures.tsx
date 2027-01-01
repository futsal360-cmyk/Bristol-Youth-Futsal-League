import { divisionLabel, fixtureWhen, type AgeGroup, type Fixture } from "@/data/demo";
import { fixtureRecordKey, homepageFixtureVisibility, loadUpcomingFixtures } from "@/data/fixture-sheet";
import { matchPreviewHref } from "@/lib/match-preview";
import { isLeagueAdmin, readClubSession } from "@/lib/clubs";
import { ExpandableFixtures } from "@/components/expandable-fixtures";
import { FixtureTicket, MatchBoard } from "@/components/match-ticket";
import { SectionHeading } from "@/components/section-heading";

function listedForDivision(fixture: Fixture, division?: AgeGroup, includeRounds = false) {
  if (!division) return true;
  if (includeRounds && fixture.round) return true;
  if (fixture.ageGroup === division) return true;
  return Boolean(fixture.round) && divisionLabel(fixture.ageGroup) === divisionLabel(division);
}

export async function FixtureList({
  division,
  nextMonthOnly = false,
  includeRounds = false,
}: {
  division?: AgeGroup;
  nextMonthOnly?: boolean;
  includeRounds?: boolean;
} = {}) {
  const [loadedFixtures, club] = await Promise.all([loadUpcomingFixtures(), readClubSession()]);
  const canRecord = isLeagueAdmin(club);
  const fixtures = loadedFixtures.fixtures.filter((fixture) => listedForDivision(fixture, division, includeRounds));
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

  const tickets = fixtures.map((fixture, index) => (
    <FixtureTicket
      key={`${fixture.date}-${fixture.kickOff}-${fixture.home}-${fixture.away}-${index}`}
      ageGroup={fixture.round ? divisionLabel(fixture.ageGroup) : fixture.ageGroup}
      home={fixture.home}
      away={fixture.away}
      when={fixtureWhen(fixture)}
      round={fixture.round}
      cancelled={fixture.cancelled}
      previewHref={fixture.cancelled ? undefined : matchPreviewHref(fixture)}
      recordHref={canRecord && !fixture.cancelled ? `/record?game=${encodeURIComponent(fixtureRecordKey(fixture))}` : undefined}
    />
  ));

  if (!nextMonthOnly) {
    return <ul className="grid gap-4 lg:grid-cols-3">{tickets}</ul>;
  }

  const visibility = homepageFixtureVisibility(fixtures.map((fixture) => fixture.date));
  const listed = tickets.filter((_, index) => visibility[index] !== "hide");
  const soon = listed.slice(0, 6);
  const later = listed.slice(6);
  if (soon.length === 0 && later.length === 0) {
    return (
      <MatchBoard>
        <div className="px-6 py-10 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f0b45a]">Winter League</p>
          <p className="mt-3 text-3xl font-black uppercase tracking-tight">Fixtures to follow</p>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/60">No fixtures coming up for this division.</p>
        </div>
      </MatchBoard>
    );
  }

  return <ExpandableFixtures soon={soon} later={later} laterCount={later.length} />;
}

export function UpcomingFixtures({
  division,
  embedded = false,
}: {
  division?: AgeGroup;
  embedded?: boolean;
}) {
  const body = (
    <>
      <SectionHeading
        id="fixtures-heading"
        eyebrow="Schedule"
        title="Upcoming fixtures"
        description="The next few fixtures from the sheet, across every division."
        onDark
      />
      <div className="mt-8">
        <FixtureList division={division} nextMonthOnly includeRounds />
      </div>
    </>
  );

  if (embedded) return body;

  return (
    <section className="band-a" aria-labelledby="fixtures-heading">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">{body}</div>
    </section>
  );
}
