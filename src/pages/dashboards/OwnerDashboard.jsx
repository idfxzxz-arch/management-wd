import {
  AlertTriangle,
  BarChart3,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileCheck2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import Badge from "../../components/Badge";
import DeadlineAlertBanner from "../../components/DeadlineAlertBanner";
import StatCard from "../../components/StatCard";
import { useAppData } from "../../data/AppDataProvider";
import { getCurrentUser } from "../../utils/auth";
import { buildSubmissionRows, submissionStats } from "../../utils/submissions";

const taskStatusColors = {
  selesai: "#10b981",
  proses: "#3b82f6",
  terlambat: "#f43f5e",
};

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

const deadlineLabel = (date) => {
  const remaining = daysUntil(date);
  if (remaining === null) return "Tanpa deadline";
  if (remaining < 0) return `Terlambat ${Math.abs(remaining)} hari`;
  if (remaining === 0) return "Deadline hari ini";
  if (remaining === 1) return "Besok";
  return `${remaining} hari lagi`;
};

function TaskStatusChart({ done, inProgress, late }) {
  const total = done + inProgress + late;
  const doneEnd = total ? (done / total) * 360 : 0;
  const progressEnd = total ? doneEnd + (inProgress / total) * 360 : 0;
  const chartBackground = total
    ? `conic-gradient(${taskStatusColors.selesai} 0deg ${doneEnd}deg, ${taskStatusColors.proses} ${doneEnd}deg ${progressEnd}deg, ${taskStatusColors.terlambat} ${progressEnd}deg 360deg)`
    : "#e2e8f0";
  const items = [
    { label: "Selesai", value: done, color: taskStatusColors.selesai },
    { label: "Dalam proses", value: inProgress, color: taskStatusColors.proses },
    { label: "Terlambat", value: late, color: taskStatusColors.terlambat },
  ];

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_6px_22px_-6px_rgba(15,23,42,0.05)] sm:p-6">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef3ff] text-[var(--accent)]">
          <BarChart3 size={20} />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900">Komposisi Status Tugas</h2>
          <p className="text-xs text-slate-500">Distribusi seluruh pekerjaan perusahaan.</p>
        </div>
      </div>
      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
        <div
          className="relative h-44 w-44 shrink-0 rounded-full shadow-inner p-1"
          style={{ background: chartBackground }}
          role="img"
          aria-label={`${done} tugas selesai, ${inProgress} dalam proses, ${late} terlambat`}
        >
          <div className="absolute inset-[20px] flex flex-col items-center justify-center rounded-full bg-white shadow-inner">
            <span className="text-3xl font-semibold tracking-tight text-slate-900">{total}</span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Tugas</span>
          </div>
        </div>
        <div className="w-full max-w-[240px] space-y-2.5">
          {items.map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2">
              <div className="flex items-center gap-2.5">
                <span className="h-3 w-3 rounded-full shadow-sm" style={{ backgroundColor: item.color }} />
                <span className="text-xs font-semibold text-slate-700">{item.label}</span>
              </div>
              <span className="text-sm font-semibold text-slate-900">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function DivisionPerformanceChart({ divisions, tasks }) {
  const rows = divisions
    .map((division) => {
      const divisionTasks = tasks.filter((task) => String(task.divisionId) === String(division.id));
      const value = divisionTasks.length
        ? Math.round(divisionTasks.reduce((sum, task) => sum + (Number(task.progress) || 0), 0) / divisionTasks.length)
        : 0;
      const late = divisionTasks.filter((task) => task.status === "Terlambat" || daysUntil(task.deadline) < 0).length;
      return { ...division, value, taskCount: divisionTasks.length, late };
    })
    .sort((a, b) => b.value - a.value);

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_6px_22px_-6px_rgba(15,23,42,0.05)] sm:p-6">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <TrendingUp size={20} />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">Performa Divisi</h2>
            <p className="text-xs text-slate-500">Rata-rata progres tugas per divisi.</p>
          </div>
        </div>
        <Link to="/divisions" className="text-xs font-medium text-blue-600 hover:underline">Lihat Semua</Link>
      </div>
      <div className="mt-5 space-y-3">
        {rows.map((division) => (
          <div key={division.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 transition hover:border-blue-200">
            <div className="mb-2 flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">{division.name}</p>
                <p className="text-[11px] text-slate-500">{division.taskCount} tugas • {division.late} terlambat</p>
              </div>
              <span className="font-semibold text-blue-700 text-sm">{division.value}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-200/80">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all duration-500"
                style={{ width: `${division.value}%` }}
              />
            </div>
          </div>
        ))}
        {!rows.length && <p className="py-8 text-center text-xs text-slate-400">Belum ada data divisi.</p>}
      </div>
    </section>
  );
}

export default function OwnerDashboard() {
  const user = getCurrentUser();
  const isDeputyOwner = user?.role === "Wakil Owner";
  const isDeveloper = user?.role === "Developer";
  const isAdmin = user?.role === "Administrator";
  const { divisions, employees, tasks, taskSubmissions, activityLogs, employeeName, loading, error } = useAppData();
  const done = tasks.filter((task) => task.status === "Selesai" || task.approval === "Approved").length;
  const late = tasks.filter((task) => task.status === "Terlambat" || daysUntil(task.deadline) < 0).length;
  const inProgress = Math.max(tasks.length - done - late, 0);
  const progress = tasks.length
    ? Math.round(tasks.reduce((sum, task) => sum + (Number(task.progress) || 0), 0) / tasks.length)
    : 0;
  const totalStaff = employees.filter((employee) => !["Owner", "Wakil Owner", "Developer", "Administrator"].includes(employee.role)).length;
  const limitedEmployeeAccess = (user?.role === "Owner" || user?.role === "Wakil Owner" || user?.role === "Developer") && employees.length > 0 && employees.length < 10;
  const employeeRole = (id) => employees.find((employee) => String(employee.id) === String(id))?.role || "Staff";
  const reviewRows = buildSubmissionRows(tasks, taskSubmissions, { employeeName, employeeRole });
  const reviewStats = submissionStats(reviewRows);
  const reviewQueueCount = reviewStats.waitingReview + reviewStats.resentRevision;
  const needsAttention = late + reviewStats.revision + reviewQueueCount;
  const roleTitle = isDeveloper ? "Dashboard Developer" : isAdmin ? "Dashboard Admin" : isDeputyOwner ? "Dashboard Wakil Owner" : "Dashboard Owner";

  const attentionTasks = [...tasks]
    .filter((task) => task.status === "Terlambat" || task.status === "Revisi" || task.approval === "Revisi" || daysUntil(task.deadline) < 0)
    .sort((a, b) => new Date(a.deadline || "2999-12-31") - new Date(b.deadline || "2999-12-31"))
    .slice(0, 4);

  const reviewQueue = reviewRows
    .filter((row) => ["Menunggu Review", "Revisi Dikirim Ulang", "Terlambat"].includes(row.status))
    .sort((a, b) => new Date(a.deadline || "2999-12-31") - new Date(b.deadline || "2999-12-31"))
    .slice(0, 4);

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
          Memuat data executive overview...
        </div>
      )}
      {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700 shadow-sm">{error}</div>}
      {limitedEmployeeAccess && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-semibold text-amber-800 shadow-sm">
          Data staf yang terbaca belum lengkap. Logout lalu login ulang agar role terbaru tersinkron.
        </div>
      )}
      <DeadlineAlertBanner user={user} />

      {/* Hero Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#dce6ff] bg-gradient-to-br from-[#f6f8ff] via-white to-[#eef3ff] p-6 sm:p-8 text-slate-900 shadow-[0_10px_30px_-12px_rgba(37,83,197,0.1)] dark:border-slate-800 dark:from-[#162138] dark:via-[#131b2e] dark:to-[#182542] dark:text-slate-100 dark:shadow-none">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blue-100/50 blur-3xl dark:bg-blue-500/10" />

        <div className="relative z-10 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff4ff] px-3 py-1 text-xs font-medium text-[var(--accent)] ring-1 ring-blue-200/70 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-400/25">
                <Sparkles size={12} /> Executive Overview
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-normal text-slate-500 ring-1 ring-slate-200/80 dark:bg-slate-800/80 dark:text-slate-300 dark:ring-slate-700/70">
                <Calendar size={12} /> {todayStr}
              </span>
            </div>

            <h1 className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">{roleTitle}</h1>
            <p className="mt-2 max-w-2xl text-xs sm:text-sm leading-relaxed text-slate-500 dark:text-slate-300">
              Ringkasan kondisi perusahaan, pemantauan performa divisi, serta kontrol keputusan tugas dan review secara menyeluruh.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                to="/division-jobdesk"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-medium text-white shadow-[0_8px_18px_-6px_var(--accent-shadow)] transition hover:bg-[var(--accent-hover)] hover:-translate-y-0.5"
              >
                + Buat Jobdesk
              </Link>
              <Link
                to="/reviews"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 shadow-xs transition hover:border-blue-200 hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-blue-400/50 dark:hover:text-blue-300 hover:-translate-y-0.5"
              >
                Review Pengumpulan ({reviewQueueCount})
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[380px]">
            <div className="rounded-2xl border border-[#e3ebff] bg-white p-4 shadow-xs transition hover:border-blue-200 dark:border-slate-700/60 dark:bg-[#111827]/75 dark:hover:border-blue-500/40">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Progress Perusahaan</p>
                <span className="rounded-full bg-[#eff4ff] px-2 py-0.5 text-[10px] font-medium text-[var(--accent)] dark:bg-blue-500/15 dark:text-blue-300">
                  {done}/{tasks.length} Selesai
                </span>
              </div>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{progress}%</p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-700"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#e3ebff] bg-white p-4 shadow-xs transition hover:border-blue-200 dark:border-slate-700/60 dark:bg-[#111827]/75 dark:hover:border-blue-500/40">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Perlu Keputusan</p>
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                  Action Required
                </span>
              </div>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{needsAttention}</p>
              <p className="mt-2 text-[11px] text-slate-400">
                {late} terlambat • {reviewQueueCount} antrian review
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Total Divisi" value={divisions.length} icon={Building2} tone="blue" subtitle="Struktur aktif" />
        <StatCard title="Total Staf" value={totalStaff} icon={Users} tone="purple" subtitle="Anggota terdaftar" />
        <StatCard title="Menunggu Review" value={reviewQueueCount} icon={Clock3} tone="yellow" subtitle="Drive siap dicek" />
        <StatCard title="Tugas Terlambat" value={late} icon={AlertTriangle} tone="red" subtitle="Perlu tindak lanjut" />
        <StatCard title="Tugas Selesai" value={done} icon={CheckCircle2} tone="green" subtitle={`${progress}% total terselesaikan`} />
      </div>

      {/* Analytics Charts */}
      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <TaskStatusChart done={done} inProgress={inProgress} late={late} />
        <DivisionPerformanceChart divisions={divisions} tasks={tasks} />
      </div>

      {/* Bottom Attention & Activity */}
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        {/* Butuh Perhatian */}
        <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-card sm:p-6">
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Butuh Perhatian Management</h2>
              <p className="text-xs text-slate-500">Tugas yang terlambat atau revisi yang perlu supervisi.</p>
            </div>
            <Link
              to="/division-jobdesk"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
            >
              Lihat Jobdesk <ChevronRight size={14} />
            </Link>
          </div>
          <div className="divide-y divide-slate-100 mt-2">
            {attentionTasks.length ? (
              attentionTasks.map((task) => (
                <Link key={task.id} to={`/jobdesk/${task.id}`} className="block py-3.5 transition hover:bg-slate-50/70 rounded-xl px-2">
                  <div className="rounded-2xl border border-rose-100 bg-rose-50/40 p-3.5">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-slate-900 text-xs sm:text-sm">{task.title}</h3>
                          <Badge>{task.status}</Badge>
                          <Badge>{task.priority}</Badge>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {employeeName(task.assigneeId)} • Divisi {task.divisionId}
                        </p>
                      </div>
                      <div className="shrink-0 rounded-xl border border-white bg-white px-3 py-1.5 text-right shadow-sm">
                        <p className="font-semibold text-xs text-slate-900">{formatDate(task.deadline)}</p>
                        <p className={`text-[11px] font-semibold ${daysUntil(task.deadline) < 0 ? "text-rose-600" : "text-slate-500"}`}>
                          {deadlineLabel(task.deadline)}
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="py-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <ShieldCheck size={24} />
                </div>
                <h3 className="mt-2 text-xs font-medium text-slate-900">Kondisi Aman</h3>
                <p className="mt-0.5 text-[11px] text-slate-500">Tidak ada tugas terlambat atau revisi aktif.</p>
              </div>
            )}
          </div>
        </section>

        {/* Antrian Review */}
        <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/20">
                <FileCheck2 size={20} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">Antrian Review</h2>
                <p className="text-xs text-slate-500">Drive yang menunggu approval</p>
              </div>
            </div>
            <Link to="/reviews" className="text-xs font-medium text-blue-600 hover:underline">Buka Semua</Link>
          </div>

          <div className="mt-4 space-y-2.5">
            {reviewQueue.length ? (
              reviewQueue.map((row) => (
                <Link
                  key={row.id}
                  to="/reviews"
                  className="block rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 transition hover:border-amber-300 hover:bg-amber-50/50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-slate-900">{row.taskTitle}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">{row.staffName} • {formatDate(row.deadline)}</p>
                    </div>
                    <Badge>{row.status}</Badge>
                  </div>
                </Link>
              ))
            ) : (
              <p className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 text-xs font-semibold text-emerald-800 text-center">
                Tidak ada pengumpulan yang menunggu review.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Activity Log */}
      <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-card sm:p-6">
        <div className="flex flex-col gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Aktivitas Terbaru</h2>
            <p className="text-xs text-slate-500">Pembaruan terakhir dari sistem dan tindakan tim.</p>
          </div>
          <Link to="/activity-log" className="text-xs font-medium text-blue-600 hover:underline">
            Lihat Log Lengkap
          </Link>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {activityLogs.slice(0, 4).map((log) => {
            const status = log.severity === "danger" ? "Terlambat" : log.severity === "owner" ? "Owner" : log.severity === "warning" ? "Pending" : "Selesai";
            return (
              <div key={log.id} className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 transition hover:border-blue-200">
                <p className="text-xs leading-relaxed text-slate-700">
                  <span className="font-semibold text-slate-900">{log.actor}</span> {log.action}
                </p>
                <div className="mt-2.5 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-400">{log.time}</span>
                  <Badge>{status}</Badge>
                </div>
              </div>
            );
          })}
          {!activityLogs.length && <p className="py-6 text-xs text-slate-400">Belum ada aktivitas terbaru.</p>}
        </div>
      </section>
    </div>
  );
}
