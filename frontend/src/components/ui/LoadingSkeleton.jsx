export function LoadingSkeleton({ rows = 3, className = '' }) {
  return (
    <div className={`space-y-3 ${className}`} aria-busy="true" aria-label="Loading">
      <div className="h-4 w-32 animate-pulse rounded-md bg-secondary/80" />
      <div className="h-7 w-56 animate-pulse rounded-md bg-secondary/80" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-md bg-secondary/60" />
        ))}
      </div>
    </div>
  );
}
