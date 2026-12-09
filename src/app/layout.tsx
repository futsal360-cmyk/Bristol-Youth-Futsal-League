import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { memberSignedIn } from "@/lib/parents";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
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

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const showPlayers = await memberSignedIn();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white font-sans text-foreground">
        <SiteHeader showPlayers={showPlayers} />
        <main className="flex-1">{children}</main>
        <SiteFooter showPlayers={showPlayers} />
      </body>
    </html>
  );
}
