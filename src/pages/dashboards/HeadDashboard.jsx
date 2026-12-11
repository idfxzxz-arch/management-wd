import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  FileCheck2,
  FileText,
  Filter,
  Flame,
  Layers,
  Sparkles,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import Badge from "../../components/Badge";
import DeadlineAlertBanner from "../../components/DeadlineAlertBanner";
import ProgressBar from "../../components/ProgressBar";
import StatCard from "../../components/StatCard";
import { useAppData } from "../../data/AppDataProvider";
import { getCurrentUser } from "../../utils/auth";
import { buildSubmissionRows, submissionStats } from "../../utils/submissions";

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
  if (remaining === null) return { label: "Tanpa deadline", color: "bg-slate-100 text-slate-600 border-slate-200" };
  if (remaining < 0) return { label: `Terlambat ${Math.abs(remaining)} hari`, color: "bg-rose-50 text-rose-700 border-rose-200 shadow-sm font-semibold ring-1 ring-rose-300/60" };
  if (remaining === 0) return { label: "Deadline Hari Ini", color: "bg-amber-50 text-amber-700 border-amber-200 font-semibold ring-1 ring-amber-300/60" };
  if (remaining === 1) return { label: "Besok", color: "bg-amber-50 text-amber-600 border-amber-200 font-medium" };
  return { label: `${remaining} hari lagi`, color: "bg-blue-50 text-blue-700 border-blue-200" };
};

