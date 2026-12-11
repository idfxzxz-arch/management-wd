import {
  Bell,
  BriefcaseBusiness,
  Building2,
  Calendar,
  ChevronRight,
  FileText,
  Megaphone,
  Sparkles,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import Badge from "../../components/Badge";
import DataTable from "../../components/DataTable";
import StatCard from "../../components/StatCard";
import { useAppData } from "../../data/AppDataProvider";
import { getCurrentUser } from "../../utils/auth";

export default function HrdDashboard() {
  const user = getCurrentUser();
  const { divisions, employees, weeklyReports, users, divisionName, loading, error } = useAppData();
  const activeEmployees = employees.filter((employee) => employee.status === "Aktif");
  const staff = employees.filter((employee) => employee.role === "Staff");
  const interns = employees.filter((employee) => employee.role === "Magang");
  const heads = employees.filter((employee) => employee.role === "Kepala Divisi");
  const inactiveUsers = users.filter((item) => item.status !== "Aktif");
  const recentReports = [...weeklyReports]
    .sort((a, b) => String(b.week || "").localeCompare(String(a.week || "")))
    .slice(0, 6);
  const divisionRows = divisions.map((division) => ({
    ...division,
    activeMembers: activeEmployees.filter((employee) => employee.divisionId === division.id).length,
    staffCount: staff.filter((employee) => employee.divisionId === division.id).length,
    internCount: interns.filter((employee) => employee.divisionId === division.id).length,
  }));
  const activeRate = employees.length ? Math.round((activeEmployees.length / employees.length) * 100) : 0;
  const internRate = activeEmployees.length ? Math.round((interns.length / activeEmployees.length) * 100) : 0;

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
          Memuat data HRD...
        </div>
      )}
      {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700 shadow-sm">{error}</div>}

      {/* Hero Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#dce6ff] bg-gradient-to-br from-[#f6f8ff] via-white to-[#eef3ff] p-6 sm:p-8 text-slate-900 shadow-[0_10px_30px_-12px_rgba(37,83,197,0.1)] dark:border-slate-800 dark:from-[#162138] dark:via-[#131b2e] dark:to-[#182542] dark:text-slate-100 dark:shadow-none">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blue-100/50 blur-3xl dark:bg-blue-500/10" />

        <div className="relative z-10 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff4ff] px-3 py-1 text-xs font-medium text-[var(--accent)] ring-1 ring-blue-200/70 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-400/25">
                <Sparkles size={12} /> Dashboard HRD & Kepegawaian
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-normal text-slate-500 ring-1 ring-slate-200/80 dark:bg-slate-800/80 dark:text-slate-300 dark:ring-slate-700/70">
                <Calendar size={12} /> {todayStr}
              </span>
            </div>

            <h1 className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
              Halo, {user?.name || "HRD"}
            </h1>
            <p className="mt-2 max-w-2xl text-xs sm:text-sm leading-relaxed text-slate-500 dark:text-slate-300">
              Pantau seluruh staf, program magang, struktur organisasi divisi, dan rekapitulasi laporan kerja tim dalam satu ruang kerja terpadu.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                to="/employees"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-medium text-white shadow-[0_8px_18px_-6px_var(--accent-shadow)] transition hover:bg-[var(--accent-hover)] hover:-translate-y-0.5"
              >
                <Users size={15} /> Data Staf
              </Link>
              <Link
                to="/announcements"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 shadow-xs transition hover:border-blue-200 hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-blue-400/50 dark:hover:text-blue-300 hover:-translate-y-0.5"
              >
                <Megaphone size={15} /> Buat Pengumuman
              </Link>
            </div>
          </div>

          {/* Quick Composition Stats */}
          <div className="space-y-4 rounded-2xl border border-[#e3ebff] bg-white p-5 shadow-xs dark:border-slate-700/60 dark:bg-[#111827]/75 lg:min-w-[340px]">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Ringkasan Kepegawaian</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-center">
                <p className="text-xs text-slate-500">Karyawan Aktif</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">{activeRate}%</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-center">
                <p className="text-xs text-slate-500">Komposisi Magang</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">{internRate}%</p>
              </div>
            </div>
            <div className="space-y-2">
              <Progress label="Tingkat Keaktifan" value={activeRate} />
              <Progress label="Rasio Magang" value={internRate} />
            </div>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Staf Aktif" value={activeEmployees.length} icon={UserCheck} tone="green" subtitle="Sedang bertugas" />
        <StatCard title="Staff Tetap" value={staff.length} icon={Users} tone="blue" subtitle="Pegawai reguler" />
        <StatCard title="Magang" value={interns.length} icon={BriefcaseBusiness} tone="purple" subtitle="Peserta aktif" />
        <StatCard title="Kepala Divisi" value={heads.length} icon={Building2} tone="yellow" subtitle="Pimpinan unit" />
        <StatCard title="Akun Nonaktif" value={inactiveUsers.length} icon={UserX} tone="red" subtitle="Perlu evaluasi" />
      </div>

      {/* Divisions & Reports Grid */}
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-3xl border border-slate-200/90 bg-white shadow-card overflow-hidden">
          <div className="flex flex-col gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Struktur & Anggota Per Divisi</h2>
              <p className="text-xs text-slate-500">Distribusi staf aktif, staff, dan magang di setiap divisi.</p>
            </div>
            <Link className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline" to="/divisions">
              Kelola Divisi <ChevronRight size={14} />
            </Link>
          </div>
          <div className="p-2">
            <DataTable
              rows={divisionRows}
              columns={[
                { key: "name", header: "Divisi" },
                { key: "head", header: "Kepala Divisi" },
                { key: "activeMembers", header: "Aktif" },
                { key: "staffCount", header: "Staff" },
                { key: "internCount", header: "Magang" },
              ]}
            />
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200/90 bg-white shadow-card overflow-hidden">
          <div className="flex flex-col gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Laporan Kerja Terbaru</h2>
              <p className="text-xs text-slate-500">Aktivitas laporan mingguan dari tim.</p>
            </div>
            <Link className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline" to="/reports">
              Semua Laporan <ChevronRight size={14} />
            </Link>
          </div>
          <div className="divide-y divide-slate-100 p-3 space-y-2">
            {recentReports.length ? (
              recentReports.map((report) => (
                <Link
                  key={report.id}
                  to="/reports"
                  className="block rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 transition hover:border-blue-200 hover:bg-blue-50/30"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-slate-900">{report.staff}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">{report.week} - {divisionName(report.divisionId)}</p>
                    </div>
                    <Badge>{report.status}</Badge>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 bg-white p-2 rounded-xl border border-slate-100">
                    {report.summary || report.nextPlan || "-"}
                  </p>
                </Link>
              ))
            ) : (
              <EmptyState icon={FileText} title="Belum ada laporan" text="Laporan mingguan terbaru akan tampil di sini." />
            )}
          </div>
        </section>
      </div>

      {/* Quick Links Section */}
      <section className="grid gap-4 sm:grid-cols-3">
        <QuickLink icon={Users} label="User Management" detail="Kelola akses dan status akun tim" to="/users" />
        <QuickLink icon={FileText} label="Dokumen HR" detail="Arsip SOP & dokumen legal perusahaan" to="/documents" />
        <QuickLink icon={Bell} label="Pusat Pengumuman" detail="Publikasi info resmi ke seluruh tim" to="/announcements" />
      </section>
    </div>
  );
}

function Progress({ label, value }) {
  const width = `${Math.min(Math.max(value, 0), 100)}%`;

  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-3 text-xs text-slate-600">
        <span className="font-medium">{label}</span>
        <span className="font-semibold text-slate-900">{value}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-[var(--accent)]" style={{ width }} />
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, title, text }) {
  return (
    <div className="p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
        <Icon size={20} />
      </div>
      <h3 className="mt-3 text-xs font-medium text-slate-900">{title}</h3>
      <p className="mt-0.5 text-xs text-slate-500">{text}</p>
    </div>
  );
}

function QuickLink({ icon: Icon, label, detail, to }) {
  return (
    <Link
      to={to}
      className="group rounded-3xl border border-slate-200/90 bg-white p-5 shadow-card transition-all hover:border-blue-300 hover:shadow-hover hover:-translate-y-0.5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#eef3ff] text-[var(--accent)] transition group-hover:scale-110">
            <Icon size={20} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-900 group-hover:text-blue-600 transition">{label}</p>
            <p className="mt-0.5 text-[11px] text-slate-500 truncate">{detail}</p>
          </div>
        </div>
        <ChevronRight className="mt-1 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600" size={17} />
      </div>
    </Link>
  );
}
