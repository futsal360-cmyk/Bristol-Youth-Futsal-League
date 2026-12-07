import Link from "next/link";
import { site } from "@/data/site";

export function MembershipPromo({ showButton = true }: { showButton?: boolean }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8" aria-labelledby="membership-heading">
      <div className="grid overflow-hidden rounded-[2rem] bg-brand text-white lg:grid-cols-[1.3fr_0.7fr]">
        <div className="px-6 py-10 sm:px-10 sm:py-14">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent">
            Parent membership
          </p>
          <h2 id="membership-heading" className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Watch every match back for {site.membershipPrice} a year
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-8 text-white/80">
            Annual parent membership is {site.membershipPrice}. Membership includes access to all Veo match footage, so families can follow the season from the sideline and from home.
          </p>
          {showButton ? (
            <Link
              href="/membership"
              className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-base font-semibold text-white transition hover:bg-accent-deep"
            >
              Join Now
            </Link>
          ) : (
            <p className="mt-8 max-w-md text-sm leading-6 text-white/75">
              Join Now will take payment here later. Nothing on this page charges a card or creates a membership.
            </p>
          )}
        </div>
        <div className="flex items-center bg-brand-deep px-6 py-10 sm:px-10">
          <div>
            <p className="text-5xl font-semibold tracking-tight">{site.membershipPrice}</p>
            <p className="mt-2 text-sm font-semibold uppercase tracking-[0.16em] text-white/70">
              Per year
            </p>
            <ul className="mt-6 space-y-3 text-sm leading-6 text-white/85">
              <li>Annual parent membership</li>
              <li>Access to all Veo match footage</li>
              <li>Payments are not available on this site yet</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
