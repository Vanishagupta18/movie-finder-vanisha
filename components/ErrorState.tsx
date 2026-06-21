interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-crimson/30 bg-crimson/5 px-6 py-20 text-center">
      <svg viewBox="0 0 24 24" className="h-10 w-10 text-crimson-soft" fill="none" stroke="currentColor" strokeWidth={1.5}>
        <circle cx="12" cy="12" r="9" />
        <path strokeLinecap="round" d="M12 8v5" />
        <path strokeLinecap="round" d="M12 16.2v.1" />
      </svg>
      <h3 className="font-display text-2xl tracking-wide text-foreground">Something went wrong</h3>
      <p className="max-w-sm text-sm text-muted">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="transition-base mt-1 rounded-full border border-crimson/40 bg-crimson/15 px-5 py-2.5 text-sm font-semibold text-crimson-soft hover:bg-crimson/25 cursor-pointer"
        >
          Try again
        </button>
      )}
    </div>
  );
}
