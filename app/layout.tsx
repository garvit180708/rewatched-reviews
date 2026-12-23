import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Bebas_Neue, Courier_Prime, Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import SearchPalette from "@/components/layout/SearchPalette";
import { TheaterProvider } from "@/components/cinema/theater";
import LogCelebration from "@/components/cinema/LogCelebration";
import MagneticCursor from "@/components/cinema/MagneticCursor";
import Logo from "@/components/ui/Logo";

const marquee = Bebas_Neue({ subsets: ["latin"], variable: "--font-marquee", weight: "400" });
const ticket = Courier_Prime({ subsets: ["latin"], variable: "--font-ticket", weight: ["400", "700"] });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: { default: "Rewatched", template: "%s · Rewatched" },
  description: "Log the films and series you watch, rate and review them, build ranked lists, and name the hidden film of the day.",
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = { themeColor: "#0a0a0b", colorScheme: "dark", viewportFit: "cover" };

const footerLinks = [
  ["/films", "Films"],
  ["/lists", "Lists"],
  ["/guess", "Daily guess"],
  ["/diary", "Diary"],
  ["/watchlist", "Watchlist"],
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${marquee.variable} ${ticket.variable}`}>
      <body className="min-h-screen overflow-x-clip bg-void font-body text-bone antialiased">
        <a href="#main" className="btn btn-primary fixed left-4 top-2 z-[100] -translate-y-20 focus:translate-y-0">Skip to content</a>
        <TheaterProvider>
        <div className="relative isolate flex min-h-screen flex-col pb-16 md:pb-0">
          <Navbar />
          <main id="main" className="flex-1 pt-16">{children}</main>
          <footer className="mt-20 border-t border-line">
            <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
              <div>
                <Logo />
                <p className="mt-3 text-sm text-smoke">Made by <span className="text-bone">Garvit Biyani</span></p>
                <p className="mt-1 text-xs text-ash">Rewatched uses Trakt but is not endorsed or certified by Trakt.</p>
              </div>
              <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
                {footerLinks.map(([href, label]) => (
                  <Link key={href} href={href} className="py-1 text-sm text-smoke transition-colors hover:text-bone">{label}</Link>
                ))}
              </nav>
            </div>
          </footer>
        </div>
        </TheaterProvider>
        <SearchPalette />
        <MagneticCursor />
        <LogCelebration />
      </body>
    </html>
  );
}
