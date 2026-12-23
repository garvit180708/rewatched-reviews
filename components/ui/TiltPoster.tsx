"use client";

import { useRef } from "react";
import { posterUrl } from "@/lib/trakt";

const MAX = 11; // degrees

/** A poster that leans toward the cursor in 3D. Styles live in globals.css (.tilt). */
export default function TiltPoster({
  poster,
  title,
  tint,
  eager,
  children,
}: {
  poster?: string | null;
  title: string;
  tint?: string | null;
  eager?: boolean;
  children?: React.ReactNode;
}) {
  const card = useRef<HTMLDivElement>(null);

  function move(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || !card.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    const s = card.current.style;
    s.setProperty("--rx", `${((0.5 - y) * 2 * MAX).toFixed(1)}deg`);
    s.setProperty("--ry", `${((x - 0.5) * 2 * MAX).toFixed(1)}deg`);
    s.setProperty("--gx", `${(x * 100).toFixed(0)}%`);
    s.setProperty("--gy", `${(y * 100).toFixed(0)}%`);
  }
  function leave() {
    card.current?.style.setProperty("--rx", "0deg");
    card.current?.style.setProperty("--ry", "0deg");
  }

  return (
    <div className="tilt-scene" onPointerMove={move} onPointerLeave={leave}>
      <div ref={card} className="tilt aspect-[2/3] rounded-lg bg-reel" style={{ "--tint": tint ?? "#000" } as React.CSSProperties}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={posterUrl(poster)}
          alt={`${title} poster`}
          loading={eager ? "eager" : "lazy"}
          referrerPolicy="no-referrer"
          draggable={false}
          className="h-full w-full rounded-lg object-cover"
        />
        <span aria-hidden className="tilt-glare rounded-lg" />
        {children}
      </div>
    </div>
  );
}
