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
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const [leaguePath, setLeaguePath] = useState<string | null>(null);
  const open = menuPath === pathname;
  const leagueOpen = leaguePath === pathname;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="h-1 bg-warm" />
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link href="/" className="flex items-center gap-3 text-brand">
          <BrandMark />
          <span className="leading-tight">
            <span className="block text-xs font-semibold uppercase tracking-[0.16em] text-accent-deep">
              {site.shortName}
            </span>
            <span className="block text-sm font-semibold sm:text-base">
              {site.name}
            </span>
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
            className="inline-flex rounded-full bg-accent px-3 py-2 text-sm font-semibold text-[#1a1a1a] shadow-sm transition hover:bg-accent-deep sm:px-4"
          >
            New Membership
          </Link>
          {accountLinks.map((link) => {
            const current = isCurrent(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={current ? "page" : undefined}
                className={`inline-flex rounded-full px-3 py-2 text-sm font-semibold text-white shadow-sm transition sm:px-4 ${
                  current ? "bg-brand-deep" : "bg-brand hover:bg-brand-deep"
                }`}
              >
                <span className="sm:hidden">{link.shortLabel}</span>
                <span className="hidden sm:inline">{link.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-brand xl:hidden"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setMenuPath(open ? null : pathname)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <span aria-hidden="true" className="flex flex-col gap-1.5">
              <span className="block h-0.5 w-4 bg-current" />
              <span className="block h-0.5 w-4 bg-current" />
              <span className="block h-0.5 w-4 bg-current" />
            </span>
          </button>
        </div>
      </div>

      <nav
        className="mx-auto hidden max-w-7xl gap-1 px-5 pb-4 sm:px-8 xl:flex"
        aria-label="Primary"
      >
        {links.map((link) => {
          const current = isCurrent(pathname, link.href);
          const item = (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current ? "page" : undefined}
              className={`rounded-full px-3 py-2 text-sm font-semibold transition ${
                current
                  ? "bg-brand text-white"
                  : "text-foreground/80 hover:bg-brand/5 hover:text-brand"
              }`}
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
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold transition ${
                    leagueCurrent || leagueOpen
                      ? "bg-brand text-white"
                      : "text-foreground/80 hover:bg-brand/5 hover:text-brand"
                  }`}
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
                            selected ? "bg-brand text-white" : "text-brand hover:bg-brand/5"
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

      {open ? (
        <nav
          id="site-menu"
          aria-label="Mobile"
          className="border-t border-line px-5 py-4 xl:hidden"
        >
          <ul className="flex flex-col gap-1">
            {links.map((link) => {
              const current = isCurrent(pathname, link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={current ? "page" : undefined}
                    className={`block rounded-xl px-3 py-3 text-base font-semibold ${
                      current ? "bg-brand text-white" : "text-brand hover:bg-brand/5"
                    }`}
                  >
                    {link.label}
                  </Link>
                  {link.href === "/" ? (
                    <div className="mt-1">
                      <button
                        type="button"
                        className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-base font-semibold text-brand hover:bg-brand/5"
                        aria-expanded={leagueOpen}
                        onClick={() => setLeaguePath(leagueOpen ? null : pathname)}
                      >
                        League
                        <span aria-hidden="true">{leagueOpen ? "▴" : "▾"}</span>
                      </button>
                      {leagueOpen ? (
                        <ul className="mb-2 ml-3 border-l border-line pl-3">
                          {leagueLinks.map((item) => {
                            const selected = isCurrent(pathname, item.href);
                            return (
                              <li key={item.href}>
                                <Link
                                  href={item.href}
                                  aria-current={selected ? "page" : undefined}
                                  className={`block rounded-xl px-3 py-2 text-base font-semibold ${
                                    selected ? "bg-brand text-white" : "text-brand hover:bg-brand/5"
                                  }`}
                                >
                                  {item.label}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
