import Link from "next/link";
import { site, socialLinks, venues, visibleNavLinks } from "@/data/site";
import { BrandMark } from "@/components/brand-mark";

export function SiteFooter({ showPlayers }: { showPlayers: boolean }) {
  const links = visibleNavLinks(showPlayers);
  return (
    <footer className="mt-auto border-t-4 border-accent bg-brand-deep text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <BrandMark />
            <p className="text-lg font-semibold leading-tight">{site.name}</p>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-7 text-white/75">
            {site.tagline} The {site.season} starts {site.seasonStart}.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-warm">
            Navigate
          </h2>
          <ul className="mt-4 space-y-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-white/80 transition hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-warm">
            Contact
          </h2>
          <ul className="mt-4 space-y-2 text-sm text-white/90">
            {venues.map((venue) => (
              <li key={venue.postcode}>
                {venue.name}, {venue.postcode}
              </li>
            ))}
            <li>
              <a href={`mailto:${site.contact.email}`} className="hover:text-white">
                {site.contact.email}
              </a>
            </li>
            <li>
              <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="hover:text-white">
                {site.contact.phone}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-warm">
            Social
          </h2>
          <ul className="mt-4 space-y-2 text-sm text-white/90">
            {socialLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="hover:text-white" target="_blank" rel="noopener noreferrer">
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto flex max-w-7xl flex-wrap gap-x-4 gap-y-2 px-5 py-6 text-sm text-white/60 sm:px-8">
          <span>© 2026 {site.name}. All rights reserved.</span>
          <Link href="/about" className="underline-offset-4 hover:text-white hover:underline">
            About
          </Link>
          <Link href="/contact" className="underline-offset-4 hover:text-white hover:underline">
            Contact
          </Link>
          <Link href="/privacy" className="underline-offset-4 hover:text-white hover:underline">
            Privacy notice
          </Link>
        </p>
      </div>
    </footer>
  );
}
