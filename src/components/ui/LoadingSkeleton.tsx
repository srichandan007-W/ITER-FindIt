export function ItemCardSkeleton() {
  return (
    <div className="card-surface overflow-hidden animate-pulse" aria-hidden="true">
      <div className="aspect-[4/3] w-full bg-[#E8ECEF]" />
      <div className="p-4 space-y-3">
        <div className="h-4 w-24 rounded bg-[#E8ECEF]" />
        <div className="h-5 w-3/4 rounded bg-[#E8ECEF]" />
        <div className="h-3.5 w-1/2 rounded bg-[#E8ECEF]" />
      </div>
    </div>
  );
}

export function LoadingSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <ItemCardSkeleton key={idx} />
      ))}
    </div>
  );
}
