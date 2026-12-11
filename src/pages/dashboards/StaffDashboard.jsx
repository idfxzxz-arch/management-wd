import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock3,
  FileText,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import Badge from "../../components/Badge";
import DeadlineAlertBanner from "../../components/DeadlineAlertBanner";
import ProgressBar from "../../components/ProgressBar";
import StatCard from "../../components/StatCard";
import { useAppData } from "../../data/AppDataProvider";
import { getCurrentUser } from "../../utils/auth";

const formatDate = (date) => {
  if (!date) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
};

const daysUntil = (date) => {
  if (!date) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadline = new Date(date);
  deadline.setHours(0, 0, 0, 0);
  return Math.ceil((deadline - today) / 86400000);
};

const deadlineInfo = (date) => {
  const remaining = daysUntil(date);
  if (remaining === null) return { label: "Belum ada deadline", color: "bg-slate-100 text-slate-600 border-slate-200" };
  if (remaining < 0) return { label: `Terlambat ${Math.abs(remaining)} hari`, color: "bg-rose-50 text-rose-700 border-rose-200 shadow-sm font-semibold ring-1 ring-rose-300/60" };
  if (remaining === 0) return { label: "Deadline Hari Ini", color: "bg-amber-50 text-amber-700 border-amber-200 font-semibold ring-1 ring-amber-300/60" };
  if (remaining === 1) return { label: "Besok", color: "bg-amber-50 text-amber-600 border-amber-200 font-medium" };
  return { label: `${remaining} hari lagi`, color: "bg-blue-50 text-blue-700 border-blue-200" };
};

const statusTone = (task) => {
  const remaining = daysUntil(task.deadline);
  if (task.status === "Terlambat" || (remaining !== null && remaining < 0)) {
    return "border-rose-200/90 bg-gradient-to-r from-rose-50/40 via-white to-white hover:border-rose-300 dark:border-rose-500/30 dark:from-rose-950/30 dark:via-[#151e31] dark:to-[#151e31] dark:hover:border-rose-400/50";
  }
  if (task.approval === "Revisi" || task.status === "Revisi") {
    return "border-amber-200/90 bg-gradient-to-r from-amber-50/40 via-white to-white hover:border-amber-300 dark:border-amber-500/30 dark:from-amber-950/30 dark:via-[#151e31] dark:to-[#151e31] dark:hover:border-amber-400/50";
  }
  if (task.status === "Selesai" || task.approval === "Approved") {
    return "border-emerald-200/90 bg-gradient-to-r from-emerald-50/40 via-white to-white hover:border-emerald-300 dark:border-emerald-500/30 dark:from-emerald-950/30 dark:via-[#151e31] dark:to-[#151e31] dark:hover:border-emerald-400/50";
  }
  return "border-slate-200/90 bg-white hover:border-blue-300 dark:border-slate-700/70 dark:bg-[#151e31] dark:hover:border-blue-500/40";
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 11) return "Selamat Pagi";
  if (hour < 15) return "Selamat Siang";
  if (hour < 18) return "Selamat Sore";
  return "Selamat Malam";
}

