import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  ExternalLink,
  Pencil,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserPlus,
} from "lucide-react";
import Badge from "../../components/Badge";
import DeadlineAlertBanner from "../../components/DeadlineAlertBanner";
import Modal from "../../components/Modal";
import { Page } from "../../components/PageShell";
import SelfTargetModal from "../../components/SelfTargetModal";
import StatCard from "../../components/StatCard";
import { useAppData } from "../../data/AppDataProvider";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import { getCurrentUser } from "../../utils/auth";
import { logActivity } from "../../utils/activity";
import {
  TARGET_STATUS_OPTIONS,
  TARGET_WORKSPACE_SETTING_KEY,
  canManageTargetAllowlist,
  formatMonthLabel,
  formatShortDate,
  getAllowedTargetEmails,
  getCalendarDays,
  getDeadlineMeta,
  getPicColorStyle,
  hasTargetWorkspaceAccess,
  isTargetOwner,
  monthKeyFromDate,
  parseAllowedEmails,
  shiftMonthKey,
  toLocalDateKey,
} from "../../utils/targetAccess";

const WEEK_DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const chipToneClasses = {
  rose: "border-rose-200 bg-rose-50/90 text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-200",
  amber: "border-amber-200 bg-amber-50/90 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-200",
  emerald: "border-emerald-200 bg-emerald-50/90 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-200",
  blue: "border-blue-200 bg-blue-50/90 text-blue-800 dark:border-blue-500/30 dark:bg-blue-950/50 dark:text-blue-200",
  pink: "border-pink-200 bg-pink-50/95 text-pink-700 dark:border-pink-500/35 dark:bg-pink-950/50 dark:text-pink-200",
  pinkUrgent: "border-pink-300 bg-pink-100/95 text-pink-800 dark:border-pink-400/50 dark:bg-pink-900/60 dark:text-pink-100",
  slate: "border-slate-200 bg-slate-50/90 text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200",
};

const chipDotClasses = {
  rose: "bg-rose-500",
  amber: "bg-amber-500",
  emerald: "bg-emerald-500",
  blue: "bg-blue-500",
  pink: "bg-pink-500",
  pinkUrgent: "bg-pink-600",
  slate: "bg-slate-400 dark:bg-slate-500",
};

