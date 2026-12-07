import { venues } from "@/data/site";

export function Venues() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8" aria-labelledby="venues-heading">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">
          Where we play
        </p>
        <h2 id="venues-heading" className="mt-3 text-3xl font-semibold tracking-tight text-brand sm:text-4xl">
          League venues
        </h2>
        <p className="mt-4 text-lg leading-8 text-muted">
          Matches are played at three venues. Fixture dates will show which venue is used each week.
        </p>
      </div>
      <ol className="mt-10 grid gap-4 md:grid-cols-3">
        {venues.map((venue, index) => {
          const query = encodeURIComponent(`${venue.name}, ${venue.postcode}`);
          return (
            <li key={venue.postcode} className="rounded-3xl border border-line bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent-deep">
                Venue {index + 1}
              </p>
              <h3 className="mt-3 text-xl font-semibold leading-snug text-brand">{venue.name}</h3>
              <p className="mt-3 text-base font-semibold tracking-wide text-foreground">{venue.postcode}</p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${query}`}
                className="mt-6 inline-flex text-sm font-semibold text-brand underline-offset-4 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in Google Maps
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
