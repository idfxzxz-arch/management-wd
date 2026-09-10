import { NavLink } from "react-router-dom";
import {
  Activity,
  Archive,
  Bell,
  Briefcase,
  Building2,
  CalendarDays,
  CheckSquare,
  ClipboardList,
  FileText,
  Gauge,
  LogOut,
  MessageSquareText,
  Settings,
  Sparkles,
  Users,
  UserCog,
  UserCircle,
  X,
} from "lucide-react";
import { logout } from "../utils/auth";
import { divisionName } from "../utils/helpers";

const menuGroups = [
  {
    group: "UTAMA",
    items: [
      { to: "/owner", label: "Dashboard Owner", icon: Gauge, roles: ["Owner"] },
      { to: "/admin", label: "Dashboard Wakil Owner", icon: Gauge, roles: ["Wakil Owner"] },
      { to: "/developer", label: "Dashboard Developer", icon: Gauge, roles: ["Developer"] },
      { to: "/hrd", label: "Dashboard HRD", icon: Gauge, roles: ["HRD"] },
      { to: "/head", label: "Dashboard Divisi", icon: Gauge, roles: ["Kepala Divisi"] },
      { to: "/staff", label: "Dashboard Staff", icon: Gauge, roles: ["Staff", "Magang"] },
    ],
  },
  {
    group: "ORGANISASI",
    items: [
      { to: "/divisions", label: "Divisi", icon: Building2, roles: ["Owner", "Kepala Divisi", "Staff", "Magang", "Wakil Owner", "Developer", "HRD"] },
      { to: "/employees", label: "Staf", icon: Users, roles: ["Owner", "Kepala Divisi", "Staff", "Magang", "Wakil Owner", "Developer", "HRD"] },
      { to: "/interns", label: "Staf Magang", icon: Users, roles: ["Owner", "Kepala Divisi", "Staff", "Magang", "Wakil Owner", "Developer", "HRD"] },
    ],
  },
  {
    group: "MANAJEMEN TUGAS",
    items: [
      { to: "/division-jobdesk", label: "Jobdesk Divisi", icon: Briefcase, roles: ["Owner", "Kepala Divisi", "Staff", "Magang", "Wakil Owner", "Developer"] },
      { to: "/individual-jobdesk", label: "Jobdesk Individu", icon: CheckSquare, roles: ["Owner", "Kepala Divisi", "Staff", "Magang", "Wakil Owner", "Developer", "HRD"] },
      { to: "/reviews", label: "Review Tugas", staffLabel: "Feedback Tugas", icon: MessageSquareText, roles: ["Owner", "Kepala Divisi", "Staff", "Magang", "Wakil Owner", "Developer"] },
      { to: "/reports", label: "Laporan Kerja", icon: FileText, roles: ["Owner", "Kepala Divisi", "Staff", "Magang", "Wakil Owner", "Developer", "HRD"] },
      { to: "/sop", label: "SOP Perusahaan", icon: ClipboardList, roles: ["Owner", "Kepala Divisi", "Staff", "Magang", "Wakil Owner", "Developer"] },
    ],
  },
  {
    group: "KOMUNIKASI & ARSIP",
    items: [
      { to: "/minutes", label: "Notulen Rapat", icon: ClipboardList, roles: ["Owner", "Kepala Divisi", "Staff", "Magang", "Wakil Owner", "Developer"] },
      { to: "/agenda", label: "Agenda Rapat", icon: CalendarDays, roles: ["Owner", "Kepala Divisi", "Staff", "Magang", "Wakil Owner", "Developer"] },
      { to: "/announcements", label: "Pengumuman", icon: Bell, roles: ["Owner", "Kepala Divisi", "Staff", "Magang", "Wakil Owner", "Developer", "HRD"] },
      { to: "/documents", label: "Arsip Dokumen", icon: Archive, roles: ["Owner", "Kepala Divisi", "Staff", "Magang", "Wakil Owner", "Developer", "HRD"] },
    ],
  },
  {
    group: "PENGATURAN",
    items: [
      { to: "/activity-log", label: "Activity Log", icon: Activity, roles: ["Owner", "Kepala Divisi", "Staff", "Magang", "Wakil Owner", "Developer", "HRD"] },
      { to: "/users", label: "User Management", icon: UserCog, roles: ["Owner", "Kepala Divisi", "Staff", "Magang", "Wakil Owner", "Developer", "HRD"] },
      { to: "/profile", label: "Profile", icon: UserCircle, roles: ["Owner", "Kepala Divisi", "Staff", "Magang", "Wakil Owner", "Developer", "HRD"] },
      { to: "/settings", label: "Settings", icon: Settings, roles: ["Owner", "Developer"] },
    ],
  },
];

export default function Sidebar({ user, open, onClose }) {
  return (
    <>
      {/* Mobile Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm transition-opacity lg:hidden ${
          open ? "opacity-100 block" : "opacity-0 pointer-events-none hidden"
        }`}
        onClick={onClose}
      />

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-72 flex-col border-r border-slate-800/80 bg-gradient-to-b from-[#091527] via-[#0d1d35] to-[#07111e] text-slate-100 shadow-2xl shadow-slate-950/50 transition-transform duration-300 ease-in-out lg:w-72 lg:translate-x-0 lg:shadow-none ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-slate-800/80 px-6">
          <div className="flex items-center gap-3.5">
            <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white p-1 ring-1 ring-white/20 shadow-md shadow-blue-500/10">
              <img className="h-full w-full object-contain" src="/wd-group-logo.jpeg" alt="Logo WD Group" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-base tracking-tight text-white">WD Group</span>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-blue-500/20 px-1.5 py-0.2 text-[10px] font-semibold text-blue-300 ring-1 ring-blue-400/30">
                  <Sparkles size={10} /> Pro
                </span>
              </div>
              <p className="text-xs font-medium text-slate-400">Internal Management</p>
            </div>
          </div>
          <button
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800/60 hover:text-white transition lg:hidden"
            onClick={onClose}
            aria-label="Tutup menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-5 sidebar-scrollbar">
          {menuGroups.map((group) => {
            const availableItems = group.items.filter((item) => item.roles.includes(user?.role));
            if (!availableItems.length) return null;

            return (
              <div key={group.group} className="space-y-1">
                <p className="px-3 text-[11px] font-bold tracking-wider text-slate-400/80 uppercase">
                  {group.group}
                </p>
                <div className="space-y-0.5 pt-1">
                  {availableItems.map(({ to, label, staffLabel, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-600/30 ring-1 ring-white/20"
                            : "text-slate-300 hover:bg-slate-800/50 hover:text-white"
                        }`
                      }
                    >
                      <Icon
                        size={17}
                        className="shrink-0 transition-transform duration-200 group-hover:scale-110"
                      />
                      <span className="truncate">
                        {(user?.role === "Staff" || user?.role === "Magang") && staffLabel ? staffLabel : label}
                      </span>
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        {/* User Footer Profile Card */}
        <div className="shrink-0 border-t border-slate-800/80 p-3.5 bg-slate-950/40">
          <div className="flex items-center justify-between rounded-xl bg-slate-900/80 p-2.5 ring-1 ring-white/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-bold text-sm shadow-sm">
                {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-[#0a1526]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">{user?.name || "User"}</p>
                <p className="truncate text-[11px] text-slate-400">{user?.role || "Staff"}</p>
              </div>
            </div>
            <button
              onClick={() => {
                logout();
                window.location.href = "/login";
              }}
              title="Keluar"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-400 transition"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
