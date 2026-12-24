export type PlayerProfileTab = "overview" | "attributes" | "form" | "reports" | "awards";

export function playerProfileTab(view: string | undefined): PlayerProfileTab {
  if (view === "attributes" || view === "form" || view === "reports" || view === "awards") return view;
  return "overview";
}
