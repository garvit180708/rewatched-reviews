"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";

const ease: [number, number, number, number] = [0.77, 0, 0.175, 1];

// Velvet curtains close over the screen, then open again. Used to celebrate a logged review.
export default function CurtainSweep({ onClosed, onDone }: { onClosed: () => void; onDone: () => void }) {
  const [closing, setClosing] = useState(true);
  const handled = useRef(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClosed();
      onDone();
    }
    // Runs once, when the sweep starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function step() {
    if (!closing) return onDone();
    if (handled.current) return;
    handled.current = true;
    onClosed();
    setClosing(false);
  }

  return createPortal(
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      {(["left", "right"] as const).map((side) => {
        const away = side === "left" ? "-101%" : "101%";
        return (
          <motion.div
            key={side}
            initial={{ x: away }}
            animate={{ x: closing ? "0%" : away }}
            transition={{ duration: closing ? 0.7 : 0.9, delay: closing ? 0 : 0.25, ease }}
            onAnimationComplete={side === "left" ? step : undefined}
            className={`curtain pointer-events-auto absolute inset-y-0 w-[51%] ${side === "left" ? "curtain-l left-0" : "curtain-r right-0"}`}
          >
            <div className="valance absolute inset-x-0 top-0 h-9" />
          </motion.div>
        );
      })}
    </div>,
    document.body
  );
}
