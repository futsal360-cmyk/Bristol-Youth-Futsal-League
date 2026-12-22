import type { MetadataRoute } from "next";
import { ageGroups, leagueTables } from "@/data/demo";
import { leagueLinks, navLinks } from "@/data/site";
import { siteOrigin } from "@/lib/site-origin";
import { divisionSlug, teamSlug } from "@/lib/team-page";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  const paths = [
    "/",
    ...leagueLinks.map((link) => link.href),
    ...navLinks.filter((link) => link.href !== "/players").map((link) => link.href),
    "/privacy",
    "/about",
    "/contact",
    ...ageGroups.flatMap((division) =>
      leagueTables[division].map((row) => `/teams/${divisionSlug(division)}/${teamSlug(row.team)}`),
    ),
  ];
  const unique = [...new Set(paths)];
  return unique.map((path) => ({
    url: `${origin}${path === "/" ? "" : path}`,
    changeFrequency: path === "/" ? "daily" : "weekly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
