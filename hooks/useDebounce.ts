"use client";

import { useEffect, useState } from "react";

/**
 * Returns a debounced copy of `value` that only updates after
 * `delayMs` has passed without `value` changing again.
 * Used to avoid firing a network request on every keystroke.
 */
export function useDebounce<T>(value: T, delayMs: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}
