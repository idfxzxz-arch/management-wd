export default function ProgressBar({ value = 0, showLabel = true, size = "md" }) {
  const numValue = Math.min(100, Math.max(0, Number(value) || 0));

  let gradient = "from-blue-500 to-indigo-600";
  if (numValue >= 100) {
    gradient = "from-emerald-500 to-teal-500";
  } else if (numValue <= 25) {
    gradient = "from-amber-500 to-orange-500";
  }

  const heightClass = size === "sm" ? "h-1.5" : size === "lg" ? "h-3" : "h-2.5";

  return (
    <div className="w-full">
      {showLabel && (
        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
          <span className="text-slate-500">Progress Pengerjaan</span>
          <span className="font-bold text-slate-800">{numValue}%</span>
        </div>
      )}
      <div className={`w-full overflow-hidden rounded-full bg-slate-100 ${heightClass} ring-1 ring-slate-200/60 shadow-inner`}>
        <div
          className={`h-full rounded-full bg-gradient-to-r ${gradient} transition-all duration-500 ease-out shadow-sm`}
          style={{ width: `${numValue}%` }}
        />
      </div>
    </div>
  );
}
