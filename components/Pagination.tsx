"use client";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPrevious: () => void;
  onNext: () => void;
  disabled?: boolean;
}

export default function Pagination({
  currentPage,
  totalPages,
  onPrevious,
  onNext,
  disabled = false,
}: PaginationProps) {
  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= totalPages;

  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-4 sm:gap-6">
      <button
        type="button"
        onClick={onPrevious}
        disabled={disabled || isFirstPage}
        className="transition-base inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-5 py-2.5 text-sm font-semibold text-foreground hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-border-subtle disabled:hover:text-foreground cursor-pointer"
      >
        <span aria-hidden="true">←</span> Previous
      </button>

      <span className="font-data text-sm text-muted">
        Page <span className="text-foreground">{currentPage}</span> of {totalPages}
      </span>

      <button
        type="button"
        onClick={onNext}
        disabled={disabled || isLastPage}
        className="transition-base inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-5 py-2.5 text-sm font-semibold text-foreground hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-border-subtle disabled:hover:text-foreground cursor-pointer"
      >
        Next <span aria-hidden="true">→</span>
      </button>
    </nav>
  );
}
