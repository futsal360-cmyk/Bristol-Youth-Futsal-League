import { site } from "@/data/site";

const sponsor = {
  name: "Futsoul, UK futsal shoe specialists",
  href: site.shopUrl,
  logo: "/sponsors/futsoul-banner.png",
};

export function Sponsorship() {
  return (
    <section className="band-b" aria-labelledby="partners-heading">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#1a1224] shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
          <div className="h-1.5 bg-[#e89020]" />
          <div className="flex flex-col gap-8 px-6 py-10 sm:px-10 sm:py-12 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">Partners</p>
              <h2 id="partners-heading" className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Futsoul
              </h2>
              <p className="mt-4 text-lg leading-8 text-white/70">
                UK futsal shoe specialists. Futsal boots from the Futsoul shop.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <a href={sponsor.href} target="_blank" rel="noopener noreferrer" className="btn">
                Futsal Shoes Shop
              </a>
              <a
                href={`mailto:${site.contact.email}?subject=League%20sponsorship`}
                className="inline-flex h-12 items-center justify-center rounded-full border border-white/25 px-6 text-sm font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:border-white"
              >
                Become a sponsor
              </a>
            </div>
          </div>
          <a
            href={sponsor.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group block overflow-hidden bg-[#113d29]"
          >
            <img
              src={sponsor.logo}
              alt={sponsor.name}
              width={1596}
              height={591}
              loading="lazy"
              className="h-auto w-full transition duration-500 group-hover:scale-[1.02]"
            />
          </a>
        </div>
      </div>
    </section>
  );
}
