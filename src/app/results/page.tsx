import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "Results",
};

export default function ResultsPage() {
  return (
    <PlaceholderPage
      eyebrow="Coming soon"
      title="Results"
      description="Completed scores will be published here. No results have been added yet."
    />
  );
}
