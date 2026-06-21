import type {
  Movie,
  MovieDetails,
  Genre,
  OMDbSearchResponse,
  OMDbSearchItem,
} from "@/types/movie";

const OMDB_BASE_URL = "https://www.omdbapi.com";

/**
 * OMDb returns exactly 10 results per search page — this cannot be changed.
 * (Equivalent role to TMDB_PAGE_SIZE = 20 in the old codebase.)
 */
export const OMDB_PAGE_SIZE = 10;

/** This app's own, fixed page size — required by the assignment spec. */
export const APP_PAGE_SIZE = 12;

/**
 * Default search term used when no user query is active.
 * OMDb has no "popular movies" endpoint, so we use a broad
 * year-based search that reliably returns many well-known titles.
 */
const DEFAULT_QUERY = "2024";

function getApiKey(): string {
  const key = process.env.NEXT_PUBLIC_OMDB_API_KEY;
  if (!key) {
    throw new Error(
      "Missing OMDb API key. Add NEXT_PUBLIC_OMDB_API_KEY to your .env.local file (see .env.example)."
    );
  }
  return key;
}

function buildUrl(params: Record<string, string>): string {
  const url = new URL(OMDB_BASE_URL);
  url.searchParams.set("apikey", getApiKey());
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return url.toString();
}

/**
 * Low-level fetch wrapper shared by every OMDb call.
 * Centralizes error handling so callers just get a typed result or a thrown Error.
 */
async function omdbFetch<T>(params: Record<string, string>): Promise<T> {
  let response: Response;

  try {
    response = await fetch(buildUrl(params));
  } catch {
    throw new Error("Network error: could not reach OMDb. Check your internet connection.");
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Invalid OMDb API key. Double-check NEXT_PUBLIC_OMDB_API_KEY in .env.local.");
    }
    if (response.status === 429) {
      throw new Error("Too many requests to OMDb. Please wait a moment and try again.");
    }
    throw new Error(`OMDb request failed (status ${response.status}). Please try again.`);
  }

  const data = (await response.json()) as T & { Response?: string; Error?: string };

  // OMDb signals application-level errors with Response: "False" + an Error field,
  // even when the HTTP status is 200. We surface these as thrown Errors.
  if ("Response" in data && data.Response === "False") {
    const msg = data.Error ?? "OMDb returned an error.";
    if (msg === "Movie not found!") throw new Error("Movie not found.");
    if (msg.toLowerCase().includes("invalid api key")) {
      throw new Error("Invalid OMDb API key. Double-check NEXT_PUBLIC_OMDB_API_KEY in .env.local.");
    }
    throw new Error(msg);
  }

  return data;
}

// ─── Mapping helpers ─────────────────────────────────────────────────────────

/**
 * Maps an OMDb search item (from ?s=...) to our internal Movie shape.
 * Search results don't include rating or overview — vote_average starts at 0
 * and is filled in by enrichMoviesWithRatings() before the page is returned.
 */
function mapSearchItemToMovie(item: OMDbSearchItem): Movie {
  return {
    id: item.imdbID,
    title: item.Title,
    poster_path: item.Poster && item.Poster !== "N/A" ? item.Poster : null,
    backdrop_path: null,
    release_date: item.Year ? `${item.Year.slice(0, 4)}-01-01` : "",
    vote_average: 0,
    overview: "",
  };
}

