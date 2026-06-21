"use client";

import Link from "next/link";
import { useFavorites } from "@/hooks/useFavorites";

export default function Header() {
  const { favorites } = useFavorites();

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="font-display flex h-9 w-9 items-center justify-center rounded-lg bg-gold text-lg text-background">
            ▶
          </span>
          <span className="font-display text-2xl tracking-wide text-foreground">
            MOVIE<span className="text-gold">FINDER</span>
          </span>
        </Link>

        <Link
          href="/favorites"
          className="transition-base flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-4 py-2 text-sm font-semibold text-foreground hover:border-gold hover:text-gold"
        >
          <HeartIcon />
          <span className="hidden sm:inline">Favorites</span>
          <span className="font-data rounded-full bg-surface-elevated px-2 py-0.5 text-xs text-gold-soft">
            {favorites.length}
          </span>
        </Link>
      </div>
      <div className="film-strip" />
    </header>
  );
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 20.5s-7.5-4.6-10-9.3C.5 7.8 2.3 4.5 5.7 4c2-.3 3.9.7 5 2.4C11.8 4.7 13.7 3.7 15.7 4c3.4.5 5.2 3.8 3.7 7.2-2.5 4.7-10 9.3-10 9.3z"
      />
    </svg>
  );
}
