"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { leagueLinks, site, visibleNavLinks } from "@/data/site";
import { BrandMark } from "@/components/brand-mark";

function isCurrent(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export type AccountLink = { href: string; label: string; shortLabel: string };

export function SiteHeader({
  showPlayers,
  accountLinks = [],
}: {
  showPlayers: boolean;
  accountLinks?: AccountLink[];
}) {
  return (
    <Suspense fallback={<Header pathname="" showPlayers={showPlayers} accountLinks={accountLinks} />}>
      <HeaderWithPath showPlayers={showPlayers} accountLinks={accountLinks} />
    </Suspense>
  );
}

function HeaderWithPath({
  showPlayers,
  accountLinks,
}: {
  showPlayers: boolean;
  accountLinks: AccountLink[];
}) {
  const pathname = usePathname();
  return <Header pathname={pathname} showPlayers={showPlayers} accountLinks={accountLinks} />;
}

function Header({
  pathname,
  showPlayers,
  accountLinks,
}: {
  pathname: string;
  showPlayers: boolean;
  accountLinks: AccountLink[];
}) {
  const links = visibleNavLinks(showPlayers).filter(
    (link) => !leagueLinks.some((item) => item.href === link.href),
  );
  const leagueCurrent = leagueLinks.some((link) => isCurrent(pathname, link.href));
  const [leaguePath, setLeaguePath] = useState<string | null>(null);
  const leagueOpen = leaguePath === pathname;
  const allLinks = visibleNavLinks(showPlayers);
  const itemClass = (current: boolean) =>
    `shrink-0 rounded-full px-3 py-2 text-sm font-semibold transition ${
      current ? "bg-[#5c2d91] text-white shadow-sm" : "text-brand hover:bg-[#5c2d91]/10"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 shadow-sm backdrop-blur">
      <div className="h-1 bg-warm" />
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-2 sm:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-2 text-brand sm:gap-3">
          <BrandMark className="h-8 w-8 shrink-0" />
          <span className="flex min-w-0 items-baseline gap-2 whitespace-nowrap leading-none">
            <span className="shrink-0 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-accent-deep sm:text-xs">
              {site.shortName}
            </span>
            <span className="truncate text-sm font-semibold sm:text-base">{site.name}</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {accountLinks.length === 0 ? (
            <Link
              href="/login"
              className="inline-flex rounded-full border border-brand/15 px-3 py-2 text-sm font-semibold text-brand transition hover:border-brand hover:bg-brand/5 sm:px-4"
            >
              Login
            </Link>
          ) : null}
          <Link
            href="/membership"
            className="btn h-10 px-3 text-sm sm:px-4"
          >
            <span className="sm:hidden">Join</span>
            <span className="hidden sm:inline">New Membership</span>
          </Link>
          {accountLinks.map((link) => {
            const current = isCurrent(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={current ? "page" : undefined}
                className="btn h-10 px-3 text-sm sm:px-4"
              >
                <span className="sm:hidden">{link.shortLabel}</span>
                <span className="hidden sm:inline">{link.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <nav
        className="flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] xl:hidden [&::-webkit-scrollbar]:hidden"
        aria-label="Primary"
      >
        {allLinks.map((link) => {
          const current = isCurrent(pathname, link.href);
          return (
            <Link key={link.href} href={link.href} aria-current={current ? "page" : undefined} className={itemClass(current)}>
              {link.label}
            </Link>
          );
        })}
      </nav>

      <nav
        className="mx-auto hidden max-w-7xl gap-1 px-5 pb-2 sm:px-8 xl:flex"
        aria-label="Primary"
      >
        {links.map((link) => {
          const current = isCurrent(pathname, link.href);
          const item = (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current ? "page" : undefined}
              className={itemClass(current)}
            >
              {link.label}
            </Link>
          );
          if (link.href !== "/") return item;
          return (
            <span key={link.href} className="contents">
              {item}
              <span
                className="relative"
                onMouseEnter={() => setLeaguePath(pathname)}
                onMouseLeave={() => setLeaguePath(null)}
              >
                <button
                  type="button"
                  className={`inline-flex items-center gap-1 ${itemClass(leagueCurrent || leagueOpen)}`}
                  aria-expanded={leagueOpen}
                  aria-controls="league-menu"
                  onClick={() => setLeaguePath(leagueOpen ? null : pathname)}
                >
                  League
                  <span aria-hidden="true" className="text-[0.65rem]">
                    ▾
                  </span>
                </button>
                <div className={`absolute left-0 top-full z-50 pt-2 ${leagueOpen ? "block" : "hidden"}`}>
                  <div id="league-menu" className="min-w-48 rounded-2xl border border-line bg-white p-2 shadow-lg">
                    {leagueLinks.map((entry) => {
                      const selected = isCurrent(pathname, entry.href);
                      return (
                        <Link
                          key={entry.href}
                          href={entry.href}
                          aria-current={selected ? "page" : undefined}
                          className={`block rounded-xl px-3 py-2 text-sm font-semibold ${
                            selected ? "bg-[#5c2d91] text-white" : "text-brand hover:bg-[#5c2d91]/10"
                          }`}
                          onClick={() => setLeaguePath(null)}
                        >
                          {entry.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </span>
            </span>
          );
        })}
      </nav>

    </header>
  );
}
