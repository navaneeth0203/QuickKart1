export default function Skeleton({ className = "" }) {
  return <div className={`animate-skeleton rounded-md bg-gray-200 ${className}`} />;
}

export function ProductCardSkeleton() {
  return (
    <div className="flex h-full w-full flex-col rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
      <Skeleton className="mb-2 aspect-square w-full" />
      <Skeleton className="mb-2 h-4 w-1/3" />
      <Skeleton className="mb-2 h-4 w-full" />
      <Skeleton className="h-3 w-1/2" />
    </div>
  );
}
