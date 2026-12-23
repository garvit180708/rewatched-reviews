"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";

/** Opens the trailer in a dialog. YouTube only loads after the click. */
export default function TrailerButton({ id, title }: { id: string; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => { setOpen(true); dialog.current?.showModal(); }} className="btn btn-ghost">
        <Play size={16} aria-hidden /> Watch trailer
      </button>
      <dialog
        ref={dialog}
        aria-label={`${title} trailer`}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className="m-auto w-[min(960px,calc(100vw-2rem))] bg-transparent p-0 text-bone"
      >
        <button type="button" onClick={() => dialog.current?.close()} className="btn btn-ghost mb-3 ml-auto flex">Close</button>
        <div className="aspect-video overflow-hidden rounded-xl bg-black">
          {open && (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
              title={`${title} trailer`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-full w-full"
            />
          )}
        </div>
      </dialog>
    </>
  );
}
