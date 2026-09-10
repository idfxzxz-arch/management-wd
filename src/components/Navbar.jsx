import { useState, useRef, useEffect } from "react";
import {
  Bell,
  Building,
  Check,
  ChevronDown,
  ExternalLink,
  Layers,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  Sparkles,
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
  const { announcements, tasks, employees, divisions } = useAppData();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const profileRef = useRef(null);
  const notifyRef = useRef(null);
  const searchRef = useRef(null);

  // Close dropdowns when clicking outside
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

  // Keyboard shortcut Ctrl+K or / for quick search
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

  // Search results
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

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8 shadow-sm shadow-slate-200/40">
      {/* Left section: Hamburger & Current Page Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          className="shrink-0 rounded-xl p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden transition border border-slate-200/80 shadow-sm"
          onClick={onMenu}
          aria-label="Buka menu"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
              {currentTitle}
            </h1>
            <span className="hidden md:inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50/80 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              <Building size={12} />
              {divisionName(user?.divisionId, user?.role)}
            </span>
          </div>
          <p className="truncate text-xs text-slate-500 font-medium md:hidden">
            {divisionName(user?.divisionId, user?.role)}
          </p>
        </div>
      </div>

      {/* Center section: Global Quick Search Bar */}
      <div className="relative hidden md:block w-72 lg:w-96" ref={searchRef}>
        <div
          onClick={() => setSearchOpen(true)}
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs text-slate-500 shadow-inner hover:border-blue-300 hover:bg-white hover:text-slate-700 transition cursor-text group"
        >
          <div className="flex items-center gap-2.5">
            <Search size={16} className="text-slate-400 group-hover:text-blue-500 transition" />
            <span>Cari tugas, staf, divisi...</span>
          </div>
          <kbd className="hidden sm:inline-flex items-center rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 shadow-xs">
            Ctrl K
          </kbd>
        </div>

        {/* Quick Search Modal/Dropdown */}
        {searchOpen && (
          <div className="absolute left-0 right-0 top-12 z-50 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl shadow-slate-900/10 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-2 rounded-xl border border-blue-500/40 bg-blue-50/30 px-3 py-2">
              <Search size={16} className="text-blue-600" />
              <input
                type="text"
                autoFocus
                placeholder="Ketik kata kunci pencarian..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs font-medium text-slate-900 outline-none placeholder:text-slate-400"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="text-slate-400 hover:text-slate-600">
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Results Area */}
            <div className="mt-3 max-h-64 overflow-y-auto space-y-2 custom-scrollbar">
              {searchQuery ? (
                <>
                  {filteredTasks.length > 0 && (
                    <div>
                      <p className="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tugas</p>
                      {filteredTasks.map((task) => (
                        <Link
                          key={task.id}
                          to={`/jobdesk/${task.id}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between rounded-lg p-2 text-xs hover:bg-slate-50 transition"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <Briefcase size={14} className="text-blue-500 shrink-0" />
                            <span className="truncate font-semibold text-slate-800">{task.title}</span>
                          </div>
                          <span className="text-[11px] text-slate-400 shrink-0">{task.status}</span>
                        </Link>
                      ))}
                    </div>
                  )}

                  {filteredEmployees.length > 0 && (
                    <div>
                      <p className="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Staf</p>
                      {filteredEmployees.map((emp) => (
                        <Link
                          key={emp.id}
                          to="/employees"
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between rounded-lg p-2 text-xs hover:bg-slate-50 transition"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <Users size={14} className="text-purple-500 shrink-0" />
                            <span className="truncate font-semibold text-slate-800">{emp.name}</span>
                          </div>
                          <span className="text-[11px] text-slate-400 shrink-0">{emp.role}</span>
                        </Link>
                      ))}
                    </div>
                  )}

                  {filteredDivisions.length > 0 && (
                    <div>
                      <p className="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Divisi</p>
                      {filteredDivisions.map((div) => (
                        <Link
                          key={div.id}
                          to="/divisions"
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between rounded-lg p-2 text-xs hover:bg-slate-50 transition"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <Building size={14} className="text-emerald-500 shrink-0" />
                            <span className="truncate font-semibold text-slate-800">{div.name}</span>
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
                  <p className="text-xs text-slate-500">Cari tugas, nama anggota, atau divisi perusahaan.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right section: Action Buttons, Notifications & Profile */}
      <div className="flex shrink-0 items-center gap-2.5">
        {/* Quick Create Action Button */}
        <Link
          to="/division-jobdesk"
          className="hidden xl:inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-slate-800 hover:-translate-y-0.5 transition"
        >
          <Plus size={15} />
          <span>Jobdesk Baru</span>
        </Link>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifyRef}>
          <button
            onClick={() => setNotifyOpen((prev) => !prev)}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-600 transition shadow-sm"
            aria-label="Pengumuman & Notifikasi"
          >
            <Bell size={18} />
            {unreadAnnouncements.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white">
                {unreadAnnouncements.length}
              </span>
            )}
          </button>

          {notifyOpen && (
            <div className="absolute right-0 top-12 z-50 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-900/15 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Bell size={16} className="text-blue-600" />
                  <h3 className="text-xs font-bold text-slate-900">Pengumuman & Notifikasi</h3>
                </div>
                <Link
                  to="/announcements"
                  onClick={() => setNotifyOpen(false)}
                  className="text-[11px] font-bold text-blue-600 hover:underline"
                >
                  Lihat Semua
                </Link>
              </div>

              <div className="mt-3 space-y-2.5 max-h-72 overflow-y-auto custom-scrollbar">
                {unreadAnnouncements.length ? (
                  unreadAnnouncements.map((item) => (
                    <Link
                      key={item.id}
                      to="/announcements"
                      onClick={() => setNotifyOpen(false)}
                      className="block rounded-xl border border-slate-100 bg-slate-50/70 p-3 hover:border-blue-200 hover:bg-blue-50/40 transition"
                    >
                      <p className="text-xs font-bold text-slate-900 truncate">{item.title}</p>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                        {item.content}
                      </p>
                      <span className="mt-2 inline-block text-[10px] text-slate-400 font-medium">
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

        {/* Divider */}
        <div className="h-6 w-px bg-slate-200 hidden sm:block" />

        {/* Profile Card & Interactive Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-1.5 pl-2.5 hover:border-blue-300 hover:shadow-md transition group"
          >
            <div className="hidden text-right sm:block pr-1">
              <p className="text-xs font-bold text-slate-900 leading-tight group-hover:text-blue-600 transition">
                {user?.name || "User"}
              </p>
              <div className="mt-0.5 flex items-center justify-end">
                <span className={`inline-flex items-center rounded-md border px-1.5 py-0.2 text-[10px] font-bold ${roleStyle}`}>
                  {user?.role}
                </span>
              </div>
            </div>

            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-xs shadow-md shadow-blue-500/20">
              {user?.name ? user.name.charAt(0).toUpperCase() : <User size={16} />}
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>

            <ChevronDown size={14} className="text-slate-400 group-hover:text-slate-600 transition hidden sm:block" />
          </button>

          {/* Profile Dropdown Menu */}
          {profileOpen && (
            <div className="absolute right-0 top-14 z-50 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-900/15 animate-in fade-in zoom-in-95 duration-150">
              {/* User Header */}
              <div className="border-b border-slate-100 p-3 bg-slate-50/70 rounded-xl">
                <p className="text-xs font-bold text-slate-900">{user?.name}</p>
                <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold ${roleStyle}`}>
                    {user?.role}
                  </span>
                  <span className="text-[11px] text-slate-400">• {divisionName(user?.divisionId, user?.role)}</span>
                </div>
              </div>

              {/* Navigation Links */}
              <div className="mt-1 space-y-0.5 p-1 text-xs">
                <Link
                  to="/profile"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-slate-100 transition"
                >
                  <UserCircle size={16} className="text-slate-500" />
                  <span>Profil Akun</span>
                </Link>

                <Link
                  to="/activity-log"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-slate-100 transition"
                >
                  <FileText size={16} className="text-slate-500" />
                  <span>Activity Log</span>
                </Link>

                {(user?.role === "Owner" || user?.role === "Developer") && (
                  <Link
                    to="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-slate-100 transition"
                  >
                    <Settings size={16} className="text-slate-500" />
                    <span>Pengaturan Sistem</span>
                  </Link>
                )}
              </div>

              {/* Logout Button */}
              <div className="mt-1 border-t border-slate-100 pt-1">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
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
