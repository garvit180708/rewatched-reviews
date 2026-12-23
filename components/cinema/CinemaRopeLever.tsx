"use client";

import { useRef } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useTheater } from "./theater";

const CORD = 72; // resting cord length (px)
const PULL = 48; // downward drag that counts as a pull (px)

// A velvet rope you can drag anywhere in its range; it swings back on release.
// Pulling down fires onPull (default: toggle theater mode).
export default function CinemaRopeLever({
  className = "",
  onPull,
  label = "Pull cord to toggle theater mode",
}: {
  className?: string;
  onPull?: () => void;
  label?: string;
}) {
  const { isTheaterMode, toggle } = useTheater();
  const fire = onPull ?? toggle;
  const dragged = useRef(false); // a drag must not also count as a tap
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // The cord follows the tassel: rotate toward it, stretch to reach it.
  const angle = useTransform([x, y], ([lx, ly]: number[]) => (-Math.atan2(lx, CORD + ly) * 180) / Math.PI);
  const stretch = useTransform([x, y], ([lx, ly]: number[]) => Math.hypot(lx, CORD + ly) / CORD);

  const tug = () => {
    fire();
    animate(y, [0, 36, 0], { duration: 0.5, times: [0, 0.4, 1], ease: "easeOut" });
  };

  return (
    <motion.div
      className={`z-50 flex flex-col items-center ${className}`}
      style={{ transformOrigin: "50% 0%" }}
      animate={{ rotate: [-1.2, 1.2, -1.2] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
    >
      <span className="brass h-2 w-7 rounded-b-md" />
      <motion.div aria-hidden style={{ rotate: angle, transformOrigin: "50% 0%" }}>
        <motion.span
          className="rope block w-[6px]"
          style={{ height: CORD, scaleY: stretch, transformOrigin: "50% 0%" }}
        />
      </motion.div>
      <motion.button
        type="button"
        data-no-magnet
        aria-label={label}
        aria-pressed={onPull ? undefined : isTheaterMode}
        title={label}
        drag
        dragConstraints={{ top: 0, bottom: 90, left: -70, right: 70 }}
        dragElastic={0.12}
        dragMomentum={false}
        dragSnapToOrigin
        style={{ x, y }}
        whileHover={{ scale: 1.06 }}
        onPointerDown={() => (dragged.current = false)}
        onDragStart={() => (dragged.current = true)}
        onDragEnd={(_, info) => info.offset.y > PULL && fire()}
        onTap={() => !dragged.current && tug()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            tug();
          }
        }}
        className="-mt-px flex touch-none cursor-grab flex-col items-center rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-marquee active:cursor-grabbing"
      >
        <span className="brass h-3 w-3 rounded-full" />
        <span className="brass -mt-px h-5 w-4 [clip-path:polygon(20%_0,80%_0,100%_100%,0_100%)]" />
        <span className="tassel -mt-px h-12 w-6 rounded-b-md [clip-path:polygon(15%_0,85%_0,100%_100%,0_100%)]" />
      </motion.button>
    </motion.div>
  );
}
