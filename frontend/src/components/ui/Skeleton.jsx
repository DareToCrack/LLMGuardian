export function Skeleton({ className = '', style = {} }) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{ height: 14, borderRadius: 'var(--radius-sm)', ...style }}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <Skeleton style={{ width: 32, height: 32, borderRadius: 'var(--radius-md)' }} />
        <Skeleton style={{ width: 48, height: 18, borderRadius: 99 }} />
      </div>
      <Skeleton style={{ width: '60%', height: 24 }} />
      <Skeleton style={{ width: '80%', height: 12 }} />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <Skeleton style={{ width: 60, height: 20, borderRadius: 99 }} />
      <Skeleton style={{ flex: 1, height: 14 }} />
      <Skeleton style={{ width: 80, height: 20, borderRadius: 99 }} />
    </div>
  );
}
