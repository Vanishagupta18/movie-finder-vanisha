"use client";

import { useFavorites } from "@/hooks/useFavorites";
import type { Movie } from "@/types/movie";

interface FavoriteButtonProps {
  movie: Movie;
  /** "card" = small overlay on a poster, "detail" = larger button with a label. */
  variant?: "card" | "detail";
  className?: string;
}

export default function FavoriteButton({ movie, variant = "card", className = "" }: FavoriteButtonProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(movie.id);

  function handleClick(event: React.MouseEvent) {
    // Card is wrapped in a <Link>; stop the click from also navigating.
    event.preventDefault();
    event.stopPropagation();
    toggleFavorite(movie);
  }

  if (variant === "detail") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={active}
        aria-label={active ? "Remove from favorites" : "Add to favorites"}
        className={`transition-base inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold cursor-pointer ${
          active
            ? "border-crimson bg-crimson/15 text-crimson-soft hover:bg-crimson/25"
            : "border-border-subtle bg-surface-elevated text-foreground hover:border-gold hover:text-gold"
        } ${className}`}
      >
        <HeartIcon filled={active} />
        {active ? "In your favorites" : "Add to favorites"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={active}
      aria-label={active ? "Remove from favorites" : "Add to favorites"}
      className={`transition-base group/fav flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md cursor-pointer ${
        active ? "bg-crimson/90" : "bg-black/55 hover:bg-black/75"
      } ${className}`}
    >
      <HeartIcon filled={active} />
    </button>
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[18px] w-[18px] transition-base"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={2}
      style={{ color: filled ? "#fff" : "var(--foreground)" }}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 20.5s-7.5-4.6-10-9.3C.5 7.8 2.3 4.5 5.7 4c2-.3 3.9.7 5 2.4C11.8 4.7 13.7 3.7 15.7 4c3.4.5 5.2 3.8 3.7 7.2-2.5 4.7-10 9.3-10 9.3z"
      />
    </svg>
  );
}
