/** Ten bars, half a star each, from 0.5 to 5. */
export default function RatingHistogram({ ratings }: { ratings: number[] }) {
  if (ratings.length === 0) return null;
  const counts = Array.from({ length: 10 }, (_, i) => ratings.filter((r) => Math.round(r * 2) === i + 1).length);
  const max = Math.max(...counts);
  const average = ratings.reduce((a, b) => a + b, 0) / ratings.length;

  return (
    <div className="flex items-end gap-4">
      <div role="img" aria-label={`Average ${average.toFixed(1)} of 5 from ${ratings.length} ratings`} className="flex h-20 flex-1 items-end gap-1">
        {counts.map((c, i) => (
          <div key={i} title={`${(i + 1) / 2} stars: ${c}`} className="flex h-full flex-1 items-end">
            <div
              className="w-full origin-bottom animate-grow rounded-t-sm bg-marquee"
              style={{ height: `${Math.max(3, (c / max) * 100)}%`, opacity: c ? 1 : 0.2, animationDelay: `${i * 40}ms` }}
            />
          </div>
        ))}
      </div>
      <div className="shrink-0">
        <p className="font-marquee text-5xl leading-none text-bone">{average.toFixed(1)}</p>
        <p className="mt-1 text-xs tabular-nums text-smoke">{ratings.length} {ratings.length === 1 ? "rating" : "ratings"}</p>
      </div>
    </div>
  );
}