/** Parses OMDb's "Runtime" string ("143 min") to a number of minutes, or null. */
function parseRuntime(runtime: string | undefined): number | null {
  if (!runtime || runtime === "N/A") return null;
  const match = runtime.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

/** Parses OMDb's "Genre" string ("Action, Adventure, Sci-Fi") to Genre[]. */
function parseGenres(genre: string | undefined): Genre[] {
  if (!genre || genre === "N/A") return [];
  return genre.split(",").map((name, index) => ({ id: index + 1, name: name.trim() }));
}

/**
 * Parses OMDb's "imdbRating" string ("7.8") to a number, or 0.
 * Preserves the 0–10 scale that the existing UI renders as "X.X / 10".
 */
function parseRating(rating: string | undefined): number {
  if (!rating || rating === "N/A") return 0;
  const parsed = parseFloat(rating);
  return Number.isNaN(parsed) ? 0 : parsed;
}

/**
 * Normalizes an OMDb "Released" date string ("04 May 2012") to "YYYY-MM-DD".
 * Falls back to "YYYY-01-01" if only the year is available.
 */
function normalizeReleaseDate(released: string | undefined, year: string | undefined): string {
  if (released && released !== "N/A") {
    const parsed = new Date(released);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
  }
  if (year && year !== "N/A") return `${year.slice(0, 4)}-01-01`;
  return "";
}

// ─── Raw OMDb response types (internal) ──────────────────────────────────────

interface OMDbDetailResponse {
  imdbID: string;
  Title: string;
  Poster: string;
  Released: string;
  Year: string;
  imdbRating: string;
  Plot: string;
  Genre: string;
  Runtime: string;
  Response: "True" | "False";
  Error?: string;
}

/**
 * Minimal shape returned when we request only the fields we need for a rating.
 * OMDb always returns the full object regardless of what we ask for, but we
 * only care about imdbRating (and Response/Error for error handling).
 */
interface OMDbRatingResponse {
  imdbID: string;
  imdbRating: string;
  Response: "True" | "False";
  Error?: string;
}

// ─── Rating cache ─────────────────────────────────────────────────────────────

/**
 * Module-level in-memory cache: imdbID → vote_average (0–10).
 *
 * Lives for the lifetime of the browser session. Avoids re-fetching the same
 * movie's rating when the user navigates back to a previously-seen page, changes
 * the search term and returns, or views a movie in both the grid and favorites.
 *
 * A Map is used rather than a plain object so keys can be iterated in insertion
 * order if needed in future, and to make intent explicit.
 */
const ratingCache = new Map<string, number>();

/**
 * Fetches just the imdbRating for a single movie by IMDb ID.
 * Results are stored in ratingCache so the network is hit at most once per ID
 * per browser session.
 *
 * Failures are silenced: if the detail call fails for any reason (network blip,
 * movie not indexed) the cached value remains 0 and the card shows "N/A".
 * We never want a single failed rating fetch to break the whole grid.
 */
async function fetchMovieRating(id: string): Promise<number> {
  const cached = ratingCache.get(id);
  if (cached !== undefined) return cached;

  try {
    // ?i fetches by IMDb ID. We don't request plot=full here because we only
    // need imdbRating — OMDb ignores field-selection params but the response
    // is still fast since it's a single-row lookup on their end.
    const data = await omdbFetch<OMDbRatingResponse>({ i: id });
    const rating = parseRating(data.imdbRating);
    ratingCache.set(id, rating);
    return rating;
  } catch {
    // Cache 0 so we don't retry a consistently failing ID on every render.
    ratingCache.set(id, 0);
    return 0;
  }
}

/**
 * Takes the 12 movies that will be shown on a page and enriches each one with
 * its real imdbRating.
 *
 * - Already-cached IDs resolve instantly from the Map; no network call is made.
 * - Uncached IDs are fetched in parallel via Promise.allSettled so one failure
 *   never blocks the rest.
 * - Returns a new array of Movie objects — originals are never mutated.
 *
 * Called by getMoviePage() in lib/paginate.ts immediately after slicing the
 * final 12-movie window, before returning MoviePage to the hook.
 */
export async function enrichMoviesWithRatings(movies: Movie[]): Promise<Movie[]> {
  // Fire all rating fetches concurrently. Already-cached entries return immediately
  // from the Map; only genuinely uncached IDs go to the network.
  const ratings = await Promise.allSettled(movies.map((m) => fetchMovieRating(m.id)));

  return movies.map((movie, i) => {
    const result = ratings[i];
    const rating = result?.status === "fulfilled" ? result.value : (ratingCache.get(movie.id) ?? 0);
    // Only allocate a new object when the rating actually changed.
    return rating !== movie.vote_average ? { ...movie, vote_average: rating } : movie;
  });
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Fetches one raw OMDb page (10 results) of search results.
 * When `query` is empty we use DEFAULT_QUERY to simulate a "popular" listing.
 */
export async function fetchPopularMoviesPage(
  omdbPage: number
): Promise<{ results: Movie[]; total_results: number; page: number; total_pages: number }> {
  return fetchSearchMoviesPage(DEFAULT_QUERY, omdbPage);
}

/**
 * Fetches one raw OMDb page (10 results) of search results for a query.
 * Filters to movies only (`type=movie`) to avoid series/episode noise.
 *
 * Note: results do NOT have ratings yet — enrichMoviesWithRatings() in
 * lib/paginate.ts fills them in after the 12-movie window is sliced.
 */
export async function fetchSearchMoviesPage(
  query: string,
  omdbPage: number
): Promise<{ results: Movie[]; total_results: number; page: number; total_pages: number }> {
  const effectiveQuery = query.trim() || DEFAULT_QUERY;

  const data = await omdbFetch<OMDbSearchResponse>({
    s: effectiveQuery,
    type: "movie",
    page: String(omdbPage),
  });

  const movies = (data.Search ?? []).map(mapSearchItemToMovie);
  const total_results = data.totalResults ? parseInt(data.totalResults, 10) : 0;

  return {
    results: movies,
    total_results,
    page: omdbPage,
    total_pages: Math.ceil(total_results / OMDB_PAGE_SIZE),
  };
}

/** Fetches full details for a single movie by IMDb ID (e.g. "tt0848228"). */
export async function getMovieDetails(id: string): Promise<MovieDetails> {
  const data = await omdbFetch<OMDbDetailResponse>({ i: id, plot: "full" });

  const rating = parseRating(data.imdbRating);
  // Opportunistically populate the cache so if this movie appears in a grid
  // later (e.g. user goes back to search results), no extra request is needed.
  ratingCache.set(data.imdbID, rating);

  return {
    id: data.imdbID,
    title: data.Title,
    poster_path: data.Poster && data.Poster !== "N/A" ? data.Poster : null,
    backdrop_path: null,
    release_date: normalizeReleaseDate(data.Released, data.Year),
    vote_average: rating,
    overview: data.Plot && data.Plot !== "N/A" ? data.Plot : "",
    genres: parseGenres(data.Genre),
    runtime: parseRuntime(data.Runtime),
    tagline: null,
    status: "Released",
  };
}

/**
 * Returns the poster URL for a movie.
 * For OMDb, poster_path is already a full URL (or null).
 * The `size` parameter is accepted for API compatibility but ignored —
 * OMDb doesn't support size variants.
 */
export function getImageUrl(
  path: string | null,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _size?: "w200" | "w342" | "w500" | "w780" | "original"
): string | null {
  return path ?? null;
}

/** Extracts just the year from a "YYYY-MM-DD" release date string. */
export function getReleaseYear(releaseDate: string | undefined | null): string {
  if (!releaseDate) return "—";
  const year = releaseDate.slice(0, 4);
  return /^\d{4}$/.test(year) ? year : "—";
}

/** Formats a vote average (0–10) to one decimal place for display. */
export function formatRating(voteAverage: number | undefined | null): string {
  if (typeof voteAverage !== "number" || Number.isNaN(voteAverage) || voteAverage === 0)
    return "N/A";
  return voteAverage.toFixed(1);
}
