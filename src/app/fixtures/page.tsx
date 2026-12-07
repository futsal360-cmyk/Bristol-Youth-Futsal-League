import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "Fixtures",
};

export default function FixturesPage() {
  return (
    <PlaceholderPage
      eyebrow="Coming soon"
      title="Fixtures"
      description="The full fixture list will live here. No match dates have been added yet."
    />
  );
}
