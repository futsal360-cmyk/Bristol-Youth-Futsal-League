import type { Metadata } from "next";
import { MembershipPromo } from "@/components/membership-promo";
import { SignupForm } from "@/components/signup-form";
import { signupConfigured } from "@/lib/registrations";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Membership",
  description:
    "Register a player for the Bristol Youth Futsal League. The public page shows the child’s first name only. The £5 membership payment is not taken on this form.",
};

export default function MembershipPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">Membership</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-brand sm:text-5xl">
        Join the Bristol Youth Futsal League
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
        Register a player below. The surname and parent contact details are saved privately. The players page publishes the first name only. The £5 payment is not taken on this form.
      </p>
      <div className="mt-10">
        <SignupForm connected={signupConfigured()} />
      </div>
      <div className="-mx-5 sm:-mx-8">
        <MembershipPromo showButton={false} />
      </div>
      <p className="text-sm leading-6 text-muted">
        The {site.membershipPrice} membership is arranged separately. Email{" "}
        <a href={`mailto:${site.contact.email}`} className="font-semibold text-brand underline-offset-4 hover:underline">
          {site.contact.email}
        </a>{" "}
        or call{" "}
        <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="font-semibold text-brand underline-offset-4 hover:underline">
          {site.contact.phone}
        </a>
        . To add another child, submit the form again with that child’s details.
      </p>
    </div>
  );
}
