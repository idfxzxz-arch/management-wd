export default function ProgressBar({ value = 0, showLabel = true, size = "md" }) {
  const numValue = Math.min(100, Math.max(0, Number(value) || 0));

  let barColor = "bg-[var(--accent)]";
  if (numValue >= 100) {
    barColor = "bg-emerald-500";
  } else if (numValue <= 25) {
    barColor = "bg-amber-500";
  }

  const heightClass = size === "sm" ? "h-1.5" : size === "lg" ? "h-3" : "h-2";

  return (
    <div className="w-full">
      {showLabel && (
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-medium">
          <span className="text-slate-400">Progress Pengerjaan</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">{numValue}%</span>
        </div>
      )}
      <div className={`w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 ${heightClass}`}>
        <div
          className={`h-full rounded-full ${barColor} transition-all duration-500 ease-out`}
          style={{ width: `${numValue}%` }}
        />
      </div>
    </div>
  );
}
