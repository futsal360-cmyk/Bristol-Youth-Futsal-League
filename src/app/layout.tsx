import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist } from "next/font/google";
import Script from "next/script";
import { SeniorsApp } from "@/components/seniors-app";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader, SiteHeaderFallback } from "@/components/site-header";
import { viewerAccess } from "@/lib/parents";
import { siteOrigin } from "@/lib/site-origin";
import "./globals.css";

const origin = siteOrigin();
const shareImage = {
  url: "/photos/hero-home.jpg",
  width: 1600,
  height: 900,
  alt: "A Futsoul player in purple runs with the ball during a Bristol youth futsal match.",
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: {
    default: "Bristol Youth Futsal League tables, fixtures and results",
    template: "%s | Bristol Youth Futsal League",
  },
  description:
    "League tables, fixtures, and results for the Bristol Youth Futsal League, the Winter League for youth futsal around Bristol.",
  alternates: { canonical: new URL(origin) },
  openGraph: {
    siteName: "Bristol Youth Futsal League",
    type: "website",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    images: [shareImage.url],
  },
  appleWebApp: {
    capable: true,
    title: "Futsal 360",
    statusBarStyle: "black-translucent",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} h-full antialiased`}
    >
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
      </head>
      <body className="flex min-h-full flex-col bg-white font-sans text-foreground">
        <Script id="seniors-install-prompt" strategy="beforeInteractive">{`
          window.addEventListener("beforeinstallprompt", function (event) {
            event.preventDefault();
            window.__seniorsInstallPrompt = event;
          });
        `}</Script>
        <Script id="seniors-app-launch" strategy="beforeInteractive">{`
          (function () {
            var standalone = window.matchMedia("(display-mode: standalone)").matches || ("standalone" in navigator && navigator.standalone);
            var path = window.location.pathname;
            var params = new URLSearchParams(window.location.search);
            if (standalone || params.get("app") === "1" || path === "/seniors/app") {
              document.documentElement.dataset.seniorsApp = "true";
            }
            if (!standalone) return;
            if (path === "/seniors" || path === "/login/seniors") {
              window.location.replace("/seniors/app");
              return;
            }
            if (/^\\/seniors\\/(?!app$|leaderboard$|review$|youth$)[^/]+$/.test(path) && params.get("app") !== "1") {
              params.set("app", "1");
              window.location.replace(path + "?" + params.toString());
            }
          })();
        `}</Script>
        <SeniorsApp />
        <Suspense fallback={<SiteHeaderFallback />}>
          <SignedInHeader />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Suspense fallback={<SiteFooter showPlayers={false} />}>
          <SignedInFooter />
        </Suspense>
      </body>
    </html>
  );
}

async function SignedInHeader() {
  const access = await viewerAccess();
  return <SiteHeader showPlayers={access.showPlayers} accountLinks={access.links} parentName={access.parentName} />;
}

async function SignedInFooter() {
  return <SiteFooter showPlayers={(await viewerAccess()).showPlayers} />;
}
