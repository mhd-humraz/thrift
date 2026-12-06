export function ProductCardSkeleton() {
  return (
    <div className="border border-[#D9D9D9] bg-white animate-pulse">
      <div className="aspect-[3/4] bg-[#E5E2DA]" />
      <div className="p-3 space-y-2">
        <div className="h-3 bg-[#E5E2DA] w-1/3" />
        <div className="h-4 bg-[#E5E2DA] w-4/5" />
        <div className="h-4 bg-[#E5E2DA] w-1/2" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}
