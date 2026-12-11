export default function StatCard({
  title,
  value,
  icon: Icon,
  tone = "blue",
  compact = false,
  trend = null,
  subtitle = null,
}) {
  const iconTones = {
    blue: "bg-[#eff4ff] text-[#2553c5] dark:bg-blue-500/15 dark:text-blue-300",
    green: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
    yellow: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
    red: "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
    purple: "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
    cyan: "bg-cyan-50 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-300",
    slate: "bg-slate-100 text-slate-700 dark:bg-slate-700/60 dark:text-slate-200",
  };

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-3.5 shadow-[0_6px_22px_-6px_rgba(15,23,42,0.05)] transition-all duration-250 hover:-translate-y-0.5 hover:border-blue-100 hover:shadow-[0_14px_28px_-8px_rgba(37,83,197,0.1)] dark:border-slate-800 dark:bg-[#151e31] dark:shadow-none dark:hover:border-blue-500/30 sm:p-5 ${
        compact ? "min-h-[92px] sm:min-h-[108px]" : "min-h-[124px]"
      }`}
    >
      <div className="flex h-full items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-400 sm:text-[11px]">{title}</p>
          <p
            className={`${
              compact ? "mt-1.5 text-xl sm:text-2xl" : "mt-2 text-[28px]"
            } font-semibold tracking-tight text-slate-900 dark:text-slate-100 leading-none`}
          >
            {value}
          </p>
          {subtitle && <p className="mt-2 truncate text-xs text-slate-400 dark:text-slate-400">{subtitle}</p>}
          {trend && (
            <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {trend}
            </div>
          )}
        </div>
        {Icon && (
          <div
            className={`shrink-0 rounded-xl p-2 transition-transform duration-250 group-hover:scale-105 sm:rounded-2xl sm:p-3 ${
              iconTones[tone] || iconTones.blue
            }`}
          >
            <Icon size={19} className="sm:h-[21px] sm:w-[21px]" />
          </div>
        )}
      </div>
    </div>
  );
}
