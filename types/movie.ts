/**
 * Core movie shape used throughout the app.
 * Maps OMDb search result fields onto a stable internal interface.
 * `id` is the IMDb ID string (e.g. "tt0848228").
 */
export interface Movie {
  id: string;
  title: string;
  poster_path: string | null;   // full poster URL from OMDb, or null when "N/A"
  backdrop_path: string | null; // OMDb has no backdrop — always null, kept for type compat
  release_date: string;         // normalized to "YYYY-MM-DD" or "YYYY-01-01" from OMDb Year
  vote_average: number;         // parsed from imdbRating string, 0 when unavailable
  overview: string;
}

/** Genre derived from OMDb's comma-separated Genre string. */
export interface Genre {
  id: number; // synthesized sequential index (OMDb has no genre IDs)
  name: string;
}

/**
 * Extended movie shape returned by the OMDb details endpoint (?i=...).
 * Adds fields that only exist on the single-movie response.
 */
export interface MovieDetails extends Movie {
  genres: Genre[];
  runtime: number | null;   // parsed from OMDb "Runtime" e.g. "143 min" → 143
  tagline: string | null;   // OMDb has no tagline — always null, kept for type compat
  status: string;
}

/** Raw shape of OMDb's search response (?s=...). */
export interface OMDbSearchResponse {
  Search?: OMDbSearchItem[];
  totalResults?: string;  // OMDb returns this as a string
  Response: "True" | "False";
  Error?: string;
}

/** Single item within an OMDb search response. */
export interface OMDbSearchItem {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string;
  Poster: string;
}

/**
 * Result of mapping OMDb's fixed 10-per-page pagination
 * onto this app's fixed 12-per-page pagination.
 */
export interface MoviePage {
  movies: Movie[];
  currentPage: number;
  totalPages: number;
  totalResults: number;
}
