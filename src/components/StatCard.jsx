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
    blue: "bg-[#eff4ff] text-[#2553c5]",
    green: "bg-emerald-50 text-emerald-600",
    yellow: "bg-amber-50 text-amber-600",
    red: "bg-rose-50 text-rose-600",
    purple: "bg-violet-50 text-violet-600",
    cyan: "bg-cyan-50 text-cyan-600",
    slate: "bg-slate-100 text-slate-700",
  };

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_6px_22px_-6px_rgba(15,23,42,0.05)] transition-all duration-250 hover:-translate-y-0.5 hover:border-blue-100 hover:shadow-[0_14px_28px_-8px_rgba(37,83,197,0.1)] ${
        compact ? "min-h-[108px]" : "min-h-[124px]"
      }`}
    >
      <div className="flex h-full items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{title}</p>
          <p
            className={`${
              compact ? "mt-1.5 text-2xl" : "mt-2 text-3xl"
            } font-extrabold tracking-tight text-slate-900 leading-none`}
          >
            {value}
          </p>
          {subtitle && <p className="mt-2 truncate text-xs text-slate-400">{subtitle}</p>}
          {trend && (
            <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {trend}
            </div>
          )}
        </div>
        {Icon && (
          <div
            className={`shrink-0 rounded-2xl p-3 transition-transform duration-250 group-hover:scale-105 ${
              iconTones[tone] || iconTones.blue
            }`}
          >
            <Icon size={21} />
          </div>
        )}
      </div>
    </div>
  );
}
