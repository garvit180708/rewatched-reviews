"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const QUOTES = [
  { text: "Here's looking at you, kid.", film: "Casablanca", year: 1942 },
  { text: "I'll be back.", film: "The Terminator", year: 1984 },
  { text: "May the Force be with you.", film: "Star Wars", year: 1977 },
  { text: "There's no place like home.", film: "The Wizard of Oz", year: 1939 },
  { text: "Why so serious?", film: "The Dark Knight", year: 2008 },
  { text: "To infinity and beyond!", film: "Toy Story", year: 1995 },
  { text: "You talkin' to me?", film: "Taxi Driver", year: 1976 },
  { text: "Show me the money!", film: "Jerry Maguire", year: 1996 },
];

// After a review is logged: spotlight, marquee bulbs and a movie line.
export default function QuoteFlash({
  open,
  onClose,
  movieTitle,
}: {
  open: boolean;
  onClose: () => void;
  movieTitle?: string;
}) {
  const [quote, setQuote] = useState(QUOTES[0]);
  useEffect(() => {
    if (open) setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]); // random only on the client
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(onClose, 4000);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", esc);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="status"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] grid cursor-pointer place-items-center bg-black/85 p-6 text-center"
        >
          <div aria-hidden className="beam-core pointer-events-none absolute inset-x-0 top-0 h-[90vh]" />
          <div className="relative w-full max-w-3xl py-10">
            <div aria-hidden className="relative mx-auto mb-8 h-2 w-full">
              <span className="bulbs absolute inset-0" />
              <span className="bulbs bulbs-b absolute inset-0" />
            </div>
            <p className="font-marquee text-5xl uppercase leading-tight tracking-wide text-cream [text-shadow:0_0_14px_rgba(245,158,11,.85),0_0_34px_rgba(245,158,11,.4)] sm:text-7xl">
              {quote.text.split(" ").map((word, i) => (
                <motion.span
                  key={i}
                  className="mr-[0.25em] inline-block"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: [0, 1, 0.5, 1], y: 0 }}
                  transition={{ duration: 0.6, delay: 0.35 + i * 0.16 }}
                >
                  {word}
                </motion.span>
              ))}
            </p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.4 }}
              className="mt-5 font-ticket text-sm uppercase tracking-[0.25em] text-marquee"
            >
              {quote.film}, {quote.year}
            </motion.p>
            {movieTitle && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.9 }} className="mt-8 text-sm text-smoke">
                Logged: {movieTitle}
              </motion.p>
            )}
            <div aria-hidden className="relative mx-auto mt-8 h-2 w-full">
              <span className="bulbs bulbs-b absolute inset-0" />
              <span className="bulbs absolute inset-0" />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
