"use client";

import { useCallback, useSyncExternalStore } from "react";
import { FAVORITES_STORAGE_KEY } from "@/lib/constants";
import type { Movie } from "@/types/movie";

/**
 * Favorites are kept in a small external store (singleton module state)
 * backed by localStorage, and read via useSyncExternalStore. This keeps
 * every component that calls useFavorites() in sync with no Context
 * provider and no manual setState-inside-useEffect calls — reading from
 * localStorage is treated as "subscribing to an external system", which
 * is exactly what useSyncExternalStore is designed for.
 */
interface FavoritesState {
  favorites: Movie[];
  isLoaded: boolean;
}

const EMPTY_STATE: FavoritesState = { favorites: [], isLoaded: false };

let state: FavoritesState = EMPTY_STATE;
let hasHydrated = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function persist(favorites: Movie[]) {
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
  } catch {
    // Storage might be full or unavailable (e.g. private browsing) — ignore silently.
  }
}

function hydrateFromStorage() {
  if (hasHydrated) return;
  hasHydrated = true;

  let favorites: Movie[] = [];
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    favorites = Array.isArray(parsed) ? parsed : [];
  } catch {
    favorites = [];
  }

  state = { favorites, isLoaded: true };
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // First subscriber triggers the one-time read from localStorage.
  hydrateFromStorage();
  return () => listeners.delete(listener);
}

function getSnapshot(): FavoritesState {
  return state;
}

function getServerSnapshot(): FavoritesState {
  return EMPTY_STATE;
}

function mutateFavorites(updater: (prev: Movie[]) => Movie[]) {
  const nextFavorites = updater(state.favorites);
  state = { favorites: nextFavorites, isLoaded: true };
  persist(nextFavorites);
  notify();
}

interface UseFavoritesResult {
  favorites: Movie[];
  isFavorite: (id: string) => boolean;
  addFavorite: (movie: Movie) => void;
  removeFavorite: (id: string) => void;
  toggleFavorite: (movie: Movie) => void;
  /** True once localStorage has been read at least once (avoids flashing wrong state). */
  isLoaded: boolean;
}

/** Read/write access to the shared, localStorage-backed favorites list. */
export function useFavorites(): UseFavoritesResult {
  const { favorites, isLoaded } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const isFavorite = useCallback((id: string) => favorites.some((movie) => movie.id === id), [favorites]);

  const addFavorite = useCallback((movie: Movie) => {
    mutateFavorites((prev) => (prev.some((m) => m.id === movie.id) ? prev : [...prev, movie]));
  }, []);

  const removeFavorite = useCallback((id: string) => {
    mutateFavorites((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const toggleFavorite = useCallback((movie: Movie) => {
    mutateFavorites((prev) =>
      prev.some((m) => m.id === movie.id) ? prev.filter((m) => m.id !== movie.id) : [...prev, movie]
    );
  }, []);

  return { favorites, isFavorite, addFavorite, removeFavorite, toggleFavorite, isLoaded };
}
