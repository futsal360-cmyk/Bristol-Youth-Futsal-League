import type { Metadata } from "next";
import { PageBand } from "@/components/page-band";
import { site, socialLinks, venues } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact the Bristol Youth Futsal League by email or phone, and find the three match venues used for the Winter League season.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <PageBand width="max-w-3xl">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">FUTSOUL</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Contact</h1>
      <p className="mt-5 text-lg leading-8 text-white/75">
        Futsal 360 runs the league. Use the email or phone below for membership, fixtures, and match-day questions.
      </p>
      <dl className="mt-10 space-y-6 text-base leading-7 text-white/80">
        <div>
          <dt className="text-sm font-semibold uppercase tracking-[0.16em] text-[#f0b45a]">Email</dt>
          <dd className="mt-2">
            <a href={`mailto:${site.contact.email}`} className="font-semibold text-white underline-offset-4 hover:underline">
              {site.contact.email}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-sm font-semibold uppercase tracking-[0.16em] text-[#f0b45a]">Phone</dt>
          <dd className="mt-2">
            <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="font-semibold text-white underline-offset-4 hover:underline">
              {site.contact.phone}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-sm font-semibold uppercase tracking-[0.16em] text-[#f0b45a]">Venues</dt>
          <dd className="mt-2">
            <ul className="space-y-2">
              {venues.map((venue) => {
                const query = encodeURIComponent(`${venue.name}, ${venue.postcode}`);
                return (
                  <li key={venue.postcode}>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${query}`}
                      className="underline-offset-4 hover:underline"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {venue.name}, {venue.postcode}
                    </a>
                  </li>
                );
              })}
            </ul>
          </dd>
        </div>
        <div>
          <dt className="text-sm font-semibold uppercase tracking-[0.16em] text-[#f0b45a]">Social</dt>
          <dd className="mt-2">
            {socialLinks.map((link) => (
              <a key={link.href} href={link.href} className="underline-offset-4 hover:underline" target="_blank" rel="noopener noreferrer">
                {link.name}
              </a>
            ))}
          </dd>
        </div>
      </dl>
    </PageBand>
  );
}
