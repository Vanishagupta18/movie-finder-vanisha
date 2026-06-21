"use client";

import Link from "next/link";
import { useFavorites } from "@/hooks/useFavorites";
import MovieGrid from "@/components/MovieGrid";
import EmptyState from "@/components/EmptyState";

export default function FavoritesPage() {
  const { favorites, isLoaded } = useFavorites();

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col items-center gap-2 text-center">
        <span className="font-data rounded-full border border-border-subtle bg-surface px-3 py-1 text-xs tracking-widest text-gold-soft">
          YOUR WATCHLIST
        </span>
        <h1 className="font-display text-4xl tracking-wide text-foreground sm:text-5xl">Favorites</h1>
        <p className="max-w-md text-sm text-muted">
          Saved on this device — favorites are stored in your browser and survive a page refresh.
        </p>
      </div>

      {!isLoaded && <MovieGrid movies={[]} isLoading skeletonCount={6} />}

      {isLoaded && favorites.length === 0 && (
        <EmptyState
          title="No favorites yet"
          message="Tap the heart icon on any movie card or details page to save it here."
          action={
            <Link
              href="/"
              className="transition-base mt-1 rounded-full border border-gold/40 bg-gold/10 px-5 py-2.5 text-sm font-semibold text-gold-soft hover:bg-gold/20"
            >
              Browse movies
            </Link>
          }
        />
      )}

      {isLoaded && favorites.length > 0 && <MovieGrid movies={favorites} />}
    </main>
  );
}