export default function StaffDashboard() {
  const user = getCurrentUser();
  const { tasks, minutes, announcements, employeeName, loading, error } = useAppData();
  const personalTasks = tasks.filter((task) => String(task.assigneeId) === String(user.employeeId));
  const visibleMinutes = user.divisionId === "all" ? minutes : minutes.filter((minute) => minute.divisionId === user.divisionId);
  const roleLabel = user?.role === "Magang" ? "Magang" : "Staf";
  const displayName = user?.name || employeeName(user?.employeeId) || roleLabel;

  const activeTasks = personalTasks.filter((task) => !["Selesai", "Approved"].includes(task.status) && task.approval !== "Approved");
  const completedTasks = personalTasks.length - activeTasks.length;
  const waitingReview = personalTasks.filter((task) => ["Menunggu Review", "Revisi Dikirim Ulang"].includes(task.status) || task.approval === "Menunggu Review").length;
  const revisionTasks = personalTasks.filter((task) => task.status === "Revisi" || task.approval === "Revisi").length;
  const lateTasks = personalTasks.filter((task) => task.status === "Terlambat" || (daysUntil(task.deadline) !== null && daysUntil(task.deadline) < 0)).length;
  const averageProgress = personalTasks.length
    ? Math.round(personalTasks.reduce((total, task) => total + Number(task.progress || 0), 0) / personalTasks.length)
    : 0;

  const priorityTasks = [...personalTasks]
    .filter((task) => task.status !== "Selesai" && task.approval !== "Approved")
    .sort((a, b) => {
      const lateSort = Number(daysUntil(a.deadline) < 0) - Number(daysUntil(b.deadline) < 0);
      if (lateSort) return -lateSort;
      return new Date(a.deadline || "2999-12-31") - new Date(b.deadline || "2999-12-31");
    })
    .slice(0, 5);

  const latestAnnouncement = announcements[0];
  const greeting = getGreeting();

  const todayStr = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-6">
      {loading && (
        <div className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50/80 p-4 text-sm font-semibold text-blue-700 shadow-sm animate-pulse">
          <Sparkles size={18} className="animate-spin text-blue-600" />
          Memuat data tugas Anda...
        </div>
      )}
      {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700 shadow-sm">{error}</div>}
      <DeadlineAlertBanner user={user} />

      {/* Hero Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#dce6ff] bg-gradient-to-br from-[#f6f8ff] via-white to-[#eef3ff] p-6 sm:p-8 text-slate-900 shadow-[0_10px_30px_-12px_rgba(37,83,197,0.1)] dark:border-slate-800 dark:from-[#162138] dark:via-[#131b2e] dark:to-[#182542] dark:text-slate-100 dark:shadow-none">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blue-100/50 blur-3xl dark:bg-blue-500/10" />

        <div className="relative z-10 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff4ff] px-3 py-1 text-xs font-medium text-[var(--accent)] ring-1 ring-blue-200/70 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-400/25">
                <Sparkles size={12} /> Dashboard {roleLabel}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-normal text-slate-500 ring-1 ring-slate-200/80 dark:bg-slate-800/80 dark:text-slate-300 dark:ring-slate-700/70">
                <Calendar size={12} /> {todayStr}
              </span>
            </div>

            <h1 className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {greeting}, {displayName}
            </h1>
            <p className="mt-2 max-w-2xl text-xs sm:text-sm leading-relaxed text-slate-500 dark:text-slate-300">
              Fokus hari ini: selesaikan tugas prioritas, periksa catatan revisi, dan submit link Google Drive pekerjaan Anda agar segera direview oleh Kepala Divisi.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                to="/individual-jobdesk"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-medium text-white shadow-[0_8px_18px_-6px_var(--accent-shadow)] transition hover:bg-[var(--accent-hover)] hover:-translate-y-0.5"
              >
                Lihat Jobdesk Saya ({activeTasks.length})
              </Link>
              <Link
                to="/reviews"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 shadow-xs transition hover:border-blue-200 hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-blue-400/50 dark:hover:text-blue-300 hover:-translate-y-0.5"
              >
                Feedback & Review ({waitingReview})
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-[#e3ebff] bg-white p-5 shadow-xs dark:border-slate-700/60 dark:bg-[#111827]/75 lg:min-w-[320px]">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Progress Rata-rata Saya</p>
              <span className="rounded-full bg-[#eff4ff] px-2 py-0.5 text-[10px] font-medium text-[var(--accent)] dark:bg-blue-500/15 dark:text-blue-300">
                {completedTasks}/{personalTasks.length} Selesai
              </span>
            </div>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{averageProgress}%</p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-700"
                style={{ width: `${averageProgress}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Tugas Aktif" value={activeTasks.length} icon={Target} tone="blue" subtitle="Tugas yang harus diselesaikan" />
        <StatCard title="Menunggu Review" value={waitingReview} icon={Clock3} tone="yellow" subtitle="Drive telah dikirim" />
        <StatCard title="Perlu Revisi" value={revisionTasks} icon={AlertTriangle} tone="red" subtitle="Perlu perbaikan segera" />
        <StatCard title="Tugas Selesai" value={completedTasks} icon={CheckCircle2} tone="green" subtitle="Telah disetujui" />
      </div>

      {/* Priority Tasks List & Widgets */}
      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <section className="rounded-3xl border border-slate-200/90 bg-white shadow-card overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-slate-900">Prioritas Pekerjaan Saya</h2>
              <p className="text-xs text-slate-500">Urutan berdasarkan deadline dan urgensi tugas.</p>
            </div>
            <Link
              to="/individual-jobdesk"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_18px_-6px_var(--accent-shadow)] transition hover:bg-[var(--accent-hover)]"
            >
              Lihat Semua Jobdesk <ChevronRight size={14} />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 p-4 space-y-3">
            {priorityTasks.length ? (
              priorityTasks.map((task) => {
                const deadline = deadlineInfo(task.deadline);

                return (
                  <Link
                    key={task.id}
                    to={`/jobdesk/${task.id}`}
                    className="group block rounded-2xl transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <div className={`rounded-2xl border p-4 sm:p-5 shadow-sm transition-all group-hover:shadow-md ${statusTone(task)}`}>
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition text-sm sm:text-base">
                              {task.title}
                            </h3>
                            <Badge>{task.priority}</Badge>
                            <Badge>{task.status}</Badge>
                          </div>
                          {task.description && (
                            <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-2">
                              {task.description}
                            </p>
                          )}
                          {task.note && (
                            <p className="mt-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900">
                              <strong>Catatan:</strong> {task.note}
                            </p>
                          )}
                        </div>

                        <div className="shrink-0 flex items-center lg:flex-col lg:items-end justify-between gap-2">
                          <div className={`rounded-xl border px-3 py-2 text-right ${deadline.color}`}>
                            <p className="text-xs font-medium">{formatDate(task.deadline)}</p>
                            <p className="text-[11px] font-semibold">{deadline.label}</p>
                          </div>
                          <div className="hidden lg:flex items-center gap-1 text-xs font-semibold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                            Buka <ArrowRight size={14} />
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100">
                        <ProgressBar value={task.progress} size="sm" />
                      </div>
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
                  <CheckCircle2 size={28} />
                </div>
                <h3 className="mt-3.5 font-semibold text-slate-900 text-base">Tidak ada tugas aktif</h3>
                <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                  Semua pekerjaan Anda telah selesai atau menunggu penugasan baru.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Sidebar Widgets */}
        <aside className="space-y-6">
          {/* Deadline Warning Widget */}
          <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-card">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-md shadow-rose-500/20">
                <CalendarClock size={20} />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900 text-sm">Status Deadline</h2>
                <p className="text-xs text-slate-500">
                  {lateTasks ? `${lateTasks} tugas terlambat!` : "Jadwal pengerjaan aman"}
                </p>
              </div>
            </div>
            <div className="mt-4 space-y-2.5">
              {priorityTasks.slice(0, 3).map((task) => (
                <div key={task.id} className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                  <p className="text-xs font-medium text-slate-900 truncate">{task.title}</p>
                  <p className="mt-1 text-[11px] text-slate-500">{formatDate(task.deadline)} • {deadlineInfo(task.deadline).label}</p>
                </div>
              ))}
              {!priorityTasks.length && <p className="text-xs text-slate-400 text-center py-2">Belum ada deadline aktif.</p>}
            </div>
          </section>

          {/* Notulen Rapat Divisi */}
          <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-card">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/20">
                  <ClipboardList size={20} />
                </div>
                <div>
                  <h2 className="font-semibold text-slate-900 text-sm">Notulen Rapat</h2>
                  <p className="text-xs text-slate-500">{visibleMinutes.length} catatan tersedia</p>
                </div>
              </div>
              <Link to="/minutes" className="text-xs font-medium text-blue-600 hover:underline">Buka</Link>
            </div>
            <div className="mt-4 space-y-2.5">
              {visibleMinutes.slice(0, 3).map((minute) => (
                <Link
                  key={minute.id}
                  to={`/minutes/${minute.id}`}
                  className="block rounded-xl border border-slate-200/80 p-3 text-xs font-semibold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50/40"
                >
                  {minute.title}
                </Link>
              ))}
              {!visibleMinutes.length && <p className="text-xs text-slate-400 text-center py-2">Belum ada notulen rapat divisi.</p>}
            </div>
          </section>

          {/* Pengumuman Terbaru */}
          <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-card">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-md shadow-violet-500/20">
                <Bell size={20} />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900 text-sm">Pengumuman Internal</h2>
                <p className="text-xs text-slate-500">Kabar terbaru perusahaan</p>
              </div>
            </div>
            <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <p className="font-semibold text-slate-900 text-xs">{latestAnnouncement?.title || "Belum ada pengumuman"}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {latestAnnouncement?.content || "Data akan muncul setelah pengumuman ditambahkan."}
              </p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
