import Image from "next/image";
import Link from "next/link";
import { getImageUrl, getReleaseYear, formatRating } from "@/lib/omdb";
import FavoriteButton from "@/components/FavoriteButton";
import type { Movie } from "@/types/movie";

export default function MovieCard({ movie }: { movie: Movie }) {
  const poster = getImageUrl(movie.poster_path, "w500");
  const year = getReleaseYear(movie.release_date);
  const rating = formatRating(movie.vote_average);

  return (
    <Link
      href={`/movie/${movie.id}`}
      className="group transition-base relative flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-surface hover:-translate-y-1 hover:border-gold/60 hover:shadow-[0_12px_30px_-12px_rgba(232,179,57,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-surface-elevated">
        {poster ? (
          <Image
            src={poster}
            alt={`${movie.title} poster`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 220px"
            className="transition-base object-cover group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-muted">
            <FilmIcon />
            <span className="font-data text-xs">No poster available</span>
          </div>
        )}

        {/* Spotlight gradient on hover */}
        <div className="transition-base pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-0 group-hover:opacity-100" />

        {/* Rating, styled like a ticket stamp */}
        <div className="absolute left-2.5 top-2.5 flex items-center gap-1 rounded-md bg-black/60 px-2 py-1 backdrop-blur-md">
          <StarIcon />
          <span className="font-data text-xs font-semibold text-gold-soft">{rating}</span>
        </div>

        <FavoriteButton movie={movie} className="absolute right-2.5 top-2.5" />
      </div>

      <div className="flex flex-1 flex-col gap-1 px-3.5 py-3">
        <h3
          className="font-display line-clamp-2 text-lg leading-tight tracking-wide text-foreground"
          title={movie.title}
        >
          {movie.title}
        </h3>
        <span className="font-data text-xs text-muted">{year}</span>
      </div>
    </Link>
  );
}

function StarIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-3 w-3 fill-gold">
      <path d="M10 1.5l2.6 5.6 6.1.6-4.6 4.1 1.3 6-5.4-3.1-5.4 3.1 1.3-6L1.3 7.7l6.1-.6L10 1.5z" />
    </svg>
  );
}

function FilmIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <rect x="2.5" y="4" width="19" height="16" rx="2" />
      <path d="M7 4v16M17 4v16M2.5 9h4.5M2.5 15h4.5M17 9h4.5M17 15h4.5" />
    </svg>
  );
}
