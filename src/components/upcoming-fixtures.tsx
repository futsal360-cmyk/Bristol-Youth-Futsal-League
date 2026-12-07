import { upcomingFixtures } from "@/data/demo";
import { SectionHeading } from "@/components/section-heading";

export function UpcomingFixtures() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8" aria-labelledby="fixtures-heading">
      <SectionHeading
        id="fixtures-heading"
        eyebrow="Schedule"
        title="Upcoming fixtures"
        description="Match dates and kick-off times will appear here once they are added."
      />
      {upcomingFixtures.length === 0 ? (
        <p className="mt-8 rounded-3xl border border-line bg-white px-6 py-8 text-base leading-7 text-muted">
          No fixtures have been added yet.
        </p>
      ) : (
        <ul className="mt-8 grid gap-4 lg:grid-cols-3">
          {upcomingFixtures.map((fixture) => (
            <li
              key={`${fixture.home}-${fixture.away}-${fixture.kickOff}`}
              className="flex flex-col rounded-3xl border border-line bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand">
                  {fixture.ageGroup}
                </span>
                <span className="text-sm font-semibold text-accent-deep">{fixture.kickOff}</span>
              </div>
              <h3 className="mt-6 text-xl font-semibold leading-snug text-brand">
                {fixture.home}
                <span className="mt-1 block text-base font-medium text-muted">versus</span>
                {fixture.away}
              </h3>
              <p className="mt-6 text-sm leading-6 text-muted">{fixture.date}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
