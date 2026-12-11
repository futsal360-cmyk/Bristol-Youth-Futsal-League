export const site = {
  name: "Bristol Youth Futsal League",
  shortName: "FUTSOUL",
  tagline: "Developing the next generation of futsal talent.",
  season: "Winter League",
  seasonStart: "January 2027",
  membershipPrice: "£8.50 per season",
  membershipPricePence: 850,
  matchFee: "£37",
  matchFeePence: 3700,
  shopUrl: "https://futsoul.store",
  contact: {
    email: "futsal360@futsoul.info",
    phone: "07791 121 888",
  },
} as const;

export const leagueLinks = [
  { href: "/league-tables", label: "League Tables" },
  { href: "/fixtures", label: "Fixtures" },
  { href: "/results", label: "Results" },
  { href: "/teams", label: "Teams" },
  { href: "/stats", label: "Stats" },
  { href: "/seniors/leaderboard", label: "Leaderboard" },
] as const;

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/players", label: "Players" },
  { href: "/rules", label: "Rules" },
  { href: "/membership", label: "Membership" },
] as const;

export function visibleNavLinks(showPlayers: boolean) {
  const links = navLinks.filter((link) => showPlayers || link.href !== "/players");
  return [links[0], ...leagueLinks, ...links.slice(1)];
}

export const venues = [
  {
    name: "Lyde Green Community School",
    postcode: "BS16 7LS",
  },
  {
    name: "Winterbourne Sports Village",
    postcode: "BS36 1LA",
  },
  {
    name: "Met Academy School",
    postcode: "BS16 2HD",
  },
] as const;

export const socialLinks = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/futsal360bristol/",
  },
] as const;

export const socialPlaceholders = ["Facebook", "X", "YouTube"] as const;
