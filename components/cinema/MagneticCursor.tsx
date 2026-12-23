"use client";

import { useEffect } from "react";

const SELECTOR = "a[href], button, [role='button'], summary";
const RANGE = 64; // px around a control where it starts to lean toward the cursor
const PULL = 0.12; // share of the cursor offset it follows
const MAX = 4; // never moves further than this (px)

// Small clickable things lean gently toward the cursor. Uses the separate CSS
// `translate` property, so it never fights other transforms or animations.
export default function MagneticCursor() {
  useEffect(() => {
    if (matchMedia("(hover: none), (prefers-reduced-motion: reduce)").matches) return;

    const offset = new WeakMap<HTMLElement, { x: number; y: number }>();
    let mouse: { x: number; y: number } | null = null;
    let raf = 0;

    const tick = () => {
      let busy = false;
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        const cur = offset.get(el) ?? { x: 0, y: 0 };
        let tx = 0;
        let ty = 0;
        const r = el.getBoundingClientRect();
        const small = r.width < 240 && r.height < 90 && !el.closest("[data-no-magnet]");
        if (mouse && small) {
          const left = r.left - cur.x, top = r.top - cur.y; // rect without our own shift
          const right = left + r.width, bottom = top + r.height;
          const gap = Math.hypot(Math.max(left - mouse.x, 0, mouse.x - right), Math.max(top - mouse.y, 0, mouse.y - bottom));
          if (gap < RANGE) {
            tx = Math.max(-MAX, Math.min(MAX, (mouse.x - (left + r.width / 2)) * PULL));
            ty = Math.max(-MAX, Math.min(MAX, (mouse.y - (top + r.height / 2)) * PULL));
          }
        }
        cur.x += (tx - cur.x) * 0.18;
        cur.y += (ty - cur.y) * 0.18;
        const settled = Math.abs(tx - cur.x) < 0.05 && Math.abs(ty - cur.y) < 0.05;
        if (settled && tx === 0 && ty === 0) {
          if (offset.has(el)) { el.style.translate = ""; offset.delete(el); }
          return;
        }
        offset.set(el, cur);
        el.style.translate = `${cur.x.toFixed(2)}px ${cur.y.toFixed(2)}px`;
        if (!settled) busy = true;
      });
      raf = busy ? requestAnimationFrame(tick) : 0;
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const move = (e: PointerEvent) => { mouse = { x: e.clientX, y: e.clientY }; start(); };
    const leave = () => { mouse = null; start(); };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", start, { passive: true }); // controls move under a still cursor
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", start);
      document.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
