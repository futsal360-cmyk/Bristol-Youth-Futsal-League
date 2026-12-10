import type { Metadata } from "next";
import { PageBand } from "@/components/page-band";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "What the Bristol Youth Futsal League stores when a parent registers a player, and what is shown in public.",
};

const sections = [
  {
    heading: "Who this is for",
    body: "This notice covers the Bristol Youth Futsal League website. A parent or guardian registers a child. Club and seniors logins are for the adults who run a club or a seniors side.",
  },
  {
    heading: "Who runs the site",
    body: `${site.name} is run by Futsal 360. Questions about a registration go to ${site.contact.email} or ${site.contact.phone}.`,
  },
  {
    heading: "Player registration",
    body: "The membership form stores the parent or guardian’s name, email, phone number, and password, plus the child’s full name, team, division, position, and shirt number. The password is stored as a scrambled value, so the site cannot read it back. The form is for a parent or guardian registering their own child.",
  },
  {
    heading: "What is published",
    body: "The public players page and player card show the child’s first name, team, division, and shirt number, together with appearances, goals, wins, MVPs, and XP once matches are recorded. Match results can name a goalscorer or MVP by the first name entered for that match. The surname, the parent’s contact details, and the password stay off the public pages.",
  },
  {
    heading: "Who else can see a registration",
    body: "The league can see the full registration. A confirmed club login can see the full name and the parent’s name, email, and phone for players on that club’s teams. A parent login shows the children registered with that email.",
  },
  {
    heading: "Payment",
    body: `The ${site.membershipPrice} registration is paid by card through Stripe. A club also pays ${site.matchFee} by card for each of its teams on a match date, before the games. Futsal 360 teams, including Winterbourne 360, do not pay this fee. One payment covers every game that team plays on that date. Stripe takes the card details. This site does not store the card number. Stripe receives the email address so the payment can be matched to the registration or the match date.`,
  },
  {
    heading: "Club and seniors accounts",
    body: "A club account stores an email, a password, the clubs it covers, kit colours, and an optional logo. A seniors account stores an email and a password. Those accounts stay closed until the league confirms them. Passwords are stored as scrambled values.",
  },
  {
    heading: "Signing in",
    body: "Signing in sets a cookie in the browser so the account stays open. The cookie is used only to recognise that login. The site does not use advertising cookies.",
  },
  {
    heading: "Footage",
    body: "When the league adds a Veo link for a match, that link is shown on the signed-in parent account and to the club. It is not placed on the public players page.",
  },
  {
    heading: "Changes and deletion",
    body: `Email ${site.contact.email} or call ${site.contact.phone} to correct a registration, close an account, or ask for the record to be deleted. A payment record may need to stay with Stripe after the player is removed from the site.`,
  },
];

export default function PrivacyPage() {
  return (
    <PageBand width="max-w-3xl">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f0b45a]">FUTSOUL</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Privacy notice</h1>
      <p className="mt-5 text-lg leading-8 text-white/70">10 December 2026</p>
      <div className="mt-10 space-y-8">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-2xl font-semibold tracking-tight text-white">{section.heading}</h2>
            <p className="mt-3 text-base leading-7 text-white/75">{section.body}</p>
          </section>
        ))}
      </div>
    </PageBand>
  );
}
