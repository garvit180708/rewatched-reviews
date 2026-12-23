"use client";

import { useId, useState } from "react";

const PATH = "M12 2.5l2.9 6.5 7.1.6-5.4 4.7 1.7 7-6.3-3.9-6.3 3.9 1.7-7L2 9.6l7.1-.6L12 2.5z";

/** `outlined` keeps empty stars visible on the poster-coloured log form. */
function Star({ fill, size, outlined }: { fill: number; size: number; outlined?: boolean }) {
  const clip = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <path d={PATH} className={`fill-line-strong ${outlined ? "stroke-ash" : ""}`} />
      {fill > 0 && (
        <>
          <clipPath id={clip}><rect width={24 * fill} height="24" /></clipPath>
          <path d={PATH} fill="currentColor" clipPath={`url(#${clip})`} />
        </>
      )}
    </svg>
  );
}

const fillOf = (rating: number, i: number) => (rating >= i ? 1 : rating >= i - 0.5 ? 0.5 : 0);

export function StarDisplay({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="inline-flex text-marquee">
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} fill={fillOf(rating, i)} />)}
    </span>
  );
}

/** Half-star input: click a star's left or right half, or use the arrow keys. */
export function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? value;

  function at(e: React.PointerEvent | React.MouseEvent) {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.min(5, Math.max(0.5, Math.ceil(((e.clientX - r.left) / r.width) * 10) / 2));
  }

  return (
    <div className="flex items-center gap-3">
      <div
        role="slider"
        tabIndex={0}
        aria-label="Your rating"
        aria-valuemin={0}
        aria-valuemax={5}
        aria-valuenow={value}
        aria-valuetext={value ? `${value} stars` : "Not rated"}
        onClick={(e) => onChange(at(e))}
        onPointerMove={(e) => e.pointerType === "mouse" && setHover(at(e))}
        onPointerLeave={() => setHover(null)}
        onKeyDown={(e) => {
          const step = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }[e.key];
          if (!step) return;
          e.preventDefault();
          onChange(Math.min(5, Math.max(0.5, value + step)));
        }}
        className="flex h-11 cursor-pointer items-center rounded text-marquee"
      >
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} data-on={shown >= i - 0.5} className="star3d" style={{ transitionDelay: `${i * 30}ms` }}>
            <Star size={38} fill={fillOf(shown, i)} outlined />
          </span>
        ))}
      </div>
      <span className="text-lg font-semibold tabular-nums text-bone">{shown ? shown.toFixed(1) : ""}</span>
    </div>
  );
}
