import type { Metadata } from "next";
import { PageBand } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";
import { site, socialLinks, venues } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact the Bristol Youth Futsal League by email or phone, and find the three match venues used for the Winter League season.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <PageBand width="max-w-3xl" className="seniors-stage">
      <StagePanel>
      <PageHeading kicker="FUTSOUL" title="Contact">
        Futsal 360 runs the league. Use the email or phone below for membership, fixtures, and match-day questions.
      </PageHeading>
      <dl className="mt-8 grid gap-3 text-sm leading-6 text-white">
        <div className="rounded-2xl border border-white/10 bg-[#101820] px-4 py-4">
          <dt className="text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">Email</dt>
          <dd className="mt-2">
            <a href={`mailto:${site.contact.email}`} className="font-semibold text-white underline-offset-4 hover:underline">
              {site.contact.email}
            </a>
          </dd>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#101820] px-4 py-4">
          <dt className="text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">Phone</dt>
          <dd className="mt-2">
            <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="font-semibold text-white underline-offset-4 hover:underline">
              {site.contact.phone}
            </a>
          </dd>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#101820] px-4 py-4">
          <dt className="text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">Venues</dt>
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
        <div className="rounded-2xl border border-white/10 bg-[#101820] px-4 py-4">
          <dt className="text-xs font-bold uppercase tracking-[0.16em] text-[#f3d48a]">Social</dt>
          <dd className="mt-2">
            {socialLinks.map((link) => (
              <a key={link.href} href={link.href} className="underline-offset-4 hover:underline" target="_blank" rel="noopener noreferrer">
                {link.name}
              </a>
            ))}
          </dd>
        </div>
      </dl>
      </StagePanel>
    </PageBand>
  );
}
