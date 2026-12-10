"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const leagueOpen = leaguePath === pathname;
  const allLinks = visibleNavLinks(showPlayers);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);
  const itemClass = (current: boolean) =>
    `shrink-0 rounded-full px-3 py-2 text-sm font-semibold transition ${
      current ? "bg-[#5c2d91] text-white shadow-sm" : "text-brand hover:bg-[#5c2d91]/10"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 shadow-sm backdrop-blur">
      <div className="h-1 bg-warm" />
      <div className="relative mx-auto flex max-w-7xl items-center py-1.5 pl-2 pr-4 sm:pl-3 sm:pr-8">
        <Link href="/" className="mr-2 flex min-w-0 flex-1 items-center gap-2 text-brand sm:mr-12 sm:flex-none">
          <BrandMark className="h-9 w-9 shrink-0" />
          <span className="min-w-0 leading-none">
            <span className="block truncate text-xs font-semibold uppercase tracking-[0.14em] text-accent-deep">
              {site.shortName}
            </span>
            <span className="mt-0.5 block truncate text-[0.65rem] font-semibold leading-tight sm:text-xs">
              {site.name}
            </span>
          </span>
        </Link>

        <nav className="hidden min-w-0 flex-1 items-center gap-1 xl:flex" aria-label="Primary">
          <div className="flex items-center gap-1">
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
          </div>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <button
            type="button"
            className={`inline-flex items-center gap-1 xl:hidden ${itemClass(menuOpen)}`}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            Menu
            <span aria-hidden="true" className="text-[0.65rem]">
              {menuOpen ? "▴" : "▾"}
            </span>
          </button>
          {accountLinks.length === 0 ? (
            <Link
              href="/login"
              className="inline-flex rounded-full border border-brand/15 px-3 py-1.5 text-sm font-semibold text-brand transition hover:border-brand hover:bg-brand/5"
            >
              Login
            </Link>
          ) : null}
          <Link href="/membership" className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-[#5c2d91] px-3 text-sm font-semibold text-white">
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
                className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-[#5c2d91] px-3 text-sm font-semibold text-white"
              >
                <span className="sm:hidden">{link.shortLabel}</span>
                <span className="hidden sm:inline">{link.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
      {menuOpen ? (
        <nav id="mobile-menu" aria-label="Menu" className="absolute left-0 right-0 top-full z-50 border-b border-line bg-white px-3 py-3 shadow-lg xl:hidden">
          <ul className="grid gap-1">
            {allLinks.map((link) => {
              const current = isCurrent(pathname, link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={current ? "page" : undefined}
                    className={`block rounded-xl px-3 py-2.5 text-sm font-semibold ${
                      current ? "bg-[#5c2d91] text-white" : "text-brand hover:bg-[#5c2d91]/10"
                    }`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
