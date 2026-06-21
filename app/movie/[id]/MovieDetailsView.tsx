"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getMovieDetails, getImageUrl, formatRating } from "@/lib/omdb";
import FavoriteButton from "@/components/FavoriteButton";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import type { MovieDetails } from "@/types/movie";

export default function MovieDetailsView({ id }: { id: string }) {
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getMovieDetails(id);
        if (!isCancelled) setMovie(data);
      } catch (err) {
        if (!isCancelled) {
          setMovie(null);
          setError(err instanceof Error ? err.message : "Failed to load this movie.");
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      isCancelled = true;
    };
  }, [id, retryKey]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="transition-base mb-8 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-gold"
      >
        ← Back to movies
      </Link>

      {isLoading && <LoadingSpinner label="Loading movie details..." size="lg" />}

      {!isLoading && error && (
        <ErrorState message={error} onRetry={() => setRetryKey((k) => k + 1)} />
      )}

      {!isLoading && !error && movie && <MovieDetailsContent movie={movie} />}
    </main>
  );
}

function MovieDetailsContent({ movie }: { movie: MovieDetails }) {
  const poster = getImageUrl(movie.poster_path, "w500");
  const rating = formatRating(movie.vote_average);
  const releaseDate = formatFullDate(movie.release_date);

  return (
    <article className="grid gap-8 sm:grid-cols-[260px_1fr] sm:gap-10">
      <div className="relative mx-auto aspect-[2/3] w-full max-w-[260px] overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-2xl shadow-black/40">
        {poster ? (
          <Image src={poster} alt={`${movie.title} poster`} fill sizes="260px" className="object-cover" priority />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted">No poster available</div>
        )}
      </div>

      <div className="flex flex-col gap-5">
        <div>
          {movie.tagline && (
            <p className="font-data mb-1 text-sm italic text-gold-soft">&ldquo;{movie.tagline}&rdquo;</p>
          )}
          <h1 className="font-display text-4xl leading-tight tracking-wide text-foreground sm:text-5xl">
            {movie.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5 font-data font-semibold text-gold-soft">
            <StarIcon /> {rating} / 10
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarIcon /> {releaseDate}
          </span>
          {typeof movie.runtime === "number" && movie.runtime > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon /> {formatRuntime(movie.runtime)}
            </span>
          )}
        </div>

        {movie.genres.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {movie.genres.map((genre) => (
              <span
                key={genre.id}
                className="font-data rounded-full border border-border-subtle bg-surface px-3 py-1 text-xs text-muted"
              >
                {genre.name}
              </span>
            ))}
          </div>
        )}

        <FavoriteButton movie={movie} variant="detail" className="w-fit" />

        <div>
          <h2 className="font-display mb-2 text-xl tracking-wide text-foreground">Overview</h2>
          <p className="max-w-2xl leading-relaxed text-foreground/85">
            {movie.overview || "No overview is available for this title yet."}
          </p>
        </div>
      </div>
    </article>
  );
}

function formatFullDate(releaseDate: string | undefined): string {
  if (!releaseDate) return "Release date unknown";
  const parsed = new Date(releaseDate);
  if (Number.isNaN(parsed.getTime())) return "Release date unknown";
  return parsed.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

function formatRuntime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}

function StarIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4 fill-gold">
      <path d="M10 1.5l2.6 5.6 6.1.6-4.6 4.1 1.3 6-5.4-3.1-5.4 3.1 1.3-6L1.3 7.7l6.1-.6L10 1.5z" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path strokeLinecap="round" d="M8 3v4M16 3v4M3 10h18" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" d="M12 7v5l3.5 2" />
    </svg>
  );
}
