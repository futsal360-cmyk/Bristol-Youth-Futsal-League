export type PlayerProfileTab = "overview" | "attributes" | "form" | "reports" | "awards";

export function playerProfileTab(view: string | undefined, app = false): PlayerProfileTab {
  if (view === "overview" || view === "attributes" || view === "form" || view === "reports" || view === "awards") {
    return view;
  }
  return app ? "attributes" : "overview";
}
