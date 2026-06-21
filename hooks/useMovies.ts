"use client";

import { useEffect, useState } from "react";
import { fetchPopularMoviesPage, fetchSearchMoviesPage } from "@/lib/omdb";
import { getMoviePage } from "@/lib/paginate";
import type { Movie } from "@/types/movie";

interface UseMoviesResult {
  movies: Movie[];
  isLoading: boolean;
  error: string | null;
  totalPages: number;
  totalResults: number;
}

/**
 * Loads exactly one app-page (12 movies) of either popular movies
 * (when `query` is empty) or search results (when `query` is set).
 *
 * `retryKey` is a value the caller can bump to re-run the same
 * request after an error, without changing query/page.
 */
export function useMovies(query: string, page: number, retryKey = 0): UseMoviesResult {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);

      try {
        const fetcher = query
          ? (omdbPage: number) => fetchSearchMoviesPage(query, omdbPage)
          : (omdbPage: number) => fetchPopularMoviesPage(omdbPage);

        const result = await getMoviePage(page, fetcher);

        if (isCancelled) return;
        setMovies(result.movies);
        setTotalPages(result.totalPages);
        setTotalResults(result.totalResults);
      } catch (err) {
        if (isCancelled) return;
        setMovies([]);
        setTotalPages(1);
        setTotalResults(0);
        setError(err instanceof Error ? err.message : "Something went wrong while loading movies.");
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    }

    load();

    return () => {
      isCancelled = true;
    };
  }, [query, page, retryKey]);

  return { movies, isLoading, error, totalPages, totalResults };
}
