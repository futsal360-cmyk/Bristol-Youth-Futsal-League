"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { isMatchCentrePath, site, visibleNavLinks } from "@/data/site";
import { BrandMark } from "@/components/brand-mark";
import { ParentAccountMenu } from "@/components/parent-account-menu";

function isCurrent(pathname: string, href: string) {
  if (href === "/fixtures") return isMatchCentrePath(pathname);
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export type AccountLink = { href: string; label: string; shortLabel: string };

export function SiteHeaderFallback() {
  return <Header pathname="" showPlayers={false} accountLinks={[]} parentName={null} />;
}

export function SiteHeader({
  showPlayers,
  accountLinks = [],
  parentName = null,
}: {
  showPlayers: boolean;
  accountLinks?: AccountLink[];
  parentName?: string | null;
}) {
  const pathname = usePathname();
  return <Header pathname={pathname} showPlayers={showPlayers} accountLinks={accountLinks} parentName={parentName} />;
}

function Header({
  pathname,
  showPlayers,
  accountLinks,
  parentName,
}: {
  pathname: string;
  showPlayers: boolean;
  accountLinks: AccountLink[];
  parentName: string | null;
}) {
  const links = visibleNavLinks(showPlayers);
  const [menuOpen, setMenuOpen] = useState(false);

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
          <BrandMark priority className="h-9 w-9 shrink-0" />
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
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={current ? "page" : undefined}
                  className={itemClass(current)}
                >
                  {link.label}
                </Link>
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
          {accountLinks.length === 0 && !parentName ? (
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
          {parentName ? <ParentAccountMenu name={parentName} /> : null}
        </div>
      </div>
      {menuOpen ? (
        <nav id="mobile-menu" aria-label="Menu" className="absolute left-0 right-0 top-full z-50 border-b border-line bg-white px-3 py-3 shadow-lg xl:hidden">
          <ul className="grid gap-1">
            {links.map((link) => {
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
