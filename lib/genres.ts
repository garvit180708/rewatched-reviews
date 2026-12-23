/** Trakt's genre slugs, used for browsing, lists and profiles. */
export const GENRES = ["action", "adventure", "animation", "comedy", "crime", "documentary", "drama", "fantasy", "horror", "mystery", "romance", "science-fiction", "thriller"] as const;
export type Genre = (typeof GENRES)[number];

export const genreName = (g: string) => g.charAt(0).toUpperCase() + g.slice(1).replace("-", " ");
