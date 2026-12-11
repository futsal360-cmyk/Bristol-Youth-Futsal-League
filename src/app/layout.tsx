import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader, SiteHeaderFallback } from "@/components/site-header";
import { viewerAccess } from "@/lib/parents";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Bristol Youth Futsal League",
    template: "%s | Bristol Youth Futsal League",
  },
  description:
    "Developing the next generation of futsal talent. The homepage of the Bristol Youth Futsal League.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white font-sans text-foreground">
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
  return <SiteHeader showPlayers={access.showPlayers} accountLinks={access.links} />;
}

async function SignedInFooter() {
  return <SiteFooter showPlayers={(await viewerAccess()).showPlayers} />;
}
