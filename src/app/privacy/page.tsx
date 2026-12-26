import type { Metadata } from "next";
import { PageBand } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";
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
    body: "The league can see the full registration. A confirmed club login can see the full name and the parent’s name, email, and phone for players on that club’s teams. A confirmed club can also enter a match score, who played, goal scorers, and MVP for games involving its teams. Those match details stay off the public tables until the league confirms them. The match form shows players by first name. A parent login shows the children registered with that email.",
  },
  {
    heading: "Payment",
    body: `The ${site.membershipPrice} registration is paid by card through Stripe. A club also pays ${site.matchFee} by card for each of its teams on a match date, before the games. Futsal 360 teams, including Winterbourne 360, do not pay this fee. One payment covers every game that team plays on that date. Stripe takes the card details. This site does not store the card number. Stripe receives the email address so the payment can be matched to the registration or the match date.`,
  },
  {
    heading: "Email",
    body: "The site sends transactional email through Resend. That covers club and seniors sign-up, approval or decline, a parent registration receipt, a match-fee receipt, and club emails for fixtures, fixture changes, results, outstanding match fees, and a Monday roundup from 11 January 2027. Resend receives the recipient address and the message. The site does not send marketing broadcasts. A registration email uses the child’s first name and team, not the surname.",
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
    <PageBand width="max-w-3xl" className="seniors-stage">
      <StagePanel>
        <PageHeading kicker="FUTSOUL" title="Privacy notice">10 December 2026</PageHeading>
        <div className="mt-8 space-y-6">
          {sections.map((section) => (
            <section key={section.heading} className="rounded-2xl border border-white/10 bg-[#101820] px-4 py-4">
              <h2 className="text-lg font-black tracking-tight text-white">{section.heading}</h2>
              <p className="mt-2 text-sm leading-6 text-[#9aa6b6]">{section.body}</p>
            </section>
          ))}
        </div>
      </StagePanel>
    </PageBand>
  );
}
