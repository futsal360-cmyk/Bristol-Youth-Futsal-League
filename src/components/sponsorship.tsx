import { site } from "@/data/site";

type Sponsor = {
  name: string;
  href: string;
  logo: string;
};

const sponsors: Sponsor[] = [
  {
    name: "Futsoul, UK futsal shoe specialists",
    href: site.shopUrl,
    logo: "/sponsors/futsoul.png",
  },
];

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
          {sponsors.length > 0 ? (
            <ul className="mt-8 grid gap-4">
              {sponsors.map((sponsor) => (
                <li key={sponsor.name}>
                  <a
                    href={sponsor.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block max-w-3xl overflow-hidden rounded-2xl"
                  >
                    <img src={sponsor.logo} alt={sponsor.name} className="h-auto w-full" />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          <a
            href={`mailto:${site.contact.email}?subject=League%20sponsorship`}
            className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-base font-semibold text-white transition hover:bg-accent-deep"
          >
            Become a sponsor
          </a>
        </div>
      </div>
    </section>
  );
}
