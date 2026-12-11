import { useLayoutEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Activity,
  Archive,
  Bell,
  Briefcase,
  Building2,
  CalendarDays,
  CalendarRange,
  CheckSquare,
  ClipboardList,
  FileText,
  Gauge,
  LogOut,
  MessageSquareText,
  Settings,
  Users,
  UserCog,
  UserCircle,
  X,
} from "lucide-react";
import { logout } from "../utils/auth";
import { useAppData } from "../data/AppDataProvider";
import { hasTargetWorkspaceAccess } from "../utils/targetAccess";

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
      { to: "/calendar", label: "Tanggalan & Target", icon: CalendarRange, roles: ["Owner", "Kepala Divisi", "Staff", "Magang", "Wakil Owner", "Developer", "HRD"], requiresTargetWorkspace: true },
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
  const location = useLocation();
  const { settings } = useAppData();
  const hasTargetAccess = hasTargetWorkspaceAccess(user, settings);
  const navRef = useRef(null);
  const [indicator, setIndicator] = useState({ top: 0, height: 0, visible: false });

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return undefined;

    function syncIndicator() {
      const activeEl = nav.querySelector('a[aria-current="page"]');
      if (!activeEl) {
        setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      const nextTop = activeEl.offsetTop;
      const nextHeight = activeEl.offsetHeight;
      setIndicator((prev) =>
        prev.top === nextTop && prev.height === nextHeight && prev.visible
          ? prev
          : { top: nextTop, height: nextHeight, visible: true }
      );
    }

    syncIndicator();

    const observer = new ResizeObserver(syncIndicator);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [location.pathname, user?.role, open, hasTargetAccess]);

  return (
    <>
      {/* Mobile Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-sm transition-opacity lg:hidden ${
          open ? "block opacity-100" : "pointer-events-none hidden opacity-0"
        }`}
        onClick={onClose}
      />

      {/* Calm Cobalt Sidebar */}
      <aside
        className={`sidebar-shell fixed inset-y-0 left-0 z-50 flex h-dvh w-64 shrink-0 flex-col text-white shadow-2xl shadow-slate-950/25 transition-transform duration-300 ease-in-out lg:sticky lg:top-4 xl:top-5 lg:h-[calc(100vh-2rem)] xl:h-[calc(100vh-2.5rem)] lg:w-[252px] lg:translate-x-0 lg:rounded-l-[28px] lg:shadow-none ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Minimal Brand Header */}
        <div className="flex h-20 shrink-0 items-center justify-between px-6 pt-1">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-white/95 p-1 shadow-sm">
              <img className="h-full w-full object-contain" src="/wd-group-logo.jpeg" alt="Logo WD Group" />
            </div>
            <div>
              <span className="block text-[16px] font-semibold tracking-tight text-white">WD Group</span>
              <span className="block text-[10px] font-normal text-white/65">Internal System</span>
            </div>
          </div>
          <button
            className="rounded-lg p-1.5 text-white/75 transition hover:bg-white/15 hover:text-white lg:hidden"
            onClick={onClose}
            aria-label="Tutup menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Menu with Smooth Sliding Indicator */}
        <nav
          ref={navRef}
          className="relative flex-1 space-y-5 overflow-y-auto overflow-x-hidden px-3.5 py-4 sidebar-scrollbar"
        >
          <div
            aria-hidden="true"
            className="sidebar-active-pill pointer-events-none absolute left-3.5 right-3.5 top-0 z-0 rounded-xl bg-white shadow-[0_8px_20px_-6px_rgba(15,23,42,0.22)]"
            style={{
              height: `${indicator.height}px`,
              transform: `translateY(${indicator.top}px)`,
              opacity: indicator.visible ? 1 : 0,
            }}
          />

          {menuGroups.map((group) => {
            const availableItems = group.items.filter(
              (item) => item.roles.includes(user?.role) && (!item.requiresTargetWorkspace || hasTargetAccess)
            );
            if (!availableItems.length) return null;

            return (
              <div key={group.group} className="space-y-1">
                <p className="px-3.5 text-[10px] font-medium tracking-[0.14em] text-white/45 uppercase">
                  {group.group}
                </p>
                <div className="space-y-0.5 pt-1">
                  {availableItems.map(({ to, label, staffLabel, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `group relative z-10 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] transition-colors duration-200 ${
                          isActive
                            ? "font-medium text-[var(--accent)]"
                            : "font-normal text-white/80 hover:bg-white/10 hover:text-white"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            size={17}
                            className={`shrink-0 transition-transform duration-200 ${
                              isActive ? "scale-105" : "group-hover:scale-105"
                            }`}
                          />
                          <span className="truncate">
                            {(user?.role === "Staff" || user?.role === "Magang") && staffLabel ? staffLabel : label}
                          </span>
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Clean Minimal Footer */}
        <div className="shrink-0 border-t border-white/10 px-4 pb-4 pt-3">
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/10 px-3 py-2.5 backdrop-blur-sm">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-xs font-semibold text-[var(--accent)] shadow-sm dark:bg-slate-900 dark:text-blue-300">
                {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[var(--accent-deep)]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-white">{user?.name || "User"}</p>
                <p className="truncate text-[10px] text-white/70">{user?.role || "Staff"}</p>
              </div>
            </div>
            <button
              onClick={() => {
                logout();
                window.location.href = "/login";
              }}
              title="Keluar"
              className="rounded-lg p-1.5 text-white/75 transition hover:bg-white/20 hover:text-white"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