export default function TargetCalendar() {
  const user = getCurrentUser();
  const { tasks, employees, settings, divisionName, employeeName, loading, error, reload, patchData } = useAppData();

  const hasAccess = hasTargetWorkspaceAccess(user, settings);
  const isOwner = isTargetOwner(user);
  const isNaylaUser =
    user?.email?.trim().toLowerCase() === "naylarizki16@gmail.com" ||
    user?.name?.trim().toLowerCase().includes("nayla");
  const canEditAllowlist = canManageTargetAllowlist(user);
  const allowedEmails = useMemo(() => getAllowedTargetEmails(settings), [settings]);

  const todayKey = toLocalDateKey(new Date());
  const currentMonthKey = monthKeyFromDate(new Date());
  const nextMonthKey = shiftMonthKey(currentMonthKey, 1);

  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey);
  const [viewMode, setViewMode] = useState("calendar");
  const [picFilter, setPicFilter] = useState("all");
  const [accFilter, setAccFilter] = useState("all");

  const [selectedDate, setSelectedDate] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [creatingDate, setCreatingDate] = useState(null);
  const [evaluatingTask, setEvaluatingTask] = useState(null);
  const [evalNote, setEvalNote] = useState("");
  const [deletingTask, setDeletingTask] = useState(null);
  const [allowlistOpen, setAllowlistOpen] = useState(false);

  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const allowedEmployees = useMemo(
    () =>
      employees.filter(
        (emp) => emp.status === "Aktif" && allowedEmails.includes(String(emp.email || "").toLowerCase())
      ),
    [employees, allowedEmails]
  );

  const employeeById = useMemo(
    () => new Map(employees.map((emp) => [String(emp.id), emp])),
    [employees]
  );

  const picColorForTask = (task) => getPicColorStyle(employeeById.get(String(task.assigneeId)));

  const monthTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        const tMonth = task.targetMonth || (task.deadline ? String(task.deadline).slice(0, 7) : "");
        if (tMonth !== selectedMonth) return false;
        if (picFilter !== "all" && String(task.assigneeId) !== String(picFilter)) return false;
        if (accFilter !== "all" && (task.targetStatus || "Disetujui") !== accFilter) return false;
        return true;
      })
      .sort((a, b) => new Date(a.deadline || "2999-12-31") - new Date(b.deadline || "2999-12-31"));
  }, [tasks, selectedMonth, picFilter, accFilter]);

  const calendarCells = useMemo(() => getCalendarDays(selectedMonth), [selectedMonth]);

  const tasksByDate = useMemo(() => {
    const map = new Map();
    for (const task of monthTasks) {
      const key = task.deadline ? String(task.deadline).slice(0, 10) : "";
      if (!key) continue;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(task);
    }
    return map;
  }, [monthTasks]);

  const stats = useMemo(() => {
    const waiting = monthTasks.filter((t) => t.targetStatus === "Menunggu ACC Owner").length;
    const approved = monthTasks.filter((t) => (t.targetStatus || "Disetujui") === "Disetujui").length;
    const evaluated = monthTasks.filter((t) => t.targetStatus === "Perlu Evaluasi").length;
    const overdue = monthTasks.filter((t) => getDeadlineMeta(t).severity === "overdue").length;
    return { total: monthTasks.length, waiting, approved, issue: evaluated + overdue };
  }, [monthTasks]);

  if (!hasAccess) {
    return (
      <Page title="Tanggalan & Target Bulanan" subtitle="Workspace target bulanan & kalender kerja.">
        <div className="surface-panel p-6 text-sm text-slate-600">
          Fitur Tanggalan & Target Bulanan saat ini hanya diaktifkan untuk akun yang terdaftar (Pak Wildan, Tegar, Nayla, Ayu, dan Tim Desain Grafis).
        </div>
      </Page>
    );
  }

  function canEditTask(task) {
    if (isOwner) return true;
    return String(task.assigneeId) === String(user?.employeeId);
  }

  function canDeleteTask(task) {
    if (isOwner) return true;
    if (user?.role === "Kepala Divisi" && (user.divisionId === "all" || task.divisionId === user.divisionId)) {
      return true;
    }
    return (
      String(task.assigneeId) === String(user?.employeeId) &&
      task.isSelfAssigned &&
      task.targetStatus !== "Disetujui"
    );
  }

  async function approveTarget(task) {
    if (!isOwner || !isSupabaseConfigured || busy) return;
    setNotice("");
    const now = new Date().toISOString();
    const nextHistory = [...(task.history || []), `${user?.name || "Owner"} menyetujui (ACC) target kerja`];

    // Optimistic update for instant UI response
    patchData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((item) =>
        item.id === task.id
          ? {
              ...item,
              targetStatus: "Disetujui",
              ownerEvalNote: "",
              targetReviewedAt: now,
              targetReviewedBy: user?.name || "Owner",
              history: nextHistory,
            }
          : item
      ),
    }));
    setNotice(`Target "${task.title}" berhasil di-ACC.`);

    const { error: updateError } = await supabase
      .from("tasks")
      .update({
        target_status: "Disetujui",
        owner_eval_note: "",
        target_reviewed_at: now,
        target_reviewed_by: user?.name || "Owner",
        history: nextHistory,
      })
      .eq("id", task.id);

    if (updateError) {
      setNotice(updateError.message);
      reload(["tasks"]);
      return;
    }

    logActivity({
      actor: user?.name || "Owner",
      divisionId: task.divisionId || "all",
      action: `ACC target "${task.title}" milik ${employeeName(task.assigneeId)}`,
      severity: "success",
    });
    reload(["tasks"]);
  }

  async function approveAllWaiting() {
    if (!isOwner || !isSupabaseConfigured || busy) return;
    const pending = monthTasks.filter((t) => t.targetStatus === "Menunggu ACC Owner");
    if (!pending.length) return;
    setNotice("");
    const now = new Date().toISOString();
    const ids = pending.map((t) => t.id);
    const idSet = new Set(ids);

    patchData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((item) =>
        idSet.has(item.id)
          ? {
              ...item,
              targetStatus: "Disetujui",
              ownerEvalNote: "",
              targetReviewedAt: now,
              targetReviewedBy: user?.name || "Owner",
            }
          : item
      ),
    }));
    setNotice(`${pending.length} target berhasil di-ACC.`);

    const { error: bulkError } = await supabase
      .from("tasks")
      .update({
        target_status: "Disetujui",
        owner_eval_note: "",
        target_reviewed_at: now,
        target_reviewed_by: user?.name || "Owner",
      })
      .in("id", ids);

    if (bulkError) {
      setNotice(bulkError.message);
      reload(["tasks"]);
      return;
    }

    logActivity({
      actor: user?.name || "Owner",
      divisionId: "all",
      action: `ACC massal ${pending.length} target bulan ${formatMonthLabel(selectedMonth)}`,
      severity: "success",
    });
    reload(["tasks"]);
  }

  async function submitEvaluation(event) {
    event.preventDefault();
    if (!isOwner || !evaluatingTask || !evalNote.trim()) {
      setNotice("Isi catatan evaluasi / peringatan untuk tim.");
      return;
    }
    const targetTask = evaluatingTask;
    const trimmedNote = evalNote.trim();
    const now = new Date().toISOString();
    const nextHistory = [
      ...(targetTask.history || []),
      `${user?.name || "Owner"} memberi evaluasi/peringatan target: ${trimmedNote}`,
    ];

    patchData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((item) =>
        item.id === targetTask.id
          ? {
              ...item,
              targetStatus: "Perlu Evaluasi",
              ownerEvalNote: trimmedNote,
              targetReviewedAt: now,
              targetReviewedBy: user?.name || "Owner",
              history: nextHistory,
            }
          : item
      ),
    }));
    setEvaluatingTask(null);
    setEvalNote("");
    setNotice("Catatan evaluasi / peringatan berhasil dikirim.");

    const { error: evalError } = await supabase
      .from("tasks")
      .update({
        target_status: "Perlu Evaluasi",
        owner_eval_note: trimmedNote,
        target_reviewed_at: now,
        target_reviewed_by: user?.name || "Owner",
        history: nextHistory,
      })
      .eq("id", targetTask.id);

    if (evalError) {
      setNotice(evalError.message);
      reload(["tasks"]);
      return;
    }

    logActivity({
      actor: user?.name || "Owner",
      divisionId: targetTask.divisionId || "all",
      action: `memberi evaluasi target "${targetTask.title}" - ${trimmedNote}`,
      severity: "warning",
    });
    reload(["tasks"]);
  }

  async function deleteTarget() {
    if (!deletingTask || !canDeleteTask(deletingTask) || busy) return;
    const targetTask = deletingTask;
    setNotice("");

    // Optimistic remove for instant UI feedback
    patchData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((item) => item.id !== targetTask.id),
    }));
    setDeletingTask(null);
    setNotice("Agenda target berhasil dihapus.");

    const { error: delError } = await supabase.from("tasks").delete().eq("id", targetTask.id);
    if (delError) {
      setNotice(delError.message);
      reload(["tasks"]);
      return;
    }

    logActivity({
      actor: user?.name || "User",
      divisionId: targetTask.divisionId || "all",
      action: `menghapus agenda/target "${targetTask.title}"`,
      severity: "warning",
    });
  }

  const dayModalTasks = selectedDate ? tasksByDate.get(selectedDate) || [] : [];

  return (
    <Page
      title="Tanggalan & Target Bulanan"
      subtitle="Rencana jobdesk tanggal 1–30, notulen kerja mandiri, ACC Owner, dan penguatan peringatan deadline."
      action={
        <div className={`grid w-full gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center ${canEditAllowlist ? "grid-cols-2" : "grid-cols-1"}`}>
          {canEditAllowlist && (
            <button
              type="button"
              onClick={() => setAllowlistOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:px-3.5 sm:py-2"
            >
              <UserPlus size={15} className="shrink-0" />
              <span className="truncate">Akses Tim ({allowedEmails.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setCreatingDate(`${selectedMonth}-01`)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[var(--accent-hover)] sm:px-4 sm:py-2"
          >
            <Plus size={15} className="shrink-0" />
            <span className="truncate">Tambah Target</span>
          </button>
        </div>
      }
    >
      <DeadlineAlertBanner
        user={user}
        onOpenNextMonth={() => {
          setSelectedMonth(nextMonthKey);
          setViewMode("list");
        }}
        onOpenPendingAcc={() => {
          setAccFilter("Menunggu ACC Owner");
          setViewMode("list");
        }}
      />

      {loading && <div className="surface-panel p-4 text-sm text-slate-500">Memuat data tanggalan...</div>}
      {error && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">{error}</div>}
      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">
        <StatCard title="Target Bulan Ini" value={stats.total} icon={CalendarIcon} tone="blue" compact />
        <StatCard title="Menunggu ACC Owner" value={stats.waiting} icon={ClipboardList} tone="amber" compact />
        <StatCard title="Disetujui Owner" value={stats.approved} icon={ShieldCheck} tone="green" compact />
        <StatCard title="Evaluasi / Terlambat" value={stats.issue} icon={AlertTriangle} tone="red" compact />
      </div>

      {/* Month Navigator & Filter Bar */}
      <div className="surface-panel flex flex-col gap-3 p-3.5 sm:p-4">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="flex items-center justify-between gap-2 sm:justify-start">
              <button
                type="button"
                onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                aria-label="Bulan sebelumnya"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="flex-1 text-center text-sm font-semibold text-slate-900 dark:text-slate-100 sm:min-w-[160px] sm:flex-none">
                {formatMonthLabel(selectedMonth)}
              </span>
              <button
                type="button"
                onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                aria-label="Bulan berikutnya"
              >
                <ChevronRight size={16} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
              <button
                type="button"
                onClick={() => setSelectedMonth(currentMonthKey)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition sm:py-1.5 ${
                  selectedMonth === currentMonthKey
                    ? "bg-slate-900 text-white dark:bg-[var(--accent)]"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                Bulan Ini
              </button>
              <button
                type="button"
                onClick={() => setSelectedMonth(nextMonthKey)}
                className={`truncate rounded-lg px-2.5 py-2 text-xs font-semibold transition sm:px-3 sm:py-1.5 ${
                  selectedMonth === nextMonthKey
                    ? "bg-indigo-600 text-white"
                    : "border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/35 dark:bg-indigo-950/40 dark:text-indigo-200"
                }`}
              >
                Bulan Depan (1–30)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900/70 sm:inline-flex sm:w-auto">
            <button
              type="button"
              onClick={() => setViewMode("calendar")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === "calendar"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              Kalender
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`truncate rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === "list"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              Daftar ({monthTasks.length})
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-3 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <select
              className="form-control h-9 w-full py-1 text-xs sm:w-auto"
              value={picFilter}
              onChange={(e) => setPicFilter(e.target.value)}
            >
              <option value="all">Semua PIC Tim</option>
              {allowedEmployees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.role})
                </option>
              ))}
            </select>

            <select
              className="form-control h-9 w-full py-1 text-xs sm:w-auto"
              value={accFilter}
              onChange={(e) => setAccFilter(e.target.value)}
            >
              <option value="all">Semua Status ACC</option>
              {TARGET_STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {isOwner && stats.waiting > 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={approveAllWaiting}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60 sm:w-auto"
            >
              <CheckCheck size={15} />
              ACC Semua Menunggu ({stats.waiting})
            </button>
          )}
        </div>
      </div>

      {viewMode === "calendar" ? (
        <section className="surface-panel overflow-hidden p-3 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-medium text-slate-500">Warna PIC:</span>
              {allowedEmployees.map((emp) => {
                const style = getPicColorStyle(emp);
                const active = String(picFilter) === String(emp.id);
                return (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => setPicFilter(active ? "all" : String(emp.id))}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                      style.pill
                    } ${active ? "ring-2 ring-slate-900/20 dark:ring-white/30" : "opacity-90 hover:opacity-100"}`}
                    title={active ? "Klik untuk tampilkan semua PIC" : `Filter agenda ${emp.name}`}
                  >
                    <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                    <span>{emp.name.split(" ")[0]}</span>
                  </button>
                );
              })}
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-200">
              Siklus pengisian tgl 30 untuk target tgl 1–30 bulan depan
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1 pb-2 text-center text-[10px] font-semibold uppercase tracking-wider text-slate-400 sm:gap-2 sm:text-xs">
            {WEEK_DAYS.map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>

          {/* Unified 7-column calendar (Mobile dots + Desktop chips) */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {calendarCells.map((cell) => {
              if (cell.empty) {
                return (
                  <div
                    key={cell.key}
                    className="min-h-[54px] rounded-lg bg-slate-50/50 dark:bg-slate-900/30 sm:min-h-[88px] md:min-h-[120px] md:rounded-xl"
                  />
                );
              }
              const dayTasks = tasksByDate.get(cell.dateKey) || [];
              const isToday = cell.dateKey === todayKey;
              const isDay30 = cell.day === 30;
              return (
                <div
                  key={cell.key}
                  onClick={() => setSelectedDate(cell.dateKey)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setSelectedDate(cell.dateKey);
                  }}
                  className={`group flex min-h-[54px] cursor-pointer flex-col justify-between rounded-lg border p-1 transition hover:border-blue-300 hover:shadow-sm sm:min-h-[88px] sm:p-1.5 md:min-h-[124px] md:justify-start md:rounded-xl md:p-2 ${
                    isToday
                      ? "border-blue-500 bg-blue-50/40 ring-1 ring-blue-500/30 dark:border-blue-400 dark:bg-blue-950/35"
                      : isDay30
                        ? "border-indigo-200 bg-indigo-50/25 dark:border-indigo-500/35 dark:bg-indigo-950/25"
                        : "border-slate-200/80 bg-white dark:border-slate-700/70 dark:bg-[#151e31]"
                  }`}
                >
                  <div className="flex items-center justify-center gap-1 md:justify-between">
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold sm:h-6 sm:w-6 sm:text-xs ${
                        isToday ? "bg-[var(--accent)] text-white" : "text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {cell.day}
                    </span>
                    {isDay30 && (
                      <span className="hidden rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-200 md:inline-block">
                        Isi Tgl 1–30
                      </span>
                    )}
                    {!isDay30 && dayTasks.length > 0 && (
                      <span className="hidden text-[10px] font-semibold text-slate-400 md:inline">
                        {dayTasks.length} item
                      </span>
                    )}
                  </div>

                  {/* Mobile status indicator dots */}
                  <div className="mt-1 flex min-h-[12px] flex-wrap items-center justify-center gap-0.5 md:hidden">
                    {dayTasks.slice(0, 3).map((task) => {
                      const meta = getDeadlineMeta(task);
                      const picStyle = picColorForTask(task);
                      const dotClass = isNaylaUser
                        ? meta.severity === "overdue"
                          ? chipDotClasses.pinkUrgent
                          : chipDotClasses.pink
                        : picStyle.dot;
                      return <span key={task.id} className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />;
                    })}
                    {dayTasks.length > 3 && (
                      <span className="text-[9px] font-semibold leading-none text-slate-400">
                        +{dayTasks.length - 3}
                      </span>
                    )}
                  </div>

                  {/* Desktop full task chips */}
                  <div className="mt-1.5 hidden space-y-1 overflow-hidden md:block">
                    {dayTasks.slice(0, 3).map((task) => {
                      const meta = getDeadlineMeta(task);
                      const picStyle = picColorForTask(task);
                      const chipClass = isNaylaUser
                        ? meta.severity === "overdue"
                          ? chipToneClasses.pinkUrgent
                          : chipToneClasses.pink
                        : picStyle.chip;
                      const dotClass = isNaylaUser
                        ? meta.severity === "overdue"
                          ? chipDotClasses.pinkUrgent
                          : chipDotClasses.pink
                        : picStyle.dot;
                      return (
                        <div
                          key={task.id}
                          className={`flex items-center gap-1 truncate rounded-md border px-1.5 py-1 text-[11px] font-medium ${chipClass}`}
                          title={`${task.title} — ${employeeName(task.assigneeId)} (${task.targetStatus} • ${meta.label})`}
                        >
                          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`} />
                          <span className="shrink-0 font-bold">
                            {task.targetStatus === "Disetujui"
                              ? "✓"
                              : task.targetStatus === "Perlu Evaluasi"
                                ? "!"
                                : "⏳"}
                          </span>
                          <span className="truncate">{task.title}</span>
                        </div>
                      );
                    })}
                    {dayTasks.length > 3 && (
                      <p className="px-1 text-[10px] font-semibold text-slate-500">
                        +{dayTasks.length - 3} lainnya
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile compact dot legend */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500 dark:border-slate-800 md:hidden">
            {isNaylaUser ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-pink-500" />
                Target Nayla
              </span>
            ) : (
              allowedEmployees.map((emp) => {
                const style = getPicColorStyle(emp);
                return (
                  <span key={emp.id} className="inline-flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                    {emp.name.split(" ")[0]}
                  </span>
                );
              })
            )}
          </div>
        </section>
      ) : (
        <section className="space-y-3">
          {monthTasks.length === 0 ? (
            <div className="surface-panel p-8 text-center text-sm text-slate-500">
              Belum ada target/notulen kerja untuk filter bulan ini.
            </div>
          ) : (
            monthTasks.map((task) => {
              const meta = getDeadlineMeta(task);
              const picStyle = picColorForTask(task);
              return (
                <article
                  key={task.id}
                  className="surface-panel flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-start lg:justify-between"
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${picStyle.pill}`}>
                        <span className={`h-2 w-2 rounded-full ${picStyle.dot}`} />
                        {employeeName(task.assigneeId)}
                      </span>
                      <Badge>{task.targetStatus || "Disetujui"}</Badge>
                      <Badge>{task.status}</Badge>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          chipToneClasses[meta.tone] || chipToneClasses.slate
                        }`}
                      >
                        {meta.label} ({formatShortDate(task.deadline)})
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-semibold text-slate-900">{task.title}</h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        PIC: <strong className="text-slate-700">{employeeName(task.assigneeId)}</strong> •{" "}
                        {divisionName(task.divisionId)} • Target: <strong className="text-slate-700">{task.target}</strong>
                      </p>
                    </div>

                    {task.workNotes && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
                        <span className="font-semibold text-slate-900">Notulen Kerja: </span>
                        {task.workNotes}
                      </div>
                    )}

                    {task.targetStatus === "Perlu Evaluasi" && task.ownerEvalNote && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
                        <span className="font-semibold">Evaluasi / Peringatan Owner: </span>
                        {task.ownerEvalNote}
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {isOwner && task.targetStatus !== "Disetujui" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => approveTarget(task)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                      >
                        <Check size={14} />
                        ACC Target
                      </button>
                    )}
                    {isOwner && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setEvaluatingTask(task);
                          setEvalNote(task.ownerEvalNote || "");
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                      >
                        <ShieldAlert size={14} />
                        Evaluasi / Peringatan
                      </button>
                    )}
                    {canEditTask(task) && (
                      <button
                        type="button"
                        onClick={() => setEditingTask(task)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        <Pencil size={14} />
                        Edit / Notulen
                      </button>
                    )}
                    {canDeleteTask(task) && (
                      <button
                        type="button"
                        onClick={() => setDeletingTask(task)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-700 transition hover:bg-rose-100"
                        title="Hapus target"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                    <Link
                      to={`/jobdesk/${task.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                    >
                      Progres & Output
                      <ExternalLink size={13} />
                    </Link>
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}

      {/* Modal: Detail Tanggal */}
      <Modal
        open={Boolean(selectedDate)}
        title={`Agenda Tanggal ${formatShortDate(selectedDate)}`}
        size="lg"
        onClose={() => setSelectedDate(null)}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-slate-500">
              {dayModalTasks.length
                ? `${dayModalTasks.length} target pada tanggal ini.`
                : "Belum ada target pada tanggal ini."}
            </p>
            <button
              type="button"
              onClick={() => {
                const targetDay = selectedDate;
                setSelectedDate(null);
                setCreatingDate(targetDay);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Plus size={14} />
              Tambah di Tanggal Ini
            </button>
          </div>

          <div className="space-y-2.5">
            {dayModalTasks.map((task) => {
              const meta = getDeadlineMeta(task);
              const picStyle = picColorForTask(task);
              return (
                <div key={task.id} className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${picStyle.pill}`}>
                        <span className={`h-2 w-2 rounded-full ${picStyle.dot}`} />
                        {employeeName(task.assigneeId)}
                      </span>
                      <p className="text-sm font-semibold text-slate-900">{task.title}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge>{task.targetStatus || "Disetujui"}</Badge>
                      <Badge>{meta.shortLabel}</Badge>
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    PIC: {employeeName(task.assigneeId)} • Output: {task.target}
                  </p>
                  {task.workNotes && (
                    <p className="mt-2 rounded-lg bg-slate-50 p-2 text-xs text-slate-700">
                      <strong>Notulen Kerja:</strong> {task.workNotes}
                    </p>
                  )}
                  {task.ownerEvalNote && (
                    <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-900">
                      <strong>Evaluasi Owner:</strong> {task.ownerEvalNote}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {isOwner && task.targetStatus !== "Disetujui" && (
                      <button
                        type="button"
                        onClick={() => approveTarget(task)}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        ACC Target
                      </button>
                    )}
                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDate(null);
                          setEvaluatingTask(task);
                          setEvalNote(task.ownerEvalNote || "");
                        }}
                        className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800"
                      >
                        Evaluasi / Peringatan
                      </button>
                    )}
                    {canEditTask(task) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDate(null);
                          setEditingTask(task);
                        }}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        Edit / Notulen
                      </button>
                    )}
                    {canDeleteTask(task) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDate(null);
                          setDeletingTask(task);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 size={13} />
                        Hapus
                      </button>
                    )}
                    <Link
                      to={`/jobdesk/${task.id}`}
                      className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
                    >
                      Buka Detail
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>

      {/* Modal: Tambah Target */}
      <Modal
        open={Boolean(creatingDate)}
        title="Tambah Target & Notulen Kerja"
        size="lg"
        onClose={() => setCreatingDate(null)}
      >
        {creatingDate && (
          <SelfTargetModal
            defaultDate={creatingDate}
            defaultMonth={selectedMonth}
            user={user}
            employees={employees}
            allowedEmails={allowedEmails}
            onCancel={() => setCreatingDate(null)}
            onSaved={(msg) => {
              setCreatingDate(null);
              setNotice(msg);
              reload(["tasks"]);
            }}
          />
        )}
      </Modal>

      {/* Modal: Edit Target / Notulen */}
      <Modal
        open={Boolean(editingTask)}
        title="Edit Target & Notulen Kerja"
        size="lg"
        onClose={() => setEditingTask(null)}
      >
        {editingTask && (
          <SelfTargetModal
            task={editingTask}
            user={user}
            employees={employees}
            allowedEmails={allowedEmails}
            onCancel={() => setEditingTask(null)}
            onSaved={(msg) => {
              setEditingTask(null);
              setNotice(msg);
              reload(["tasks"]);
            }}
          />
        )}
      </Modal>

      {/* Modal: Evaluasi / Peringatan Owner */}
      <Modal
        open={Boolean(evaluatingTask)}
        title="Evaluasi / Peringatan Target"
        onClose={() => !busy && setEvaluatingTask(null)}
      >
        {evaluatingTask && (
          <form className="form-grid" onSubmit={submitEvaluation}>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              <p className="font-semibold text-slate-900">{evaluatingTask.title}</p>
              <p className="mt-1 text-slate-500">
                PIC: {employeeName(evaluatingTask.assigneeId)} • Deadline: {formatShortDate(evaluatingTask.deadline)}
              </p>
            </div>
            <label className="form-field">
              <span className="form-label">Catatan Evaluasi / Peringatan Pak Wildan</span>
              <textarea
                rows={4}
                className="form-control"
                placeholder="Contoh: Target output masih terlalu sedikit untuk 1 minggu, tolong pecah per tanggal atau perjelas deliverable-nya."
                value={evalNote}
                onChange={(e) => setEvalNote(e.target.value)}
              />
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => setEvaluatingTask(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Batal
              </button>
              <button
                disabled={busy}
                className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
              >
                {busy ? "Mengirim..." : "Kirim Evaluasi"}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal: Hapus Target */}
      <Modal
        open={Boolean(deletingTask)}
        title="Hapus Target Kerja"
        onClose={() => !busy && setDeletingTask(null)}
      >
        {deletingTask && (
          <div>
            <p className="text-sm text-slate-600">
              Target <strong className="text-slate-900">{deletingTask.title}</strong> akan dihapus permanen.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => setDeletingTask(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={deleteTarget}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                {busy ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal: Kelola Akses Tim (untuk menambahkan Tim Desain Grafis nanti) */}
      <Modal
        open={canEditAllowlist && allowlistOpen}
        title="Kelola Akun Akses Tanggalan & Target"
        onClose={() => setAllowlistOpen(false)}
      >
        <AllowlistForm
          initialEmails={allowedEmails}
          user={user}
          onCancel={() => setAllowlistOpen(false)}
          onSaved={(msg) => {
            setAllowlistOpen(false);
            setNotice(msg);
            reload(["settings"]);
          }}
        />
      </Modal>
    </Page>
  );
}

function AllowlistForm({ initialEmails, user, onSaved, onCancel }) {
  const [rawEmails, setRawEmails] = useState(initialEmails.join("\n"));
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function save(event) {
    event.preventDefault();
    setErrorMsg("");
    if (!isSupabaseConfigured) {
      setErrorMsg("Koneksi data belum dikonfigurasi.");
      return;
    }

    const cleaned = parseAllowedEmails(rawEmails);
    if (!cleaned.length) {
      setErrorMsg("Minimal satu email aktif harus terdaftar.");
      return;
    }

    setSaving(true);
    const { error } = await supabase.from("app_settings").upsert(
      {
        setting_key: TARGET_WORKSPACE_SETTING_KEY,
        setting_value: cleaned.join(","),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "setting_key" }
    );

    if (error) {
      setErrorMsg(error.message);
      setSaving(false);
      return;
    }

    logActivity({
      actor: user?.name || "Admin",
      divisionId: "all",
      action: `memperbarui daftar akses target bulanan (${cleaned.length} akun)`,
      severity: "info",
    });

    setSaving(false);
    onSaved("Daftar akun akses target berhasil diperbarui.");
  }

  return (
    <form className="form-grid" onSubmit={save}>
      {errorMsg && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {errorMsg}
        </div>
      )}
      <p className="text-xs leading-relaxed text-slate-500">
        Hanya email di bawah ini yang dapat mengakses Tanggalan, input/edit target mandiri, dan output mingguan/bulanan.
        Tambahkan email Tim Desain Grafis (pisahkan baris baru atau koma) saat akun sudah dibuat.
      </p>
      <label className="form-field">
        <span className="form-label">Daftar Email Diizinkan</span>
        <textarea
          rows={6}
          className="form-control font-mono text-xs"
          value={rawEmails}
          onChange={(e) => setRawEmails(e.target.value)}
        />
      </label>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
        >
          Batal
        </button>
        <button
          disabled={saving}
          className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
        >
          {saving ? "Menyimpan..." : "Simpan Akses"}
        </button>
      </div>
    </form>
  );
}

