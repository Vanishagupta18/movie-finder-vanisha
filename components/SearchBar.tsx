"use client";

import { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { SEARCH_DEBOUNCE_MS } from "@/lib/constants";

interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}

export default function SearchBar({ onSearch, placeholder = "Search by movie title..." }: SearchBarProps) {
  const [input, setInput] = useState("");
  const debouncedInput = useDebounce(input, SEARCH_DEBOUNCE_MS);

  // Fires only after the user pauses typing for SEARCH_DEBOUNCE_MS.
  useEffect(() => {
    onSearch(debouncedInput.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedInput]);

  return (
    <div className="relative w-full max-w-xl">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">
        <SearchIcon />
      </span>

      <input
        type="text"
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder={placeholder}
        aria-label="Search movies by title"
        className="transition-base w-full rounded-full border border-border-subtle bg-surface py-3 pl-11 pr-11 text-sm text-foreground placeholder:text-muted focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
      />

      {input.length > 0 && (
        <button
          type="button"
          onClick={() => setInput("")}
          aria-label="Clear search"
          className="transition-base absolute right-3.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-surface-elevated hover:text-foreground cursor-pointer"
        >
          ✕
        </button>
      )}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="11" cy="11" r="7" />
      <path strokeLinecap="round" d="M21 21l-4.3-4.3" />
    </svg>
  );
}
