import type { Metadata } from "next";
import Link from "next/link";
import { PageBand } from "@/components/page-band";
import { ageGroups } from "@/data/demo";
import { site, venues } from "@/data/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Futsal 360 runs the Bristol Youth Futsal League for youth players around Bristol, with winter tables, fixtures, results, and membership.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <PageBand width="max-w-3xl">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">FUTSOUL</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">About the league</h1>
      <div className="mt-8 space-y-8 text-base leading-7 text-white/75">
        <p>
          {site.name} is run by Futsal 360. The {site.season} starts in {site.seasonStart}. The public site shows
          tables, fixtures, and results. A parent registers a player, and a club login is for the adults who run a side.
        </p>
        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-white">Divisions</h2>
          <p className="mt-3">
            This season has {ageGroups.length} divisions: {ageGroups.join(", ")}. Each division has its own table,
            fixture list, and results. The home page opens on {ageGroups[0]}, and the other divisions are on the
            division buttons.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-white">Where matches are played</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            {venues.map((venue) => (
              <li key={venue.postcode}>
                {venue.name}, {venue.postcode}
              </li>
            ))}
          </ul>
          <p className="mt-3">The fixture list is the place to see which venue is used on a given night.</p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-white">Membership</h2>
          <p className="mt-3">
            Player membership is {site.membershipPrice}, paid by card when a parent registers. The public pages show a
            child’s first name, team, and number. A club pays {site.matchFee} for each of its teams on a match date
            before the games. Futsal 360 teams, including Winterbourne 360, do not pay that match fee.
          </p>
          <p className="mt-3">
            <Link href="/membership" className="font-semibold text-[#f0b45a] underline-offset-4 hover:underline">
              Register a player
            </Link>
            . Questions go to{" "}
            <a href={`mailto:${site.contact.email}`} className="font-semibold text-[#f0b45a] underline-offset-4 hover:underline">
              {site.contact.email}
            </a>{" "}
            or {site.contact.phone}.
          </p>
        </section>
      </div>
    </PageBand>
  );
}
