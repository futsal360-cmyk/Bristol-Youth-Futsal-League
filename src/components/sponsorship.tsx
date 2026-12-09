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
    logo: "/sponsors/futsoul-banner.png",
  },
];

export function Sponsorship() {
  return (
    <section className="band-b" aria-labelledby="partners-heading">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
      <div className="card overflow-hidden">
        <div className="h-2 bg-warm" />
        <div className="px-6 py-10 sm:px-10 sm:py-12">
          <h2 id="partners-heading" className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">
            Partners
          </h2>
          {sponsors.length > 0 ? (
            <ul className="mt-8 grid gap-4">
              {sponsors.map((sponsor) => (
                <li key={sponsor.name}>
                  <a
                    href={sponsor.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-28 max-w-md items-center overflow-hidden rounded-2xl bg-white sm:h-32"
                  >
                    <img src={sponsor.logo} alt={sponsor.name} className="h-full w-full object-contain object-left" />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          <a
            href={`mailto:${site.contact.email}?subject=League%20sponsorship`}
            className="btn mt-8"
          >
            Become a sponsor
          </a>
        </div>
      </div>
      </div>
    </section>
  );
}
