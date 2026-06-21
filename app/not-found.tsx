import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-24 text-center">
      <span className="font-display text-7xl text-gold">404</span>
      <h1 className="font-display text-3xl tracking-wide text-foreground">This reel is missing</h1>
      <p className="max-w-sm text-sm text-muted">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>
      <Link
        href="/"
        className="transition-base mt-2 rounded-full border border-gold/40 bg-gold/10 px-5 py-2.5 text-sm font-semibold text-gold-soft hover:bg-gold/20"
      >
        Back to home
      </Link>
    </main>
  );
}
