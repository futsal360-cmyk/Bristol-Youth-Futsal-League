import { venues } from "@/data/site";

export function Venues() {
  return (
    <section className="band-a" aria-labelledby="venues-heading">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Where we play</p>
        <h2 id="venues-heading" className="mt-2 text-4xl font-black uppercase tracking-tight text-white sm:text-5xl">
          League venues
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#9aa6b6]">
          Matches are played at three venues. Fixture dates show which venue is used each week.
        </p>
      </div>
      <ol role="list" className="mt-10 grid gap-4 md:grid-cols-3">
        {venues.map((venue, index) => {
          const query = encodeURIComponent(`${venue.name}, ${venue.postcode}`);
          return (
            <li key={venue.postcode} className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] shadow-[0_18px_40px_rgba(0,0,0,0.28)]">
              <div className="h-1.5 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
              <div className="p-6">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f3d48a]">Venue {index + 1}</p>
                <h3 className="mt-3 text-xl font-black leading-snug tracking-tight text-white">{venue.name}</h3>
                <p className="mt-2 text-sm font-semibold tracking-wide text-[#9aa6b6]">{venue.postcode}</p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${query}`}
                  className="mt-6 inline-flex h-10 items-center rounded-full bg-white px-4 text-sm font-semibold text-[#1a1204] transition hover:bg-[#f3d48a]"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open in Google Maps
                </a>
              </div>
            </li>
          );
        })}
      </ol>
      </div>
    </section>
  );
}
