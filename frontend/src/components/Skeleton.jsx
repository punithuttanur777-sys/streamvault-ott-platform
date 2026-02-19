export function Skeleton({ className = '' }) {
  return (
    <div className={`animate-pulse bg-white/10 rounded ${className}`} />
  );
}

export function PosterSkeleton() {
  return (
    <div className="flex-shrink-0 w-[160px] md:w-[200px] aspect-[2/3] rounded-lg overflow-hidden">
      <Skeleton className="w-full h-full" />
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="relative h-[50vh] min-h-[320px] md:min-h-[400px]">
      <Skeleton className="absolute inset-0 w-full h-full" />
      <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-netflix-dark to-transparent" />
      <div className="absolute bottom-8 left-6 md:left-12 max-w-xl">
        <Skeleton className="h-10 w-3/4 mb-4" />
        <Skeleton className="h-4 w-1/2 mb-2" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}

export function RowSkeleton({ count = 6 }) {
  return (
    <div className="flex gap-3 overflow-hidden px-4 md:px-8">
      {Array.from({ length: count }).map((_, i) => (
        <PosterSkeleton key={i} />
      ))}
    </div>
  );
}
