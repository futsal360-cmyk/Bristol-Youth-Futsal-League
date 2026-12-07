import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "League Tables",
};

export default function LeagueTablesPage() {
  return (
    <PlaceholderPage
      eyebrow="Coming soon"
      title="League tables"
      description="All seven divisions are listed on the homepage. No results have been added, so those tables are not ranked."
    />
  );
}
