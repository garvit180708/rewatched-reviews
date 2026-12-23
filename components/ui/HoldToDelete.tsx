"use client";

import { useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";

const HOLD_MS = 1000;

/** Deletes only after being held down for a second. Letting go early cancels. */
export default function HoldToDelete({
  onDelete,
  what,
  label = "Hold to delete",
}: {
  onDelete: () => Promise<unknown> | void;
  /** What gets deleted, for screen readers. */
  what: string;
  label?: string;
}) {
  const [state, setState] = useState<"idle" | "holding" | "deleting">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  async function run() {
    setState("deleting");
    try {
      await onDelete();
    } finally {
      if (mounted.current) setState("idle");
    }
  }
  function start() {
    if (state !== "idle") return;
    setState("holding");
    timer.current = setTimeout(run, HOLD_MS);
  }
  function cancel() {
    clearTimeout(timer.current);
    setState((s) => (s === "holding" ? "idle" : s));
  }

  return (
    <button
      type="button"
      disabled={state === "deleting"}
      aria-label={`${label}: ${what}`}
      onPointerDown={(e) => e.button === 0 && start()}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => e.preventDefault()} // a long press on touch would open a menu
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        if (!e.repeat) start();
      }}
      onKeyUp={cancel}
      onBlur={cancel}
      onClick={(e) => {
        // Screen readers send a click without a press, so they confirm instead of holding.
        if (e.detail === 0 && state === "idle" && window.confirm(`Delete ${what}?`)) run();
      }}
      className={`relative inline-flex h-10 shrink-0 touch-manipulation select-none items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-[color,border-color,transform] duration-200 [-webkit-touch-callout:none] ${
        state === "idle" ? "border-line-strong text-smoke hover:border-accent-soft hover:text-bone" : "scale-[0.97] border-accent text-bone"
      }`}
    >
      <span
        aria-hidden
        className="absolute inset-0 origin-left bg-accent"
        style={{
          transform: `scaleX(${state === "idle" ? 0 : 1})`,
          transition: `transform ${state === "holding" ? HOLD_MS : 200}ms linear`,
        }}
      />
      <Trash2 size={14} aria-hidden className="relative" />
      <span className="relative">{state === "deleting" ? "Deleting…" : state === "holding" ? "Keep holding…" : label}</span>
    </button>
  );
}
