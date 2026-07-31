export default function Loading() {
  return (
    <div className="grid min-h-screen place-items-center bg-background px-4" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4">
        <span className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-primary-light border-t-primary" />
        <span className="text-sm text-text-secondary">Loading…</span>
      </div>
    </div>
  );
}
