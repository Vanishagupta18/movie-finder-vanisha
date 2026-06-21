export default function MovieCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-surface">
      <div className="skeleton aspect-[2/3] w-full" />
      <div className="flex flex-col gap-2 px-3.5 py-3">
        <div className="skeleton h-4 w-4/5 rounded" />
        <div className="skeleton h-3 w-1/3 rounded" />
      </div>
    </div>
  );
}
