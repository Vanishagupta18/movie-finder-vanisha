import { APP_PAGE_SIZE, OMDB_PAGE_SIZE, enrichMoviesWithRatings } from "@/lib/omdb";
import type { Movie, MoviePage } from "@/types/movie";

/**
 * OMDb caps search results at 100 pages (1,000 results) regardless of totalResults.
 * We honour that ceiling to avoid requesting pages that will return errors.
 */
const OMDB_MAX_PAGE = 100;

/** Internal shape returned by fetchPopularMoviesPage / fetchSearchMoviesPage. */
interface ApiPageResult {
  results: Movie[];
  total_results: number;
  page: number;
  total_pages: number;
}

/**
 * OMDb only ever returns 10 movies per page, but this app requires
 * exactly 12 per page. To bridge the gap, we figure out which OMDb
 * page(s) the requested 12-item window falls across, fetch just those,
 * concatenate, and slice out exactly the 12 movies we need.
 *
 * After slicing, enrichMoviesWithRatings() is called to backfill each
 * movie's imdbRating via parallel ?i= detail requests. Ratings are
 * cached in lib/omdb.ts so already-seen IDs never hit the network again.
 *
 * Example: app page 2 covers items 12–23, which spans OMDb page 2
 * (items 10–19) and OMDb page 3 (items 20–29) — so we fetch both.
 */
export async function getMoviePage(
  appPage: number,
  fetchOmdbPage: (omdbPage: number) => Promise<ApiPageResult>
): Promise<MoviePage> {
  const safeAppPage = Math.max(1, appPage);

  const startIndex = (safeAppPage - 1) * APP_PAGE_SIZE;
  const endIndex = startIndex + APP_PAGE_SIZE;

  const firstOmdbPage = Math.min(
    Math.floor(startIndex / OMDB_PAGE_SIZE) + 1,
    OMDB_MAX_PAGE
  );
  const lastOmdbPage = Math.min(
    Math.floor((endIndex - 1) / OMDB_PAGE_SIZE) + 1,
    OMDB_MAX_PAGE
  );

  const omdbPageNumbers: number[] = [];
  for (let p = firstOmdbPage; p <= lastOmdbPage; p++) {
    omdbPageNumbers.push(p);
  }

  const responses = await Promise.all(omdbPageNumbers.map(fetchOmdbPage));

  const combined: Movie[] = [];
  for (const response of responses) {
    combined.push(...response.results);
  }

  const offsetWithinFirstPage = startIndex - (firstOmdbPage - 1) * OMDB_PAGE_SIZE;
  const sliced = combined.slice(offsetWithinFirstPage, offsetWithinFirstPage + APP_PAGE_SIZE);

  // Enrich the exact 12 cards that will be rendered with real IMDb ratings.
  // Only uncached IDs go to the network; everything else resolves from the
  // module-level Map in lib/omdb.ts instantly.
  const movies = await enrichMoviesWithRatings(sliced);

  const totalResults = responses[0]?.total_results ?? 0;
  // Cap at OMDB_MAX_PAGE * OMDB_PAGE_SIZE to avoid requesting non-existent pages.
  const clampedTotal = Math.min(totalResults, OMDB_MAX_PAGE * OMDB_PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(clampedTotal / APP_PAGE_SIZE));

  return {
    movies,
    currentPage: safeAppPage,
    totalPages,
    totalResults,
  };
}
