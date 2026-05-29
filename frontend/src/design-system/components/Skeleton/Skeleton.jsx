export function Skeleton({ className = '', style }) {
  return (
    <div
      className={['animate-pulse bg-[var(--color-bg-secondary)] border-2 border-[var(--color-border)]', className].join(' ')}
      style={style}
    />
  );
}

export function AssetCardSkeleton() {
  return (
    <div className="border-2 border-[var(--color-border)]" style={{ boxShadow: 'var(--shadow-card)' }}>
      <Skeleton className="aspect-[4/3] w-full border-0 border-b-2" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-4 w-3/4 border-0" />
        <Skeleton className="h-3 w-1/2 border-0" />
        <div className="flex gap-1 pt-1">
          <Skeleton className="h-5 w-12 border-0" />
          <Skeleton className="h-5 w-16 border-0" />
        </div>
      </div>
    </div>
  );
}
