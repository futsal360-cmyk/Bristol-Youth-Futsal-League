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
    <section className={lead ? "mx-auto max-w-7xl px-5 pb-4 pt-8 sm:px-8" : "band-b"} aria-labelledby="membership-heading">
      <div className={lead ? "" : "mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20"}>
      <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#5c2d91] text-white shadow-[0_16px_40px_rgba(59,20,100,0.28)]">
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
              className="inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-[#3b1464] transition duration-200 hover:-translate-y-0.5 hover:bg-[#f6efff] hover:shadow-lg"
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
      </div>
    </section>
  );
}
