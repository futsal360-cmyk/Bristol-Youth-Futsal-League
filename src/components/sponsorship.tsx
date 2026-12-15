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
        <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] shadow-[0_28px_70px_rgba(0,0,0,0.35)]">
          <div className="h-1.5 bg-gradient-to-r from-[#e8b84a] via-[#fff1c2] to-[#e8b84a]" />
          <div className="flex flex-col gap-8 px-6 py-10 sm:px-10 sm:py-12 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Partners</p>
              <h2 id="partners-heading" className="mt-2 text-4xl font-black uppercase tracking-tight text-white sm:text-5xl">
                Futsoul
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#9aa6b6]">
                UK futsal shoe specialists. Futsal boots from the Futsoul shop.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href={sponsor.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-[#1a1204] transition hover:bg-[#f3d48a]"
              >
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
