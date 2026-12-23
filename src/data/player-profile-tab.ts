export type PlayerProfileTab = "home" | "overview" | "attributes" | "form" | "reports" | "awards";

export function playerProfileTab(view: string | undefined): PlayerProfileTab {
  if (view === "overview" || view === "manager" || view === "profile") return "overview";
  if (view === "attributes" || view === "form" || view === "reports" || view === "awards") return view;
  return "home";
}
