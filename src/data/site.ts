export const site = {
  name: "Bristol Youth Futsal League",
  shortName: "FUTSOUL",
  tagline: "Developing the next generation of futsal talent.",
  season: "Winter League",
  seasonStart: "January 2027",
  membershipPrice: "£6",
  membershipPricePence: 600,
  shopUrl: "https://futsoul.store",
  contact: {
    email: "futsal360@futsoul.info",
    phone: "07791 121 888",
  },
} as const;

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/league-tables", label: "League Tables" },
  { href: "/fixtures", label: "Fixtures" },
  { href: "/results", label: "Results" },
  { href: "/teams", label: "Teams" },
  { href: "/players", label: "Players" },
  { href: "/rules", label: "Rules" },
  { href: "/membership", label: "Membership" },
] as const;

export function visibleNavLinks(showPlayers: boolean) {
  return navLinks.filter((link) => showPlayers || link.href !== "/players");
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
