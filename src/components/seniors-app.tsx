"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function savedInstallPrompt() {
  return (window as Window & { __seniorsInstallPrompt?: InstallPromptEvent }).__seniorsInstallPrompt ?? null;
}

function storeInstallPrompt(event: InstallPromptEvent | null) {
  (window as Window & { __seniorsInstallPrompt?: InstallPromptEvent | null }).__seniorsInstallPrompt = event;
}

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
}

function isIos() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

export function SeniorsApp() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/seniors-sw.js").catch(() => {});
    }
    const mark = () => {
      const standalone = isStandalone();
      const appQuery = new URLSearchParams(window.location.search).get("app") === "1";
      document.documentElement.dataset.seniorsApp = standalone || appQuery || window.location.pathname === "/seniors/app" ? "true" : "false";
      if (!standalone) return;
      const path = window.location.pathname;
      const params = new URLSearchParams(window.location.search);
      if (path === "/seniors" || path === "/login/seniors") {
        window.location.replace("/seniors/app");
        return;
      }
      if (/^\/seniors\/(?!app$|leaderboard$|review$|youth$)[^/]+$/.test(path) && params.get("app") !== "1") {
        params.set("app", "1");
        window.location.replace(`${path}?${params.toString()}`);
      }
    };
    mark();
    const media = window.matchMedia("(display-mode: standalone)");
    media.addEventListener("change", mark);
    return () => media.removeEventListener("change", mark);
  }, []);
  return null;
}

export function SeniorsInstallHint() {
  return <SeniorsDownloadApp />;
}

export function SeniorsDownloadApp() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    setInstalled(isStandalone());
    setIos(isIos());
    setPromptEvent(savedInstallPrompt());
    const onPrompt = (event: Event) => {
      event.preventDefault();
      const prompt = event as InstallPromptEvent;
      storeInstallPrompt(prompt);
      setPromptEvent(prompt);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
      storeInstallPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return null;

  async function download() {
    const prompt = promptEvent ?? savedInstallPrompt();
    if (prompt) {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === "accepted") setInstalled(true);
      setPromptEvent(null);
      storeInstallPrompt(null);
      return;
    }
    setShowHelp(true);
  }

  return (
    <section className="seniors-install-hint mt-5 rounded-[1.75rem] border border-white/10 bg-[radial-gradient(circle_at_top,#1a2740_0%,#0c1118_72%)] px-5 py-5 text-[#e7edf4] shadow-[0_18px_40px_rgba(0,0,0,0.28)]">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Futsal 360 app</p>
      <h2 className="mt-2 text-2xl font-black tracking-tight text-white">Download the app</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#9aa6b6]">
        Keep your player card, awards, and coaches report on your phone. After you sign in, the app opens on your private page.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => void download()}
          className="inline-flex h-11 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-[#1a1204] transition hover:bg-[#f3d48a]"
        >
          Download app
        </button>
        <Link
          href="/seniors/app"
          className="inline-flex h-11 items-center justify-center rounded-full border border-white/20 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
        >
          Try the app
        </Link>
      </div>
      {ios || showHelp ? (
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#d5deea]">
          {ios
            ? "iPhone and iPad cannot install from this button. Tap Share, then Add to Home Screen. The Futsal 360 icon opens your player page."
            : "Use your browser menu and choose Install app or Add to Home Screen. The Futsal 360 icon opens your player page."}
        </p>
      ) : null}
    </section>
  );
}

export function SeniorsAppMode() {
  useEffect(() => {
    document.documentElement.dataset.seniorsApp = "true";
    return () => {
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
      document.documentElement.dataset.seniorsApp = standalone ? "true" : "false";
    };
  }, []);
  return null;
}

export function SeniorsPlayerAppNav({
  slug,
  view,
  team,
  app = false,
}: {
  slug: string;
  view: "card" | "awards" | "reports";
  team?: string;
  app?: boolean;
}) {
  const href = (next: "card" | "awards" | "reports") => {
    const params = new URLSearchParams();
    if (next === "awards") params.set("view", "awards");
    if (next === "reports") params.set("view", "reports");
    if (team) params.set("team", team);
    if (app) params.set("app", "1");
    const query = params.toString();
    return query ? `/seniors/${slug}?${query}` : `/seniors/${slug}`;
  };
  const item = (on: boolean) =>
    app
      ? `flex min-h-12 flex-1 flex-col items-center justify-center rounded-2xl px-2 py-2 text-[0.68rem] font-bold uppercase tracking-[0.12em] transition ${on ? "bg-white text-[#1a1204]" : "text-white/70"}`
      : `inline-flex rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-white text-[#1a1204] shadow-[0_8px_20px_rgba(0,0,0,0.25)]" : "text-white/80 hover:bg-white/10 hover:text-white"}`;
  return (
    <nav
      className={
        app
          ? "seniors-app-dock"
          : "seniors-app-only mt-5 max-w-full flex-wrap gap-1 rounded-full border border-white/10 bg-black/30 p-1"
      }
      aria-label="Player app"
    >
      <Link href={href("card")} aria-current={view === "card" ? "page" : undefined} className={item(view === "card")}>
        {app ? "Home" : "Player card"}
      </Link>
      <Link href={href("reports")} aria-current={view === "reports" ? "page" : undefined} className={item(view === "reports")}>
        {app ? "Report" : "Coaches report"}
      </Link>
      <Link href={href("awards")} aria-current={view === "awards" ? "page" : undefined} className={item(view === "awards")}>
        Awards
      </Link>
    </nav>
  );
}