const attentionCardBorder = (task) => {
  const remaining = daysUntil(task.deadline);
  if (task.status === "Terlambat" || (remaining !== null && remaining < 0)) {
    return "border-rose-200/90 bg-gradient-to-r from-rose-50/40 via-white to-white hover:border-rose-300 dark:border-rose-500/30 dark:from-rose-950/30 dark:via-[#151e31] dark:to-[#151e31] dark:hover:border-rose-400/50";
  }
  if (task.status === "Revisi" || task.approval === "Revisi") {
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

export default function HeadDashboard() {
  const user = getCurrentUser();
  const { employees, tasks, taskSubmissions, minutes, divisionName, employeeName, scopedByDivision, loading, error } = useAppData();
  const [filterTab, setFilterTab] = useState("all");

  if (!user) return <div className="surface-panel p-6 text-sm text-slate-500">Memuat profil...</div>;

  const divisionTasks = scopedByDivision(tasks, user);
  const members = scopedByDivision(employees, user).filter((employee) => !["Owner", "Wakil Owner", "Developer", "Administrator"].includes(employee.role));
  const staffMembers = members.filter((employee) => ["Staff", "Magang"].includes(employee.role));
  const latestMinutes = scopedByDivision(minutes, user).slice(0, 3);
  const employeeRole = (id) => employees.find((employee) => String(employee.id) === String(id))?.role || "Staff";
  const reviewRows = buildSubmissionRows(divisionTasks, taskSubmissions, { employeeName, employeeRole });
  const reviewStats = submissionStats(reviewRows);

  const completedTasks = divisionTasks.filter((task) => task.status === "Selesai" || task.approval === "Approved").length;
  const activeTasks = divisionTasks.length - completedTasks;
  const lateTasks = divisionTasks.filter((task) => task.status === "Terlambat" || (daysUntil(task.deadline) !== null && daysUntil(task.deadline) < 0)).length;
  const revisionTasks = divisionTasks.filter((task) => task.status === "Revisi" || task.approval === "Revisi").length;
  const averageProgress = divisionTasks.length
    ? Math.round(divisionTasks.reduce((total, task) => total + Number(task.progress || 0), 0) / divisionTasks.length)
    : 0;

  const reviewQueue = reviewRows
    .filter((row) => ["Menunggu Review", "Revisi Dikirim Ulang", "Terlambat"].includes(row.status))
    .sort((a, b) => new Date(a.deadline || "2999-12-31") - new Date(b.deadline || "2999-12-31"))
    .slice(0, 4);

  const priorityTasks = [...divisionTasks]
    .filter((task) => task.status !== "Selesai" && task.approval !== "Approved")
    .sort((a, b) => {
      const lateSort = Number(daysUntil(a.deadline) < 0) - Number(daysUntil(b.deadline) < 0);
      if (lateSort) return -lateSort;
      return new Date(a.deadline || "2999-12-31") - new Date(b.deadline || "2999-12-31");
    });

  const filteredTasks = priorityTasks.filter((task) => {
    if (filterTab === "urgent") return daysUntil(task.deadline) < 0 || task.status === "Terlambat" || task.priority === "Tinggi";
    if (filterTab === "revision") return task.status === "Revisi" || task.approval === "Revisi";
    if (filterTab === "inprogress") return task.status === "Proses" || (Number(task.progress) > 0 && Number(task.progress) < 100);
    return true;
  }).slice(0, 6);

  const divisionLabel = user.divisionId === "all" ? "Semua Divisi" : divisionName(user.divisionId);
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
          Memuat data dashboard terbaru...
        </div>
      )}
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700 shadow-sm">
          {error}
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
                <Sparkles size={12} /> Dashboard Kepala Divisi
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-normal text-slate-500 ring-1 ring-slate-200/80 dark:bg-slate-800/80 dark:text-slate-300 dark:ring-slate-700/70">
                <Calendar size={12} /> {todayStr}
              </span>
            </div>

            <h1 className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {greeting}, {user.name}
            </h1>
            <p className="mt-1 text-base font-semibold text-[var(--accent)] dark:text-blue-300">
              Divisi {divisionLabel}
            </p>
            <p className="mt-2 max-w-2xl text-xs sm:text-sm leading-relaxed text-slate-500 dark:text-slate-300">
              Pantau seluruh progres tim, tinjau antrian tugas Drive, dan ambil tindakan cepat terhadap pekerjaan yang membutuhkan revisi atau mendekati deadline.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                to="/division-jobdesk"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-medium text-white shadow-[0_8px_18px_-6px_var(--accent-shadow)] transition hover:bg-[var(--accent-hover)] hover:-translate-y-0.5"
              >
                + Kelola Jobdesk
              </Link>
              <Link
                to="/reviews"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 shadow-xs transition hover:border-blue-200 hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-blue-400/50 dark:hover:text-blue-300 hover:-translate-y-0.5"
              >
                <ClipboardCheck size={15} />
                Review Pengumpulan ({reviewStats.waitingReview + reviewStats.resentRevision})
              </Link>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[380px]">
            {/* Metric 1: Progress */}
            <div className="rounded-2xl border border-[#e3ebff] bg-white p-4 shadow-xs transition hover:border-blue-200 dark:border-slate-700/60 dark:bg-[#111827]/75 dark:hover:border-blue-500/40">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Progress Divisi</p>
                <span className="rounded-full bg-[#eff4ff] px-2 py-0.5 text-[10px] font-medium text-[var(--accent)] dark:bg-blue-500/15 dark:text-blue-300">
                  {completedTasks}/{divisionTasks.length} Tugas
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

            {/* Metric 2: Review Queue */}
            <div className="rounded-2xl border border-[#e3ebff] bg-white p-4 shadow-xs transition hover:border-blue-200 dark:border-slate-700/60 dark:bg-[#111827]/75 dark:hover:border-blue-500/40">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Antrian Review</p>
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                  Perlu Keputusan
                </span>
              </div>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {reviewStats.waitingReview + reviewStats.resentRevision}
              </p>
              <p className="mt-2 text-[11px] text-slate-400">
                {reviewStats.waitingReview} menunggu review • {reviewStats.resentRevision} kirim ulang
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Stat Cards Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Anggota Divisi"
          value={staffMembers.length}
          icon={Users}
          tone="blue"
          subtitle={`${staffMembers.filter((m) => m.role === "Staff").length} Staf • ${staffMembers.filter((m) => m.role === "Magang").length} Magang`}
        />
        <StatCard
          title="Tugas Aktif"
          value={activeTasks}
          icon={FileText}
          tone="purple"
          subtitle={`${priorityTasks.length} perlu dipantau`}
        />
        <StatCard
          title="Menunggu Review"
          value={reviewStats.waitingReview + reviewStats.resentRevision}
          icon={Clock3}
          tone="yellow"
          subtitle={`${reviewStats.waitingReview} link Drive masuk`}
        />
        <StatCard
          title="Perlu Revisi"
          value={revisionTasks + reviewStats.revision}
          icon={AlertTriangle}
          tone="red"
          subtitle={`${revisionTasks} tugas belum lolos`}
        />
        <StatCard
          title="Tugas Selesai"
          value={completedTasks}
          icon={CheckCircle2}
          tone="green"
          subtitle={`${averageProgress}% rata-rata selesai`}
        />
      </div>

      {/* Main Grid: Priority Tasks (Left) & Widgets (Right) */}
      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        {/* Left: Priority Tasks List */}
        <section className="rounded-3xl border border-slate-200/90 bg-white shadow-card overflow-hidden">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Flame size={20} className="text-amber-500" />
                <h2 className="text-lg font-semibold text-slate-900 tracking-tight">Tugas yang Perlu Dipantau</h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">Prioritas berdasarkan tenggat waktu, status revisi, dan keterlambatan.</p>
            </div>

            <Link
              to="/division-jobdesk"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_18px_-6px_var(--accent-shadow)] transition hover:bg-[var(--accent-hover)] hover:-translate-y-0.5"
            >
              Semua Jobdesk
              <ChevronRight size={15} />
            </Link>
          </div>

          {/* Quick Filter Tabs (Underline style matching reference UI) */}
          <div className="flex items-center gap-5 border-b border-slate-100 px-5 pt-2 overflow-x-auto text-xs">
            <button
              onClick={() => setFilterTab("all")}
              className={`relative whitespace-nowrap pb-2.5 transition ${
                filterTab === "all"
                  ? "font-semibold text-slate-900"
                  : "font-medium text-slate-400 hover:text-slate-600"
              }`}
            >
              Semua ({priorityTasks.length})
              {filterTab === "all" && <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[var(--accent)]" />}
            </button>
            <button
              onClick={() => setFilterTab("urgent")}
              className={`relative whitespace-nowrap pb-2.5 transition ${
                filterTab === "urgent"
                  ? "font-semibold text-rose-600"
                  : "font-medium text-slate-400 hover:text-rose-500"
              }`}
            >
              Mendesak / Terlambat ({lateTasks})
              {filterTab === "urgent" && <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-rose-500" />}
            </button>
            <button
              onClick={() => setFilterTab("revision")}
              className={`relative whitespace-nowrap pb-2.5 transition ${
                filterTab === "revision"
                  ? "font-semibold text-amber-600"
                  : "font-medium text-slate-400 hover:text-amber-500"
              }`}
            >
              Perlu Revisi ({revisionTasks})
              {filterTab === "revision" && <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-amber-500" />}
            </button>
            <button
              onClick={() => setFilterTab("inprogress")}
              className={`relative whitespace-nowrap pb-2.5 transition ${
                filterTab === "inprogress"
                  ? "font-semibold text-[var(--accent)]"
                  : "font-medium text-slate-400 hover:text-slate-600"
              }`}
            >
              Dalam Pengerjaan
              {filterTab === "inprogress" && <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[var(--accent)]" />}
            </button>
          </div>

          {/* Task List */}
          <div className="divide-y divide-slate-100 p-4 space-y-3">
            {filteredTasks.length ? (
              filteredTasks.map((task) => {
                const deadline = deadlineInfo(task.deadline);
                const isLate = daysUntil(task.deadline) < 0;

                return (
                  <Link
                    key={task.id}
                    to={`/jobdesk/${task.id}`}
                    className="group block rounded-2xl transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <div className={`rounded-2xl border p-4 sm:p-5 shadow-sm transition-all group-hover:shadow-md ${attentionCardBorder(task)}`}>
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition text-sm sm:text-base">
                              {task.title}
                            </h3>
                            <Badge>{task.priority}</Badge>
                            <Badge>{task.status}</Badge>
                          </div>

                          <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-500">
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 font-semibold text-slate-700 text-[10px]">
                              {employeeName(task.assigneeId)?.charAt(0) || "U"}
                            </div>
                            <span className="font-medium text-slate-800">{employeeName(task.assigneeId)}</span>
                            <span>•</span>
                            <span>Diberikan oleh: <strong className="text-slate-700">{task.assignedByName || task.assignedBy}</strong></span>
                          </div>

                          {task.description && (
                            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                              {task.description}
                            </p>
                          )}
                        </div>

                        {/* Deadline Box */}
                        <div className="shrink-0 flex items-center lg:flex-col lg:items-end justify-between gap-2">
                          <div className={`rounded-xl border px-3 py-2 text-right ${deadline.color}`}>
                            <p className="text-xs font-medium">{formatDate(task.deadline)}</p>
                            <p className="text-[11px] font-semibold">{deadline.label}</p>
                          </div>
                          <div className="hidden lg:flex items-center gap-1 text-xs font-semibold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                            Detail <ArrowRight size={14} />
                          </div>
                        </div>
                      </div>

                      {/* Progress bar inside card */}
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
                <h3 className="mt-3.5 font-semibold text-slate-900 text-base">Tidak ada tugas dalam kategori ini</h3>
                <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                  Semua tugas divisi telah selesai atau belum ada pekerjaan baru yang membutuhkan tindakan.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Right Widgets Column */}
        <aside className="space-y-6">
          {/* Widget 1: Antrian Review */}
          <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-card">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/20">
                  <ClipboardCheck size={20} />
                </div>
                <div>
                  <h2 className="font-semibold text-slate-900 text-sm">Antrian Review</h2>
                  <p className="text-xs text-slate-500">Pengumpulan Drive siap dicek</p>
                </div>
              </div>
              <Link to="/reviews" className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline">
                Lihat Semua
              </Link>
            </div>

            <div className="mt-4 space-y-2.5">
              {reviewQueue.length ? (
                reviewQueue.map((row) => (
                  <Link
                    key={row.id}
                    to="/reviews"
                    className="block rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 transition hover:border-amber-300 hover:bg-amber-50/50 hover:-translate-y-0.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-slate-900">{row.taskTitle}</p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {row.staffName} • {formatDate(row.deadline)}
                        </p>
                      </div>
                      <Badge>{row.status}</Badge>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 text-center">
                  <p className="text-xs font-semibold text-emerald-800">
                    🎉 Tidak ada antrian review yang tertunda.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Widget 2: Risiko Deadline Breakdown */}
          <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-card">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-md shadow-rose-500/20">
                <CalendarClock size={20} />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900 text-sm">Risiko Deadline</h2>
                <p className="text-xs text-slate-500">
                  {lateTasks ? `${lateTasks} pekerjaan butuh perhatian` : "Status deadline terkendali"}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-rose-100 bg-rose-50/60 p-4 text-center">
                <p className="text-2xl font-semibold text-rose-600">{lateTasks}</p>
                <p className="mt-1 text-[11px] font-medium text-rose-800 uppercase tracking-wide">Terlambat</p>
              </div>
              <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4 text-center">
                <p className="text-2xl font-semibold text-amber-600">{revisionTasks}</p>
                <p className="mt-1 text-[11px] font-medium text-amber-800 uppercase tracking-wide">Revisi Aktif</p>
              </div>
            </div>
          </section>

          {/* Widget 3: Notulen Rapat Divisi Terbaru */}
          <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-card">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/20">
                  <BarChart3 size={20} />
                </div>
                <div>
                  <h2 className="font-semibold text-slate-900 text-sm">Notulen Terbaru</h2>
                  <p className="text-xs text-slate-500">Keputusan & arahan rapat divisi</p>
                </div>
              </div>
              <Link to="/minutes" className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline">
                Lihat Semua
              </Link>
            </div>

            <div className="mt-4 space-y-2.5">
              {latestMinutes.length ? (
                latestMinutes.map((minute) => (
                  <Link
                    key={minute.id}
                    to={`/minutes/${minute.id}`}
                    className="block rounded-xl border border-slate-200/80 p-3 transition hover:border-blue-300 hover:bg-blue-50/40 hover:-translate-y-0.5"
                  >
                    <p className="text-xs font-medium text-slate-900 truncate">{minute.title}</p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {formatDate(minute.date)} • {minute.time}
                    </p>
                    {minute.decision && (
                      <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
                        {minute.decision}
                      </p>
                    )}
                  </Link>
                ))
              ) : (
                <p className="text-xs text-slate-500 p-2 text-center">Belum ada notulen rapat divisi.</p>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
