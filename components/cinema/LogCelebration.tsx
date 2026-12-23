"use client";

import { useCallback, useEffect, useState } from "react";
import CurtainSweep from "@/components/cinema/CurtainSweep";
import QuoteFlash from "@/components/cinema/QuoteFlash";

const EVENT = "rewatched:logged";

/** Closes the curtains and shows a movie quote. Call after a log is saved. */
export function celebrateLog(movieTitle: string) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: movieTitle }));
}

/** Lives in the layout, because the film page refreshes while this plays. */
export default function LogCelebration() {
  const [title, setTitle] = useState("");
  const [curtain, setCurtain] = useState(false);
  const [quote, setQuote] = useState(false);
  const closeQuote = useCallback(() => setQuote(false), []);

  useEffect(() => {
    const onLogged = (e: Event) => {
      setTitle((e as CustomEvent).detail);
      setCurtain(true);
    };
    window.addEventListener(EVENT, onLogged);
    return () => window.removeEventListener(EVENT, onLogged);
  }, []);

  return (
    <>
      {curtain && <CurtainSweep onClosed={() => setQuote(true)} onDone={() => setCurtain(false)} />}
      <QuoteFlash open={quote} onClose={closeQuote} movieTitle={title} />
    </>
  );
}
