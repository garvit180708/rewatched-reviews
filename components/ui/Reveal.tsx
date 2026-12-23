"use client";

import { useEffect, useRef } from "react";

// Wraps a group of items. When it scrolls into view, each child rises in
// with a 35ms stagger. The animation itself lives in globals.css (.reveal).
export default function Reveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        Array.from(el.children).forEach((child, i) => {
          (child as HTMLElement).style.animationDelay = `${Math.min(i, 10) * 35}ms`;
        });
        el.classList.add("in");
        observer.disconnect();
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  );
}
