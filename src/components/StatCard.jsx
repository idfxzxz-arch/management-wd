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
    blue: "bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25",
    green: "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25",
    yellow: "bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25",
    red: "bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-lg shadow-rose-500/25",
    purple: "bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/25",
    cyan: "bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25",
    slate: "bg-gradient-to-br from-slate-600 to-slate-800 text-white shadow-lg shadow-slate-600/25",
  };

  const bgAccents = {
    blue: "group-hover:border-blue-200 group-hover:bg-gradient-to-br group-hover:from-white group-hover:to-blue-50/30",
    green: "group-hover:border-emerald-200 group-hover:bg-gradient-to-br group-hover:from-white group-hover:to-emerald-50/30",
    yellow: "group-hover:border-amber-200 group-hover:bg-gradient-to-br group-hover:from-white group-hover:to-amber-50/30",
    red: "group-hover:border-rose-200 group-hover:bg-gradient-to-br group-hover:from-white group-hover:to-rose-50/30",
    purple: "group-hover:border-purple-200 group-hover:bg-gradient-to-br group-hover:from-white group-hover:to-purple-50/30",
    cyan: "group-hover:border-cyan-200 group-hover:bg-gradient-to-br group-hover:from-white group-hover:to-cyan-50/30",
    slate: "group-hover:border-slate-300 group-hover:bg-gradient-to-br group-hover:from-white group-hover:to-slate-50/30",
  };

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-hover ${
        bgAccents[tone] || ""
      } ${compact ? "min-h-[110px]" : "min-h-[128px]"}`}
    >
      <div className="flex h-full items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p
            className={`${
              compact ? "mt-1.5 text-2xl" : "mt-2 text-3xl"
            } font-extrabold tracking-tight text-slate-900 leading-none`}
          >
            {value}
          </p>
          {subtitle && <p className="mt-1.5 text-xs text-slate-400 truncate">{subtitle}</p>}
          {trend && (
            <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {trend}
            </div>
          )}
        </div>
        {Icon && (
          <div
            className={`shrink-0 rounded-2xl p-3.5 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${
              iconTones[tone] || iconTones.blue
            }`}
          >
            <Icon size={22} />
          </div>
        )}
      </div>
      {/* Bottom subtle glow line */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-slate-200/50 to-transparent group-hover:via-blue-500/40 transition-colors" />
    </div>
  );
}
