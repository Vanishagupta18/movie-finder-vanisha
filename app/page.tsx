"use client";

import { useCallback, useState } from "react";
import SearchBar from "@/components/SearchBar";
import MovieGrid from "@/components/MovieGrid";
import Pagination from "@/components/Pagination";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import { useMovies } from "@/hooks/useMovies";

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [retryKey, setRetryKey] = useState(0);

  const handleSearch = useCallback((nextQuery: string) => {
    setQuery(nextQuery);
    setPage(1); // a new search always starts back at page 1
  }, []);

  const { movies, isLoading, error, totalPages } = useMovies(query, page, retryKey);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="mb-10 flex flex-col items-center gap-6 text-center">
        <span className="font-data rounded-full border border-border-subtle bg-surface px-3 py-1 text-xs tracking-widest text-gold-soft">
          NOW SHOWING
        </span>
        <h1 className="font-display max-w-2xl text-4xl leading-[1.05] tracking-wide text-foreground sm:text-5xl">
          Discover your next favorite film
        </h1>
        <p className="max-w-md text-sm text-muted">
          Browse what&apos;s popular right now, or search the full OMDb catalog by title.
        </p>
        <SearchBar onSearch={handleSearch} />
      </section>

      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-xl tracking-wide text-foreground">
            {query ? `Results for "${query}"` : "Popular movies"}
          </h2>
        </div>

        {error && <ErrorState message={error} onRetry={() => setRetryKey((key) => key + 1)} />}

        {!error && isLoading && <MovieGrid movies={[]} isLoading />}

        {!error && !isLoading && movies.length === 0 && (
          <EmptyState
            title={query ? "No movies found" : "No movies available"}
            message={
              query
                ? `We couldn't find any titles matching "${query}". Try a different spelling or another title.`
                : "Nothing is available to show right now. Please try again shortly."
            }
          />
        )}

        {!error && !isLoading && movies.length > 0 && (
          <>
            <MovieGrid movies={movies} />
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPrevious={() => setPage((p) => Math.max(1, p - 1))}
              onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
            />
          </>
        )}
      </section>
    </main>
  );
}
