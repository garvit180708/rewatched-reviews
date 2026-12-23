// Spinning cinema reel, shown while a page or its data is loading.
const HOLES = [0, 60, 120, 180, 240, 300];

export default function FilmReelLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-4 px-6 py-20">
      <svg aria-hidden viewBox="0 0 64 64" className="h-16 w-16 animate-spin text-marquee [animation-duration:1.6s]">
        <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="4" />
        {HOLES.map((deg) => (
          <circle key={deg} cx="32" cy="15" r="7" fill="currentColor" opacity="0.35" transform={`rotate(${deg} 32 32)`} />
        ))}
        <circle cx="32" cy="32" r="5" fill="currentColor" />
      </svg>
      <p className="text-sm text-smoke">{label}</p>
    </div>
  );
}
