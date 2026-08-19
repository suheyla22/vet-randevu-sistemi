import type { CSSProperties } from "react";

export function SkeletonList({ count = 3, height = 64 }: { count?: number; height?: number }) {
  return (
    <div className="grid gap-2">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl bg-gray-100 animate-pulse"
          style={{ height }}
        />
      ))}
    </div>
  );
}

export function SkeletonBlock({
  className = "",
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return <div className={`rounded-xl bg-gray-100 animate-pulse ${className}`} style={style} />;
}
