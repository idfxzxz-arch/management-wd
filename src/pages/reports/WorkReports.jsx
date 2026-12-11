import Badge from "../../components/Badge";
import DataTable from "../../components/DataTable";
import DeadlineAlertBanner from "../../components/DeadlineAlertBanner";
import Modal from "../../components/Modal";
import { useMemo, useState } from "react";
import { Activity, AlertTriangle, BarChart3, CheckCircle2, ClipboardList, ExternalLink, Eye, Send, Target } from "lucide-react";
import { getCurrentUser } from "../../utils/auth";
import { detectPerformance, isStaffLike } from "../../utils/helpers";
import {
  buildOutputSummaryRows,
  formatMonthLabel,
  hasTargetWorkspaceAccess,
  monthKeyFromDate,
} from "../../utils/targetAccess";
import { Page } from "../../components/PageShell";
import StatCard from "../../components/StatCard";
import ProgressBar from "../../components/ProgressBar";
import { useAppData } from "../../data/AppDataProvider";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";

export default function WorkReports() {
  const user = getCurrentUser();
  const { reports, weeklyReports, tasks, taskSubmissions, employees, settings, divisionName, loading, error, reload } = useAppData();
  const [open, setOpen] = useState(false);
  const [selectedDailyReport, setSelectedDailyReport] = useState(null);
  const hasWorkspace = hasTargetWorkspaceAccess(user, settings);
  const [outputMonth, setOutputMonth] = useState(monthKeyFromDate(new Date()));
  const [outputWeek, setOutputWeek] = useState("all");
  const canSubmitReport = isStaffLike(user?.role) || user?.role === "Kepala Divisi" || hasWorkspace;
  const rows = reports;
  const weeklyRows = weeklyReports.filter((item) => item.reportType !== "monthly");
  const monthlyRows = weeklyReports.filter((item) => item.reportType === "monthly");
  const autoOutputRows = useMemo(
    () =>
      hasWorkspace
        ? buildOutputSummaryRows({
            tasks,
            taskSubmissions,
            employees,
            settings,
            monthKey: outputMonth,
            weekFilter: outputWeek,
          })
        : [],
    [hasWorkspace, tasks, taskSubmissions, employees, settings, outputMonth, outputWeek]
  );
  const totals = weeklyRows.reduce(
    (acc, report) => {
      acc.completed += report.completedTasks;
      acc.target += report.targetTasks;
      acc.late += report.lateTasks;
      acc.revision += report.revisionTasks;
      acc.progress += report.averageProgress;
      return acc;
    },
    { completed: 0, target: 0, late: 0, revision: 0, progress: 0 }
  );
  const averageProgress = weeklyRows.length ? Math.round(totals.progress / weeklyRows.length) : 0;
  const completionRate = totals.target ? Math.round((totals.completed / totals.target) * 100) : 0;
  const detected = detectPerformance({
    averageProgress,
    completedTasks: totals.completed,
    targetTasks: totals.target,
    lateTasks: totals.late,
    revisionTasks: totals.revision,
  });

  return (
    <Page
      title="Laporan Kerja"
      subtitle="Laporan harian, laporan mingguan, statistik, dan deteksi kinerja otomatis."
      action={canSubmitReport && (
        <button onClick={() => setOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy-800 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-900">
          <Send size={16} />
          Kirim Laporan
        </button>
      )}
    >
      {loading && <div className="surface-panel p-4 text-sm text-slate-500">Memuat data...</div>}
      {error && <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">{error}</div>}
      <DeadlineAlertBanner user={user} compact />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Laporan Mingguan" value={weeklyRows.length} icon={ClipboardList} tone="blue" />
        <StatCard title="Target Selesai" value={`${totals.completed}/${totals.target}`} icon={Target} tone="purple" />
        <StatCard title="Rata-rata Progress" value={`${averageProgress}%`} icon={BarChart3} tone="green" />
        <StatCard title="Terlambat" value={totals.late} icon={AlertTriangle} tone="red" />
        <StatCard title="Skor Kinerja" value={detected.score} icon={Activity} tone={detected.tone} />
      </div>

      <section className="surface-panel p-5">
        <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <h2 className="section-title font-semibold text-slate-900">Deteksi Kinerja Mingguan</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">{detected.recommendation}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Badge>{detected.label}</Badge>
              <Badge>{completionRate >= 80 ? "Selesai" : completionRate >= 55 ? "Proses" : "Perlu Perhatian"}</Badge>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white/80 p-4 dark:border-slate-700/60 dark:bg-[#111827]/80">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Completion Rate</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{completionRate}%</p>
              </div>
              <ProgressBar value={completionRate} />
            </div>
            <div className="rounded-xl border border-slate-200 bg-white/80 p-4 dark:border-slate-700/60 dark:bg-[#111827]/80">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Average Progress</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{averageProgress}%</p>
              </div>
              <ProgressBar value={averageProgress} />
            </div>
          </div>
        </div>
      </section>

      {hasWorkspace && (
        <section className="surface-panel space-y-4 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="section-title font-semibold text-slate-900">
                Output Mingguan & Bulanan Otomatis ({formatMonthLabel(outputMonth)})
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Rekap otomatis dari target bulanan (tgl 1–30), status ACC Owner, progres, dan link hasil kerja (Drive).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="month"
                className="form-control h-9 w-auto py-1 text-xs"
                value={outputMonth}
                onChange={(e) => setOutputMonth(e.target.value)}
              />
              <select
                className="form-control h-9 w-auto py-1 text-xs"
                value={outputWeek}
                onChange={(e) => setOutputWeek(e.target.value)}
              >
                <option value="all">Semua Minggu (Bulanan)</option>
                <option value="1">Minggu 1 (Tgl 1–7)</option>
                <option value="2">Minggu 2 (Tgl 8–14)</option>
                <option value="3">Minggu 3 (Tgl 15–21)</option>
                <option value="4">Minggu 4 (Tgl 22–28)</option>
                <option value="5">Minggu 5 (Tgl 29–31)</option>
              </select>
            </div>
          </div>

          <DataTable
            rows={autoOutputRows}
            minWidth="820px"
            columns={[
              { key: "name", header: "Nama", width: "160px", contentClassName: "font-medium text-slate-900" },
              { key: "divisionId", header: "Divisi", width: "170px", render: (row) => divisionName(row.divisionId) },
              { key: "approvedTargets", header: "Target ACC", width: "120px", render: (row) => `${row.approvedTargets}/${row.totalTargets}` },
              { key: "completed", header: "Output Selesai", width: "130px", render: (row) => `${row.completed}/${row.totalTargets}` },
              {
                key: "avgProgress",
                header: "Rata-rata Progress",
                width: "190px",
                render: (row) => (
                  <div className="min-w-[155px]">
                    <ProgressBar value={row.avgProgress} />
                  </div>
                ),
              },
              {
                key: "late",
                header: "Terlambat",
                width: "100px",
                render: (row) => (
                  <span className={row.late > 0 ? "font-semibold text-rose-600" : "text-slate-500"}>
                    {row.late}
                  </span>
                ),
              },
              {
                key: "outputs",
                header: "Link Output (Drive)",
                width: "220px",
                render: (row) =>
                  row.outputs.length ? (
                    <div className="flex flex-wrap gap-1.5">
                      {row.outputs.slice(0, 3).map((item) => (
                        <a
                          key={item.taskId}
                          href={item.link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25"
                          title={item.title}
                        >
                          Drive <ExternalLink size={11} />
                        </a>
                      ))}
                      {row.outputs.length > 3 && (
                        <span className="text-[11px] text-slate-500">+{row.outputs.length - 3}</span>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">Belum ada link</span>
                  ),
              },
            ]}
          />
        </section>
      )}

      {hasWorkspace && monthlyRows.length > 0 && (
        <section className="space-y-3">
          <h2 className="section-title font-semibold text-slate-900">Laporan Output Bulanan</h2>
          <DataTable
            rows={monthlyRows.map((report) => ({ ...report, detected: detectPerformance(report) }))}
            columns={[
              { key: "month", header: "Bulan", render: (row) => formatMonthLabel(row.month || row.period) },
              { key: "staff", header: "Nama" },
              { key: "divisionId", header: "Divisi", render: (row) => divisionName(row.divisionId) },
              { key: "target", header: "Target", render: (row) => `${row.completedTasks}/${row.targetTasks}` },
              { key: "averageProgress", header: "Progress", render: (row) => <div className="min-w-[150px]"><ProgressBar value={row.averageProgress} /></div> },
              { key: "detected", header: "Deteksi", render: (row) => <Badge>{row.detected.label}</Badge> },
              { key: "summary", header: "Ringkasan Output", render: (row) => <span className="cell-clamp">{row.summary}</span> },
              { key: "blocker", header: "Kendala", render: (row) => <span className="cell-clamp">{row.blocker}</span> },
            ]}
          />
        </section>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="section-title font-semibold text-slate-900">Laporan Mingguan</h2>
          <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30 sm:flex">
            <CheckCircle2 size={14} />
            Deteksi otomatis aktif
          </div>
        </div>
        <DataTable
          rows={weeklyRows.map((report) => ({ ...report, detected: detectPerformance(report) }))}
          columns={[
            { key: "week", header: "Minggu" },
            { key: "staff", header: "Nama" },
            { key: "divisionId", header: "Divisi", render: (row) => divisionName(row.divisionId) },
            { key: "target", header: "Target", render: (row) => `${row.completedTasks}/${row.targetTasks}` },
            { key: "averageProgress", header: "Progress", render: (row) => <div className="min-w-[150px]"><ProgressBar value={row.averageProgress} /></div> },
            { key: "detected", header: "Deteksi", render: (row) => <Badge>{row.detected.label}</Badge> },
            { key: "summary", header: "Ringkasan", render: (row) => <span className="cell-clamp">{row.summary}</span> },
            { key: "blocker", header: "Kendala", render: (row) => <span className="cell-clamp">{row.blocker}</span> },
            { key: "headNote", header: "Catatan", render: (row) => <span className="cell-clamp">{row.headNote}</span> },
          ]}
        />
      </section>

      <section className="space-y-3">
        <h2 className="section-title font-semibold text-slate-900">Laporan Harian</h2>
        <DataTable
          rows={rows}
          minWidth="760px"
          columns={[
            { key: "staff", header: "Nama Staff", width: "170px", contentClassName: "font-medium text-slate-900" },
            { key: "divisionId", header: "Divisi", width: "180px", render: (row) => divisionName(row.divisionId) },
            { key: "date", header: "Tanggal", width: "120px" },
            { key: "status", header: "Status", width: "120px", render: (row) => <Badge>{row.status}</Badge> },
            {
              key: "actions",
              header: "Aksi",
              width: "88px",
              cellClassName: "align-middle",
              render: (row) => (
                <button
                  type="button"
                  title="Lihat detail laporan"
                  aria-label={`Lihat detail laporan ${row.staff}`}
                  onClick={() => setSelectedDailyReport(row)}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Eye size={16} />
                </button>
              ),
            },
          ]}
        />
      </section>
      <Modal open={canSubmitReport && open} title="Form Laporan Kerja" onClose={() => setOpen(false)}>
        <ReportForm user={user} onSaved={() => { setOpen(false); reload(); }} />
      </Modal>
      <Modal open={Boolean(selectedDailyReport)} title="Detail Laporan Harian" onClose={() => setSelectedDailyReport(null)} size="lg">
        {selectedDailyReport && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <ReportInfo label="Nama Staff" value={selectedDailyReport.staff} />
              <ReportInfo label="Divisi" value={divisionName(selectedDailyReport.divisionId)} />
              <ReportInfo label="Tanggal" value={selectedDailyReport.date} />
              <ReportInfo label="Status" value={<Badge>{selectedDailyReport.status}</Badge>} />
            </div>
            <ReportTextBlock label="Sudah Dilakukan" value={selectedDailyReport.done} />
            <ReportTextBlock label="Kendala" value={selectedDailyReport.blockers} />
            <ReportTextBlock label="Rencana Berikutnya" value={selectedDailyReport.next} />
          </div>
        )}
      </Modal>
    </Page>
  );
}

function ReportInfo({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
      <div className="mt-1 min-w-0 break-words text-sm font-semibold text-slate-800">{value || "-"}</div>
    </div>
  );
}

function ReportTextBlock({ label, value }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">{value || "-"}</p>
    </section>
  );
}

function ReportForm({ user, onSaved }) {
  const [type, setType] = useState("daily");
  const [form, setForm] = useState({
    targetTasks: "",
    completedTasks: "",
    averageProgress: "",
    lateTasks: "0",
    revisionTasks: "0",
    done: "",
    blockers: "",
    next: "",
    week: "",
    period: "",
    month: monthKeyFromDate(new Date()),
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setMessage("");

    if (!isSupabaseConfigured) {
      setMessage("Koneksi data belum dikonfigurasi.");
      return;
    }

    if (!form.done.trim()) {
      setMessage("Isi pekerjaan yang sudah dilakukan.");
      return;
    }

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      setMessage("Session login belum aktif. Silakan logout lalu login ulang.");
      return;
    }

    setSaving(true);
    const today = new Date().toISOString().slice(0, 10);
    const staff = user?.name || "Staff";
    const divisionId = user?.divisionId || "all";
    const table = type === "daily" ? "reports" : "weekly_reports";
    const payload = type === "daily" ? {
      employee_id: user?.employeeId,
      staff,
      division_id: divisionId,
      done: form.done,
      blockers: form.blockers,
      next: form.next,
      date: today,
      status: "Dikirim",
    } : {
      employee_id: user?.employeeId,
      report_type: type === "monthly" ? "monthly" : "weekly",
      month: form.month || monthKeyFromDate(new Date()),
      week: type === "monthly" ? `Bulan ${form.month || monthKeyFromDate(new Date())}` : (form.week || `Minggu ${today}`),
      period: type === "monthly" ? formatMonthLabel(form.month || monthKeyFromDate(new Date())) : form.period,
      staff,
      division_id: divisionId,
      completed_tasks: Number(form.completedTasks) || 0,
      target_tasks: Number(form.targetTasks) || 0,
      average_progress: Number(form.averageProgress) || 0,
      late_tasks: Number(form.lateTasks) || 0,
      revision_tasks: Number(form.revisionTasks) || 0,
      summary: form.done,
      blocker: form.blockers,
      next_plan: form.next,
      head_note: "",
      status: "Dikirim",
    };

    const { error } = await supabase.from(table).insert(payload);

    if (error) {
      const isPolicyError = error.message.toLowerCase().includes("row-level security");
      setMessage(isPolicyError ? "Hanya akun Staf, Magang, atau Kepala Divisi yang dapat mengirim laporan miliknya sendiri." : error.message);
      setSaving(false);
      return;
    }

    await supabase.from("activity_logs").insert({
      actor: staff,
      division_id: divisionId,
      action: `mengirim ${type === "daily" ? "laporan harian" : type === "monthly" ? "laporan bulanan" : "laporan mingguan"}`,
      time: new Date().toISOString().slice(0, 16).replace("T", " "),
      severity: "info",
    });

    setSaving(false);
    onSaved();
  }

  return (
    <form className="form-grid" onSubmit={submit}>
      {message && <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700">{message}</div>}
      <label className="form-field">
        <span className="form-label">Jenis Laporan</span>
        <select className="form-control" value={type} onChange={(event) => setType(event.target.value)}>
          <option value="daily">Laporan Harian</option>
          <option value="weekly">Laporan Mingguan</option>
          <option value="monthly">Laporan Bulanan</option>
        </select>
      </label>
      {(type === "weekly" || type === "monthly") && (
        <div className="grid gap-3 sm:grid-cols-2">
          {type === "monthly" ? (
            <label className="form-field sm:col-span-2">
              <span className="form-label">Bulan Output</span>
              <input className="form-control" type="month" value={form.month} onChange={(event) => updateField("month", event.target.value)} />
            </label>
          ) : (
            <>
              <label className="form-field"><span className="form-label">Minggu Laporan</span><input className="form-control" placeholder="Minggu laporan" value={form.week} onChange={(event) => updateField("week", event.target.value)} /></label>
              <label className="form-field"><span className="form-label">Periode</span><input className="form-control" placeholder="Periode" value={form.period} onChange={(event) => updateField("period", event.target.value)} /></label>
            </>
          )}
          <label className="form-field"><span className="form-label">Target Tugas</span><input className="form-control" type="number" min="0" placeholder="Target tugas" value={form.targetTasks} onChange={(event) => updateField("targetTasks", event.target.value)} /></label>
          <label className="form-field"><span className="form-label">Tugas Selesai</span><input className="form-control" type="number" min="0" placeholder="Tugas selesai" value={form.completedTasks} onChange={(event) => updateField("completedTasks", event.target.value)} /></label>
          <label className="form-field"><span className="form-label">Rata-rata Progress</span><input className="form-control" type="number" min="0" max="100" placeholder="Rata-rata progress" value={form.averageProgress} onChange={(event) => updateField("averageProgress", event.target.value)} /></label>
          <label className="form-field"><span className="form-label">Tugas Terlambat</span><input className="form-control" type="number" min="0" placeholder="Tugas terlambat" value={form.lateTasks} onChange={(event) => updateField("lateTasks", event.target.value)} /></label>
          <label className="form-field"><span className="form-label">Tugas Revisi</span><input className="form-control" type="number" min="0" placeholder="Tugas revisi" value={form.revisionTasks} onChange={(event) => updateField("revisionTasks", event.target.value)} /></label>
        </div>
      )}
      <label className="form-field"><span className="form-label">Pekerjaan Selesai</span><textarea className="form-control" placeholder="Pekerjaan yang sudah dilakukan" value={form.done} onChange={(event) => updateField("done", event.target.value)} /></label>
      <label className="form-field"><span className="form-label">Kendala</span><textarea className="form-control" placeholder="Kendala" value={form.blockers} onChange={(event) => updateField("blockers", event.target.value)} /></label>
      <label className="form-field"><span className="form-label">Rencana Berikutnya</span><textarea className="form-control" placeholder="Rencana berikutnya" value={form.next} onChange={(event) => updateField("next", event.target.value)} /></label>
      <div className="form-actions">
        <button disabled={saving} className="primary-action w-full sm:w-auto">
          {saving ? "Mengirim..." : "Kirim"}
        </button>
      </div>
    </form>
  );
}
