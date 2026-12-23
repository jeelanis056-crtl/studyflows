export function SkeletonLoader({ rows = 3, className = '' }: { rows?: number; className?: string }) {
  return (
    <div className={`space-y-3 ${className}`} aria-label="Loading content">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className={`skeleton h-4 rounded-lg ${i === 0 ? 'w-3/4' : i % 2 === 0 ? 'w-5/6' : 'w-full'}`} />
          <div className="skeleton h-3 w-1/2 rounded-lg" />
        </div>
      ))}
    </div>
  );
}
