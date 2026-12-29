import { AlertTriangle, CalendarClock, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { useAppData } from "../data/AppDataProvider";
import {
  formatMonthLabel,
  getUserAlerts,
  hasTargetWorkspaceAccess,
} from "../utils/targetAccess";

export default function DeadlineAlertBanner({ user, compact = false, onOpenNextMonth }) {
  const { tasks, settings } = useAppData();

  if (!hasTargetWorkspaceAccess(user, settings)) return null;

  const alerts = getUserAlerts(tasks, user, settings);
  const hasAnyAlert =
    alerts.overdue.length > 0 ||
    alerts.dueToday.length > 0 ||
    alerts.dueTomorrow.length > 0 ||
    alerts.dueSoon.length > 0 ||
    alerts.planningReminder;

  if (!hasAnyAlert) return null;

  return (
    <div className="space-y-3">
      {(alerts.overdue.length > 0 || alerts.dueToday.length > 0 || alerts.dueTomorrow.length > 0) && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/85 p-4 text-rose-900 shadow-xs dark:border-rose-500/30 dark:bg-rose-950/35 dark:text-rose-100">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
                <AlertTriangle size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold">Peringatan Deadline Target Kerja</p>
                <p className="mt-0.5 text-xs leading-relaxed text-rose-700 dark:text-rose-200/90">
                  {alerts.overdue.length > 0 && (
                    <span className="font-semibold">{alerts.overdue.length} target terlambat</span>
                  )}
                  {alerts.overdue.length > 0 && (alerts.dueToday.length > 0 || alerts.dueTomorrow.length > 0) ? " • " : ""}
                  {alerts.dueToday.length > 0 && (
                    <span className="font-semibold">{alerts.dueToday.length} deadline hari ini</span>
                  )}
                  {alerts.dueToday.length > 0 && alerts.dueTomorrow.length > 0 ? " • " : ""}
                  {alerts.dueTomorrow.length > 0 && <span>{alerts.dueTomorrow.length} deadline besok (H-1)</span>}
                  {!compact && alerts.overdue[0] && (
                    <span className="block pt-1 text-[11px] opacity-90">
                      Prioritas segera: &ldquo;{alerts.overdue[0].title}&rdquo; (deadline {alerts.overdue[0].deadline})
                    </span>
                  )}
                </p>
              </div>
            </div>
            <Link
              to="/calendar"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-rose-700"
            >
              <Clock3 size={14} />
              Cek Tanggalan
            </Link>
          </div>
        </div>
      )}

      {alerts.planningReminder && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/85 p-4 text-indigo-950 shadow-xs dark:border-indigo-500/30 dark:bg-indigo-950/35 dark:text-indigo-100">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                <CalendarClock size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold">Siklus Akhir Bulan: Persiapan {formatMonthLabel(alerts.nextMonthKey)}</p>
                <p className="mt-0.5 text-xs text-indigo-800 dark:text-indigo-200/90">
                  Anda belum menambahkan laporan atau rencana kerja untuk bulan depan. Klik tombol di samping untuk mengisi.
                </p>
              </div>
            </div>
            {onOpenNextMonth ? (
              <button
                type="button"
                onClick={onOpenNextMonth}
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
              >
                Isi Target Bulan Depan
              </button>
            ) : (
              <Link
                to="/calendar"
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
              >
                Isi Target Bulan Depan
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

