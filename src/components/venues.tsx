import { venues } from "@/data/site";

export function Venues() {
  return (
    <section className="band-a" aria-labelledby="venues-heading">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">
          Where we play
        </p>
        <h2 id="venues-heading" className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          League venues
        </h2>
        <p className="mt-4 text-lg leading-8 text-white/70">
          Matches are played at three venues. Fixture dates will show which venue is used each week.
        </p>
      </div>
      <ol role="list" className="mt-10 grid gap-4 md:grid-cols-3">
        {venues.map((venue, index) => {
          const query = encodeURIComponent(`${venue.name}, ${venue.postcode}`);
          return (
            <li key={venue.postcode} className="card p-6">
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
      </div>
    </section>
  );
}
