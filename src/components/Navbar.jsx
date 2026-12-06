import { useState, useRef, useEffect } from "react";
import {
  Bell,
  Building,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  User,
  UserCircle,
  X,
  FileText,
  Briefcase,
  Users,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { logout } from "../utils/auth";
import { divisionName } from "../utils/helpers";
import { useAppData } from "../data/AppDataProvider";
import { useColorMode } from "../utils/colorMode";
import { getUserAlerts, hasTargetWorkspaceAccess, isTargetOwner } from "../utils/targetAccess";

const roleBadgeColors = {
  Owner: "bg-purple-50 text-purple-700 border-purple-200",
  "Wakil Owner": "bg-indigo-50 text-indigo-700 border-indigo-200",
  Developer: "bg-slate-900 text-white border-slate-700",
  HRD: "bg-teal-50 text-teal-700 border-teal-200",
  "Kepala Divisi": "bg-blue-50 text-blue-700 border-blue-200",
  Staff: "bg-slate-100 text-slate-700 border-slate-200",
  Magang: "bg-cyan-50 text-cyan-700 border-cyan-200",
};

const routeTitles = {
  "/owner": "Dashboard Owner",
  "/admin": "Dashboard Wakil Owner",
  "/developer": "Dashboard Developer",
  "/hrd": "Dashboard HRD",
  "/head": "Dashboard Divisi",
  "/staff": "Dashboard Staff",
  "/divisions": "Manajemen Divisi",
  "/employees": "Daftar Staf",
  "/interns": "Staf Magang",
  "/division-jobdesk": "Jobdesk Divisi",
  "/individual-jobdesk": "Jobdesk Individu",
  "/calendar": "Tanggalan & Target Bulanan",
  "/reviews": "Review Tugas",
  "/minutes": "Notulen Rapat",
  "/agenda": "Agenda Rapat",
  "/reports": "Laporan Kerja",
  "/announcements": "Pusat Pengumuman",
  "/sop": "SOP Perusahaan",
  "/documents": "Arsip Dokumen",
  "/activity-log": "Activity Log",
  "/users": "User Management",
  "/profile": "Profil Pengguna",
  "/settings": "Pengaturan Sistem",
};

export default function Navbar({ user, onMenu }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { announcements, tasks, employees, divisions, settings } = useAppData();
  const [colorMode, , toggleColorMode] = useColorMode();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const profileRef = useRef(null);
  const notifyRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
      if (notifyRef.current && !notifyRef.current.contains(event.target)) {
        setNotifyOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setNotifyOpen(false);
        setProfileOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  const roleStyle = roleBadgeColors[user?.role] || "bg-blue-50 text-blue-700 border-blue-200";
  const currentTitle = routeTitles[location.pathname] || "Dashboard";

  const filteredTasks = searchQuery.trim()
    ? tasks.filter((t) => t.title?.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3)
    : [];
  const filteredEmployees = searchQuery.trim()
    ? employees.filter((e) => e.name?.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3)
    : [];
  const filteredDivisions = searchQuery.trim()
    ? divisions.filter((d) => d.name?.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 2)
    : [];

  const unreadAnnouncements = announcements.slice(0, 4);
  const hasTargetAccess = hasTargetWorkspaceAccess(user, settings);
  const targetAlerts = hasTargetAccess ? getUserAlerts(tasks, user, settings) : null;
  const urgentAlertCount = targetAlerts?.totalUrgent || 0;

  return (
    <header className="glass-nav sticky top-0 z-30 flex h-20 items-center justify-between gap-4 px-4 sm:px-7 lg:px-9 lg:rounded-tr-[28px]">
      {/* Left: Hamburger & Page Context */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          className="shrink-0 rounded-xl border border-slate-200/80 bg-white p-2 text-slate-600 shadow-xs transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white lg:hidden"
          onClick={onMenu}
          aria-label="Buka menu"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h1 className="truncate text-lg sm:text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {currentTitle}
            </h1>
          </div>
          <p className="truncate text-xs font-normal text-slate-400 dark:text-slate-400">
            {user?.role} • {divisionName(user?.divisionId, user?.role)}
          </p>
        </div>
      </div>

      {/* Right: Clean Floating Icon Buttons & Avatar (matches reference UI) */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {user?.role !== "Staff" && user?.role !== "Magang" && (
          <Link
            to="/division-jobdesk"
            className="hidden xl:inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-medium text-white shadow-[0_8px_18px_-6px_var(--accent-shadow)] transition hover:bg-[var(--accent-hover)] hover:-translate-y-0.5"
          >
            <Plus size={15} />
            <span>Jobdesk Baru</span>
          </Link>
        )}

        {/* Dark / Light Mode Toggle */}
        <button
          type="button"
          onClick={toggleColorMode}
          title={colorMode === "dark" ? "Aktifkan Light Mode" : "Aktifkan Dark Mode"}
          aria-label={colorMode === "dark" ? "Aktifkan Light Mode" : "Aktifkan Dark Mode"}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-slate-600 transition hover:bg-[#eef3ff] hover:text-[var(--accent)] dark:bg-slate-800/90 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-amber-300"
        >
          {colorMode === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifyRef}>
          <button
            onClick={() => setNotifyOpen((prev) => !prev)}
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-slate-600 transition hover:bg-[#eef3ff] hover:text-[var(--accent)] dark:bg-slate-800/90 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-blue-300"
            aria-label="Pengumuman & Notifikasi"
          >
            <Bell size={18} />
            {(unreadAnnouncements.length > 0 || urgentAlertCount > 0) && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-800" />
            )}
          </button>

          {notifyOpen && (
            <div className="absolute right-0 top-12 z-50 w-80 sm:w-96 rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_20px_45px_-12px_rgba(15,23,42,0.16)] dark:border-slate-700/70 dark:bg-[#151e31] dark:shadow-[0_20px_45px_-12px_rgba(0,0,0,0.5)]">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-700/60">
                <div className="flex items-center gap-2">
                  <Bell size={16} className="text-[var(--accent)] dark:text-blue-400" />
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Pengumuman & Peringatan</h3>
                </div>
                <Link
                  to={urgentAlertCount > 0 ? "/calendar" : "/announcements"}
                  onClick={() => setNotifyOpen(false)}
                  className="text-[11px] font-medium text-[var(--accent)] hover:underline dark:text-blue-400"
                >
                  {urgentAlertCount > 0 ? "Buka Tanggalan" : "Lihat Semua"}
                </Link>
              </div>

              <div className="mt-3 max-h-72 space-y-2.5 overflow-y-auto">
                {targetAlerts && urgentAlertCount > 0 && (
                  <Link
                    to="/calendar"
                    onClick={() => setNotifyOpen(false)}
                    className="block rounded-xl border border-rose-200 bg-rose-50/80 p-3 text-rose-900 transition hover:bg-rose-100/70 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-100"
                  >
                    <p className="text-xs font-semibold">Peringatan Target & Deadline ({urgentAlertCount})</p>
                    <p className="mt-1 text-[11px] leading-relaxed opacity-90">
                      {targetAlerts.overdue.length > 0 && `${targetAlerts.overdue.length} terlambat`}
                      {targetAlerts.overdue.length > 0 && targetAlerts.dueToday.length > 0 ? " • " : ""}
                      {targetAlerts.dueToday.length > 0 && `${targetAlerts.dueToday.length} hari ini`}
                      {targetAlerts.dueTomorrow.length > 0 ? ` • ${targetAlerts.dueTomorrow.length} besok` : ""}
                      {isTargetOwner(user) && targetAlerts.waitingOwnerAcc.length > 0
                        ? ` • ${targetAlerts.waitingOwnerAcc.length} menunggu ACC`
                        : targetAlerts.needsEvaluation.length > 0
                          ? ` • ${targetAlerts.needsEvaluation.length} evaluasi Owner`
                          : ""}
                    </p>
                  </Link>
                )}
                {unreadAnnouncements.length ? (
                  unreadAnnouncements.map((item) => (
                    <Link
                      key={item.id}
                      to="/announcements"
                      onClick={() => setNotifyOpen(false)}
                      className="block rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-blue-200 hover:bg-[#eef3ff]/60 dark:border-slate-700/60 dark:bg-slate-800/60 dark:hover:border-blue-500/40 dark:hover:bg-slate-800"
                    >
                      <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">{item.title}</p>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                        {item.content}
                      </p>
                      <span className="mt-2 inline-block text-[10px] font-medium text-slate-400">
                        {item.date || "Terbaru"}
                      </span>
                    </Link>
                  ))
                ) : (
                  <p className="py-6 text-center text-xs text-slate-400">Belum ada pengumuman baru.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Minimal Quick Search Trigger + Dropdown */}
        <div className="relative" ref={searchRef}>
          <button
            onClick={() => setSearchOpen((prev) => !prev)}
            title="Pencarian Cepat (Ctrl+K)"
            aria-label="Pencarian Cepat"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-slate-600 transition hover:bg-[#eef3ff] hover:text-[var(--accent)] dark:bg-slate-800/90 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-blue-300"
          >
            <Search size={18} />
          </button>

          {searchOpen && (
            <div className="absolute right-0 top-12 z-50 w-80 sm:w-96 rounded-2xl border border-slate-100 bg-white p-3 shadow-[0_20px_45px_-12px_rgba(15,23,42,0.16)] dark:border-slate-700/70 dark:bg-[#151e31] dark:shadow-[0_20px_45px_-12px_rgba(0,0,0,0.5)]">
              <div className="flex items-center gap-2 rounded-xl border border-blue-500/30 bg-[#eef3ff]/40 px-3 py-2 dark:border-blue-500/30 dark:bg-slate-800/70">
                <Search size={16} className="text-[var(--accent)] dark:text-blue-400" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Cari tugas, staf, divisi... (Ctrl+K)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent text-xs font-medium text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">
                {searchQuery ? (
                  <>
                    {filteredTasks.length > 0 && (
                      <div>
                        <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Tugas</p>
                        {filteredTasks.map((task) => (
                          <Link
                            key={task.id}
                            to={`/jobdesk/${task.id}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center justify-between rounded-lg p-2 text-xs transition hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            <div className="flex items-center gap-2 truncate">
                              <Briefcase size={14} className="shrink-0 text-[var(--accent)] dark:text-blue-400" />
                              <span className="truncate font-medium text-slate-800 dark:text-slate-200">{task.title}</span>
                            </div>
                            <span className="shrink-0 text-[11px] text-slate-400">{task.status}</span>
                          </Link>
                        ))}
                      </div>
                    )}

                    {filteredEmployees.length > 0 && (
                      <div>
                        <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Staf</p>
                        {filteredEmployees.map((emp) => (
                          <Link
                            key={emp.id}
                            to="/employees"
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center justify-between rounded-lg p-2 text-xs transition hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            <div className="flex items-center gap-2 truncate">
                              <Users size={14} className="shrink-0 text-purple-500 dark:text-purple-400" />
                              <span className="truncate font-medium text-slate-800 dark:text-slate-200">{emp.name}</span>
                            </div>
                            <span className="shrink-0 text-[11px] text-slate-400">{emp.role}</span>
                          </Link>
                        ))}
                      </div>
                    )}

                    {filteredDivisions.length > 0 && (
                      <div>
                        <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Divisi</p>
                        {filteredDivisions.map((div) => (
                          <Link
                            key={div.id}
                            to="/divisions"
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center justify-between rounded-lg p-2 text-xs transition hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            <div className="flex items-center gap-2 truncate">
                              <Building size={14} className="shrink-0 text-emerald-500 dark:text-emerald-400" />
                              <span className="truncate font-medium text-slate-800 dark:text-slate-200">{div.name}</span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}

                    {!filteredTasks.length && !filteredEmployees.length && !filteredDivisions.length && (
                      <p className="py-6 text-center text-xs text-slate-400">Tidak ada data yang cocok.</p>
                    )}
                  </>
                ) : (
                  <div className="py-4 text-center">
                    <p className="text-xs text-slate-400">Cari tugas, nama anggota, atau divisi perusahaan.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Clean Avatar + Chevron Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen((prev) => !prev)}
            className="group flex items-center gap-2 rounded-full p-1 pr-2 transition hover:bg-slate-50 dark:hover:bg-slate-800"
            aria-label="Menu Profil"
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-semibold text-white shadow-sm shadow-blue-600/25">
              {user?.name ? user.name.charAt(0).toUpperCase() : <User size={16} />}
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
            </div>
            <ChevronDown size={14} className="text-slate-400 transition group-hover:text-slate-700 dark:group-hover:text-slate-200" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-12 z-50 w-64 rounded-2xl border border-slate-100 bg-white p-2 shadow-[0_20px_45px_-12px_rgba(15,23,42,0.16)] dark:border-slate-700/70 dark:bg-[#151e31] dark:shadow-[0_20px_45px_-12px_rgba(0,0,0,0.5)]">
              <div className="rounded-xl border-b border-slate-100 bg-slate-50/80 p-3 dark:border-slate-700/60 dark:bg-slate-800/60">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{user?.name}</p>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{user?.email}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-medium ${roleStyle}`}>
                    {user?.role}
                  </span>
                  <span className="truncate text-[11px] text-slate-400">• {divisionName(user?.divisionId, user?.role)}</span>
                </div>
              </div>

              <div className="mt-1 space-y-0.5 p-1 text-xs">
                <Link
                  to="/profile"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 transition hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <UserCircle size={16} className="text-slate-500 dark:text-slate-400" />
                  <span>Profil Akun</span>
                </Link>

                <Link
                  to="/activity-log"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 transition hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <FileText size={16} className="text-slate-500 dark:text-slate-400" />
                  <span>Activity Log</span>
                </Link>

                {(user?.role === "Owner" || user?.role === "Developer") && (
                  <Link
                    to="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 transition hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Settings size={16} className="text-slate-500 dark:text-slate-400" />
                    <span>Pengaturan Sistem</span>
                  </Link>
                )}
              </div>

              <div className="mt-1 border-t border-slate-100 pt-1 dark:border-slate-700/60">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                  <LogOut size={16} />
                  <span>Keluar / Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
