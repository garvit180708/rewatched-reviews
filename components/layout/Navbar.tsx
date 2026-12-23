"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Bookmark, ChevronDown, Clapperboard, Home, LogOut, Plus, Puzzle, Search, ThumbsUp, User } from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";
import Avatar from "@/components/ui/Avatar";
import CinemaRopeLever from "@/components/cinema/CinemaRopeLever";
import { MarqueeLights } from "@/components/cinema/theater";
import { useLikes } from "@/components/films/useLikes";
import { posterUrl } from "@/lib/trakt";
import Logo from "@/components/ui/Logo";
import { openSearch } from "@/components/layout/SearchPalette";

const links = [
  { href: "/films", label: "Films" },
  { href: "/lists", label: "Lists" },
  { href: "/guess", label: "Guess" },
  { href: "/diary", label: "Diary" },
  { href: "/watchlist", label: "Watchlist" },
];

export default function Navbar() {
  const pathname = usePathname() ?? "";
  const { data: session, isPending } = useSession();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const user = session?.user as any;
  const profile = user ? `/profile/${user.username}` : "/sign-in";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300 ${
          scrolled ? "border-line bg-void/85 backdrop-blur-xl" : "border-transparent"
        }`}
      >
        <MarqueeLights count={28} className="absolute inset-x-6 top-1" />
        <CinemaRopeLever className="absolute right-4 top-0 hidden md:flex" />
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6 md:gap-3 md:pr-16 lg:gap-6 xl:pr-6">
          <Logo />
          <nav aria-label="Main" className="hidden items-center md:flex">
            {links.map((l) => {
              const on = pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={on ? "page" : undefined}
                  className={`relative flex h-16 items-center whitespace-nowrap px-2.5 text-sm lg:px-3 font-medium transition-colors ${on ? "text-bone" : "text-smoke hover:text-bone"}`}
                >
                  {l.label}
                  {on && <motion.span layoutId="nav-active" className="absolute inset-x-2.5 bottom-0 lg:inset-x-3 h-0.5 rounded-full bg-marquee" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => openSearch()}
              aria-label="Search films and series"
              className="flex h-10 min-w-10 items-center justify-center gap-2 rounded-lg px-2 text-sm text-smoke transition-colors hover:bg-curtain hover:text-bone lg:border lg:border-line-strong lg:px-3"
            >
              <Search size={18} aria-hidden />
              <span className="hidden lg:inline">Search</span>
              <kbd className="hidden rounded bg-curtain px-1.5 py-0.5 font-body text-xs text-ash lg:inline">Ctrl K</kbd>
            </button>
            {!isPending && user && (
              <>
                <button type="button" onClick={() => openSearch("log")} className="btn btn-primary hidden !h-10 !px-4 md:inline-flex">
                  <Plus size={16} aria-hidden /> Log
                </button>
                <UserMenu user={user} />
              </>
            )}
            {!isPending && !user && (
              <>
                <Link href="/sign-in" className="flex h-10 items-center whitespace-nowrap px-3 text-sm font-medium text-smoke transition-colors hover:text-bone">Sign in</Link>
                <Link href="/sign-up" className="btn btn-primary !h-10 !px-4">Join</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Phones get a thumb-reach tab bar instead of a hidden menu. */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-void/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        <div className="mx-auto grid h-16 max-w-md grid-cols-5">
          <Tab href="/" label="Home" on={pathname === "/"} icon={<Home size={20} />} />
          <Tab href="/films" label="Films" on={pathname.startsWith("/films")} icon={<Clapperboard size={20} />} />
          <button type="button" onClick={() => openSearch("log")} aria-label="Log a film" className="flex items-center justify-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-bone transition-transform active:scale-90"><Plus size={22} /></span>
          </button>
          <Tab href="/guess" label="Guess" on={pathname.startsWith("/guess")} icon={<Puzzle size={20} />} />
          <Tab href={profile} label={user ? "You" : "Sign in"} on={pathname.startsWith("/profile") || pathname === "/sign-in"} icon={<User size={20} />} />
        </div>
      </nav>
    </>
  );
}

function Tab({ href, label, icon, on }: { href: string; label: string; icon: React.ReactNode; on: boolean }) {
  return (
    <Link href={href} aria-current={on ? "page" : undefined} className={`flex flex-col items-center justify-center gap-1 text-xs transition-colors ${on ? "text-marquee" : "text-smoke"}`}>
      {icon}
      {label}
    </Link>
  );
}

function UserMenu({ user }: { user: any }) {
  const router = useRouter();
  const pathname = usePathname();
  const { likes } = useLikes();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const item = "flex h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm text-smoke transition-colors hover:bg-curtain hover:text-bone";
  return (
    <div ref={root} className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="Your account" className="flex h-10 items-center gap-1.5 rounded-lg px-1.5 text-smoke transition-colors hover:bg-curtain hover:text-bone">
        <Avatar user={user} className="h-7 w-7 text-xs" />
        <ChevronDown size={14} aria-hidden className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-12 w-72 origin-top-right animate-unfold rounded-xl border border-line-strong bg-reel p-1.5 shadow-2xl">
          <p className="truncate px-3 pb-2 pt-1.5 text-sm font-medium text-bone">{user.name}</p>
          <div className="mb-1.5 rounded-lg bg-void/60 p-3">
            <Link href="/liked" className="flex items-center gap-2 text-sm font-medium text-bone hover:text-marquee">
              <ThumbsUp size={15} aria-hidden className="text-marquee" /> Liked films
              <span className="ml-auto text-xs tabular-nums text-smoke">{likes.length > 0 ? `See all ${likes.length}` : ""}</span>
            </Link>
            {likes.length > 0 ? (
              <ul className="mt-3 flex gap-1.5 [perspective:500px]">
                {likes.slice(0, 5).map((f) => (
                  <li key={f.imdbId} className="w-[46px]">
                    <Link href={`/movie/${f.imdbId}`} title={f.movieTitle} className="block rounded transition-transform duration-300 [transform:rotateY(-18deg)] hover:[transform:translateZ(60px)] focus-visible:[transform:translateZ(60px)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={posterUrl(f.moviePoster)} alt={f.movieTitle} className="aspect-[2/3] w-full rounded object-cover shadow-lg" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-smoke">Give a film a thumbs up and it shows here.</p>
            )}
          </div>
          <Link href={`/profile/${user.username}`} className={item}><User size={16} aria-hidden /> Profile</Link>
          <Link href="/diary" className={item}><BookOpen size={16} aria-hidden /> Diary</Link>
          <Link href="/watchlist" className={item}><Bookmark size={16} aria-hidden /> Watchlist</Link>
          <button
            type="button"
            onClick={async () => {
              await signOut();
              router.push("/");
              router.refresh();
            }}
            className={item}
          >
            <LogOut size={16} aria-hidden /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}
