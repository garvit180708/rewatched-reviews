interface WikiSummary {
  title: string;
  extract: string;
  url: string;
}

async function fetchSummary(pageTitle: string): Promise<WikiSummary | null> {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(pageTitle)}`,
      { next: { revalidate: 60 * 60 * 24 } } // cache a day, this data barely changes
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.extract) return null;
    return {
      title: data.title,
      extract: data.extract,
      url: data.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(pageTitle)}`,
    };
  } catch {
    return null;
  }
}

/**
 * Tries a few reasonable page-title variants for a film, since Wikipedia
 * disambiguates identically-named films by year, e.g. "Dune (2021 film)".
 */
async function fetchFilmSummary(title: string, year?: string): Promise<WikiSummary | null> {
  const candidates = [
    year ? `${title} (${year} film)` : null,
    `${title} (film)`,
    title,
  ].filter(Boolean) as string[];

  for (const candidate of candidates) {
    const summary = await fetchSummary(candidate);
    if (summary) return summary;
  }
  return null;
}

export interface MovieFact {
  label: string;
  heading: string;
  text: string;
  sourceUrl: string;
}

/**
 * Real, sourced facts pulled live from Wikipedia — not AI-generated —
 * so nothing about a real film, director, or actor is invented.
 * Returns up to 3: about the film itself, its director, and its
 * top-billed actor. Any that Wikipedia doesn't have a page for are
 * simply omitted rather than guessed at.
 */
export async function getMovieFacts({
  title,
  year,
  director,
  actors,
}: {
  title: string;
  year?: string;
  director?: string;
  actors?: string; // Comma-separated "Actors" field
}): Promise<MovieFact[]> {
  const firstActor = actors?.split(",")[0]?.trim();
  const firstDirector = director?.split(",")[0]?.trim();

  const [filmSummary, directorSummary, actorSummary] = await Promise.all([
    fetchFilmSummary(title, year),
    firstDirector && firstDirector !== "N/A" ? fetchSummary(firstDirector) : null,
    firstActor && firstActor !== "N/A" ? fetchSummary(firstActor) : null,
  ]);

  const facts: MovieFact[] = [];

  if (filmSummary) {
    facts.push({
      label: "About the film",
      heading: filmSummary.title,
      text: filmSummary.extract,
      sourceUrl: filmSummary.url,
    });
  }
  if (directorSummary && firstDirector) {
    facts.push({
      label: "The director",
      heading: firstDirector,
      text: directorSummary.extract,
      sourceUrl: directorSummary.url,
    });
  }
  if (actorSummary && firstActor) {
    facts.push({
      label: "The lead actor",
      heading: firstActor,
      text: actorSummary.extract,
      sourceUrl: actorSummary.url,
    });
  }

  return facts.slice(0, 3);
}
