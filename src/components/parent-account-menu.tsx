"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { signOutParent } from "@/app/login/player/actions";

export function ParentAccountMenu({ name }: { name: string }) {
  const pathname = usePathname();
  const menuId = useId();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const firstName = name.trim().split(/\s+/)[0] || "Account";
  const onAccount = pathname.startsWith("/account");

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        className={`inline-flex h-9 max-w-[7.5rem] items-center justify-center gap-1 rounded-full px-3 text-sm font-semibold text-white ${
          onAccount || open ? "bg-[#5c2d91]" : "bg-[#5c2d91]/90 hover:bg-[#5c2d91]"
        }`}
        aria-expanded={open}
        aria-controls={menuId}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="truncate sm:hidden">Account</span>
        <span className="hidden truncate sm:inline">{firstName}</span>
        <span aria-hidden="true" className="text-[0.65rem]">
          {open ? "▴" : "▾"}
        </span>
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 top-[calc(100%+0.4rem)] z-50 w-52 rounded-2xl border border-line bg-white p-1.5 shadow-lg"
        >
          <Link
            href="/account"
            role="menuitem"
            className="block rounded-xl px-3 py-2 text-sm font-semibold text-brand hover:bg-[#5c2d91]/10"
            onClick={() => setOpen(false)}
          >
            My player profile
          </Link>
          <Link
            href="/membership"
            role="menuitem"
            className="block rounded-xl px-3 py-2 text-sm font-semibold text-brand hover:bg-[#5c2d91]/10"
            onClick={() => setOpen(false)}
          >
            Register another player
          </Link>
          <form action={signOutParent}>
            <button
              type="submit"
              role="menuitem"
              className="block w-full rounded-xl px-3 py-2 text-left text-sm font-semibold text-brand hover:bg-[#5c2d91]/10"
            >
              Sign out
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
