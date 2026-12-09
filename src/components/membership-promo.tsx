import Link from "next/link";
import { site } from "@/data/site";

const includes = [
  "Personalised Player Profile Card",
  "Season & Career Stats",
  "Appearances",
  "Goals",
  "Wins",
  "Player of the Match",
  "Veo Footage",
  "Photos",
];

export function MembershipPromo({ showButton = true, lead = false }: { showButton?: boolean; lead?: boolean }) {
  return (
    <section className={`mx-auto max-w-7xl px-5 sm:px-8 ${lead ? "pb-4 pt-8" : "py-20"}`} aria-labelledby="membership-heading">
      <div className="overflow-hidden rounded-[2rem] bg-brand text-white">
        <div className="flex flex-col gap-6 px-6 py-10 sm:px-10 sm:py-14 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="membership-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Futsoul Registration
          </h2>
          <p className="text-5xl font-semibold tracking-tight">{site.membershipPrice}</p>
        </div>
        <ul className="grid gap-3 border-t border-white/10 px-6 py-8 sm:grid-cols-2 sm:px-10 lg:grid-cols-4">
          {includes.map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm leading-6 text-white/85">
              <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 shrink-0">
                <circle cx="10" cy="10" r="10" className="fill-warm" />
                <path
                  d="M5.8 10.3 8.5 13 14.2 7.2"
                  fill="none"
                  stroke="#0b1016"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <div className="px-6 pb-10 sm:px-10">
          {showButton ? (
            <Link
              href="/membership"
              className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-base font-semibold text-[#1a1a1a] transition hover:bg-accent-deep"
            >
              New Membership
            </Link>
          ) : (
            <p className="max-w-md text-sm leading-6 text-white/75">
              The {site.membershipPrice} is paid by card at the end of the form. The player is added after the payment succeeds.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
