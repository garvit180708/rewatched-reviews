"use client";

import { useRef } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "framer-motion";

const REST = 76; // how far the handle sits from the middle, at the top and at the bottom
const BULBS = 5;

/**
 * A theatre dimmer. Slide the handle down (or tap, or press Enter) and the
 * bulbs come up one by one; at the bottom it calls `onPull`.
 */
export default function DimmerLever({ onPull, label, ready }: { onPull: () => void | Promise<void>; label: string; ready: boolean }) {
  const reduced = useReducedMotion();
  const y = useMotionValue(-REST);
  const drag = useRef<{ from: number; start: number; moved: boolean } | null>(null);
  const busy = useRef(false);

  const level = useTransform(y, [-REST, REST], [0, 1]);
  const glow = useTransform(level, (l) => l * 0.9);
  // The handle tips as it is pushed, like something with weight behind it.
  const tip = useTransform(y, [-REST, 0, REST], [10, 0, -14]);

  const back = () => animate(y, -REST, reduced ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 17 });

  async function pull() {
    if (busy.current) return;
    busy.current = true;
    const left = (REST - y.get()) / (REST * 2);
    await animate(y, REST, { duration: reduced ? 0 : 0.15 + left * 0.4, ease: "easeInOut" });
    navigator.vibrate?.(20);
    // The lights stay up while the log is being saved.
    await Promise.all([onPull(), new Promise((r) => setTimeout(r, reduced ? 0 : 350))]);
    await back();
    busy.current = false;
  }

  function release() {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    // A tap pulls it; a drag has to get most of the way down.
    if (!d.moved || y.get() > REST * 0.55) pull();
    else back();
  }

  return (
    <div className="[perspective:700px]">
      <button
        type="button"
        data-no-magnet
        aria-label={label}
        title={label}
        onPointerDown={(e) => {
          if (busy.current || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { from: e.clientY, start: y.get(), moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dy = e.clientY - d.from;
          if (Math.abs(dy) > 5) d.moved = true;
          if (d.moved) y.set(Math.min(REST, Math.max(-REST, d.start + dy)));
        }}
        onPointerUp={release}
        onPointerCancel={() => {
          drag.current = null;
          back();
        }}
        onClick={(e) => e.detail === 0 && pull()} // keyboard and screen readers
        className="dimmer relative block h-60 w-[118px] cursor-grab touch-none select-none rounded-2xl p-[5px] active:cursor-grabbing"
      >
        <span aria-hidden className="dimmer-face absolute inset-[5px] overflow-hidden rounded-xl">
          <motion.span style={{ opacity: glow }} className="absolute inset-0 bg-[radial-gradient(ellipse_at_22%_50%,rgb(245_158_11/0.55),transparent_70%)]" />
        </span>
        {["left-3 top-3", "right-3 top-3", "bottom-3 left-3", "bottom-3 right-3"].map((at) => (
          <span key={at} aria-hidden className={`dimmer-screw absolute h-2 w-2 rounded-full ${at}`} />
        ))}

        {/* Track */}
        <span aria-hidden className="absolute left-1/2 top-1/2 h-[178px] w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black shadow-[inset_0_3px_6px_#000,0_0_0_1px_rgb(180_130_60/0.45),0_1px_0_1px_rgb(255_255_255/0.08)]" />
        {Array.from({ length: BULBS }, (_, i) => (
          <Bulb key={i} level={level} at={i / (BULBS - 1)} ready={ready && i === 0} />
        ))}
        {Array.from({ length: 11 }, (_, i) => (
          <span key={i} aria-hidden style={{ top: 44 + i * 15.2 }} className={`absolute right-[18px] h-px bg-[#c9973a] ${i % 5 === 0 ? "w-3.5" : "w-2 opacity-60"}`} />
        ))}

        {/* Handle: its shadow lies on the plate, the grip floats above it */}
        <motion.span aria-hidden style={{ y }} className="absolute left-1/2 top-1/2 -ml-[42px] -mt-1 h-8 w-[84px] rounded-full bg-black/80 blur-md" />
        <motion.span aria-hidden style={{ y, z: 26, rotateX: tip }} className="dimmer-grip absolute left-1/2 top-1/2 -ml-[45px] -mt-[14px] flex h-7 w-[90px] items-center justify-center rounded-full">
          <span className="dimmer-velvet h-[22px] w-11 rounded-md" />
        </motion.span>
      </button>
    </div>
  );
}

function Bulb({ level, at, ready }: { level: MotionValue<number>; at: number; ready: boolean }) {
  const lit = useTransform(level, (l) => (l < 0.02 ? 0 : Math.min(1, Math.max(0, (l - at + 0.1) * 10))));
  return (
    <span aria-hidden style={{ top: 63 + at * 108 }} className="absolute left-[17px] h-3 w-3 rounded-full bg-[#33230f] shadow-[inset_0_1px_2px_#000,0_0_0_1.5px_#8a6426]">
      <motion.span style={{ opacity: lit }} className="dimmer-lit absolute inset-0 rounded-full" />
      <span className={`dimmer-lit absolute inset-0 rounded-full transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"}`} />
    </span>
  );
}
