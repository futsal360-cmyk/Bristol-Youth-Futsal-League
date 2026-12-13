import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { selectedDivision, type AgeGroup } from "@/data/demo";

export type DivisionPage = "home" | "fixtures" | "table" | "results";

const titles: Record<Exclude<DivisionPage, "home">, string> = {
  fixtures: "Fixtures",
  table: "League tables",
  results: "Results",
};

function queryValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function divisionCanonical(path: string, value: string | string[] | undefined) {
  const raw = queryValue(value);
  const division = selectedDivision(raw);
  if (!raw || division === "U9/10s") return path;
  return `${path}?division=${encodeURIComponent(division).replace(/%20/g, "+")}`;
}

export function redirectDefaultDivision(value: string | string[] | undefined, path: string) {
  const raw = queryValue(value);
  if (raw && selectedDivision(raw) === "U9/10s") redirect(path);
}

function description(kind: DivisionPage, division: AgeGroup) {
  const sentences: Record<DivisionPage, string> = {
    home: `${division} table, fixtures, and results for the Bristol Youth Futsal League Winter League, played at venues around Bristol. See each fixture for the venue.`,
    fixtures: `${division} fixtures for the Bristol Youth Futsal League Winter League, with match nights at the venues around Bristol. See each fixture for the venue.`,
    table: `${division} league table for the Bristol Youth Futsal League, with played, won, drawn, lost, goal difference, and points. See each fixture for the venue.`,
    results: `${division} results for the Bristol Youth Futsal League, including the latest scores and the previous season tables. See each fixture for the venue.`,
  };
  return sentences[kind];
}

export function divisionMetadata(path: string, value: string | string[] | undefined, kind: DivisionPage): Metadata {
  const raw = queryValue(value);
  const division = selectedDivision(raw);
  const canonical = divisionCanonical(path, value);
  const isDefault = !raw || division === "U9/10s";
  const heading = isDefault
    ? kind === "home"
      ? undefined
      : titles[kind]
    : kind === "home"
      ? `${division} division | Bristol Youth Futsal League`
      : `${division} ${titles[kind].toLowerCase()}`;
  const title = heading && kind === "home" && !isDefault ? { absolute: heading } : heading;
  const text = isDefault && kind === "home" ? undefined : description(kind, division);
  const image = {
    url: "/photos/hero-home.jpg",
    width: 1600,
    height: 900,
    alt: "A Futsoul player in purple runs with the ball during a Bristol youth futsal match.",
  };
  return {
    ...(title ? { title } : {}),
    ...(text ? { description: text } : {}),
    alternates: { canonical },
    openGraph: {
      url: canonical,
      images: [image],
      ...(heading ? { title: heading } : {}),
      ...(text ? { description: text } : {}),
    },
    twitter: {
      card: "summary_large_image",
      images: [image.url],
      ...(heading ? { title: heading } : {}),
      ...(text ? { description: text } : {}),
    },
  };
}
