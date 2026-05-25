"use client";

export function LoadingState() {
  return (
    <div data-testid="loading-state" className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex items-center gap-3 p-4 bg-gray-100 rounded-lg animate-pulse"
        >
          <div className="w-5 h-5 bg-gray-300 rounded" />
          <div className="flex-1 h-4 bg-gray-300 rounded" />
        </div>
      ))}
    </div>
  );
}
