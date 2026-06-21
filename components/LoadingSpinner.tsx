interface LoadingSpinnerProps {
  label?: string;
  size?: "sm" | "md" | "lg";
}

const SIZE_MAP: Record<NonNullable<LoadingSpinnerProps["size"]>, string> = {
  sm: "h-5 w-5 border-2",
  md: "h-9 w-9 border-[3px]",
  lg: "h-14 w-14 border-4",
};

export default function LoadingSpinner({ label = "Loading...", size = "md" }: LoadingSpinnerProps) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 py-16 text-muted">
      <span
        className={`${SIZE_MAP[size]} animate-spin rounded-full border-border-subtle border-t-gold`}
        aria-hidden="true"
      />
      <span className="font-data text-xs tracking-wide">{label}</span>
    </div>
  );
}
