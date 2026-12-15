"use client";

import { useEffect } from "react";

export function SeniorsApp() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/seniors-sw.js").catch(() => {});
  }, []);
  return null;
}

export function SeniorsInstallHint() {
  return (
    <p className="seniors-install-hint mt-4 max-w-xl text-sm leading-6 text-[#9aa6b6]">
      Add this site to your phone&apos;s home screen. The Futsal 360 icon opens here, then your page and the awards cabinet.
    </p>
  );
}
