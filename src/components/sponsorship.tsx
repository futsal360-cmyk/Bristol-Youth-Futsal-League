import { site } from "@/data/site";

type Sponsor = {
  name: string;
  href: string;
  logo: string;
};

const sponsors: Sponsor[] = [];

export function Sponsorship() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8" aria-labelledby="sponsorship-heading">
      <div className="overflow-hidden rounded-[2rem] border border-line bg-soft">
        <div className="h-2 bg-warm" />
        <div className="px-6 py-10 sm:px-10 sm:py-12">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Partners</p>
          <h2 id="sponsorship-heading" className="mt-3 text-3xl font-semibold tracking-tight text-brand sm:text-4xl">
            Sponsorship
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">
            Local businesses can support the Bristol Youth Futsal League. Your logo appears here, with a link to your site.
          </p>
          <a
            href={`mailto:${site.contact.email}?subject=League%20sponsorship`}
            className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-base font-semibold text-white transition hover:bg-accent-deep"
          >
            Become a sponsor
          </a>
          {sponsors.length > 0 ? (
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {sponsors.map((sponsor) => (
                <li key={sponsor.name}>
                  <a
                    href={sponsor.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-28 items-center justify-center rounded-2xl border border-line bg-white px-6"
                  >
                    <img src={sponsor.logo} alt={sponsor.name} className="max-h-16 w-auto object-contain" />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}
