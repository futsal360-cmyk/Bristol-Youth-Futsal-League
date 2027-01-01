import Link from "next/link";

export type MemberProfileView = "league" | "packing" | "reports" | "awards";

export function MemberProfileTabs({
  view,
  hrefFor,
}: {
  view: MemberProfileView;
  hrefFor: (view: MemberProfileView) => string;
}) {
  const item = (on: boolean) =>
    `inline-flex rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-white text-[#1a1204] shadow-[0_8px_20px_rgba(0,0,0,0.25)]" : "text-white/80 hover:bg-white/10 hover:text-white"}`;
  return (
    <div className="mt-5 sm:mt-8">
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">F360 Player Profile</p>
      <nav className="mt-3 inline-flex max-w-full flex-wrap gap-1 rounded-full border border-white/10 bg-black/30 p-1" aria-label="F360 Player Profile">
        <Link href={hrefFor("league")} aria-current={view === "league" ? "page" : undefined} className={item(view === "league")}>
          League stats
        </Link>
        <Link href={hrefFor("packing")} aria-current={view === "packing" ? "page" : undefined} className={item(view === "packing")}>
          Packing
        </Link>
        <Link href={hrefFor("reports")} aria-current={view === "reports" ? "page" : undefined} className={item(view === "reports")}>
          Coaches report
        </Link>
        <Link href={hrefFor("awards")} aria-current={view === "awards" ? "page" : undefined} className={item(view === "awards")}>
          Awards cabinet
        </Link>
      </nav>
    </div>
  );
}
