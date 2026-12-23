import type { MovieFact } from "@/lib/wikipedia";
import { ArrowRightIcon } from "@/components/ui/Icons";

export default function FunFacts({ facts }: { facts: MovieFact[] }) {
  if (facts.length === 0) return null;

  return (
    <div className="mt-16">
      <h2 className="mb-1 text-xl font-semibold text-bone">
        Behind the scenes
      </h2>
      <p className="mb-4 text-sm text-smoke">
        From Wikipedia
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        {facts.map((fact) => (
          <div
            key={fact.label}
            className="rounded-xl border border-line bg-reel p-5"
          >
            <p className="mb-2 text-xs text-ash">
              {fact.label}
            </p>
            <p className="mb-2 font-display text-base text-bone">{fact.heading}</p>
            <p className="line-clamp-5 text-sm leading-relaxed text-bone/80">
              {fact.text}
            </p>
            <a
              href={fact.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-xs text-accent-soft hover:underline"
            >
              Read more on Wikipedia <ArrowRightIcon className="h-3.5 w-3.5" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
