export function Progress({ value = 0 }) {
  return (
    <div className="surface h-3 w-full overflow-hidden rounded-full">
      <div
        className="h-full rounded-full bg-[var(--primary)] transition-all"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
