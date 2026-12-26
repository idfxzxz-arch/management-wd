export const TARGET_WORKSPACE_SETTING_KEY = "target_workspace_allowed_emails";

export const DEFAULT_TARGET_ALLOWED_EMAILS = [
  "dosenwildandeni@gmail.com",
  "tegardarmawan59@gmail.com",
  "naylarizki16@gmail.com",
  "ayu808485@gmail.com",
];

export const TARGET_STATUS_OPTIONS = ["Menunggu ACC Owner", "Disetujui", "Perlu Evaluasi"];

export const GOAL_STATUS_OPTIONS = ["Aktif", "Dalam Proses", "Tercapai", "Tidak Tercapai"];

export function parseAllowedEmails(rawValue = "") {
  const parsed = String(rawValue || "")
    .split(/[\n,;]+/)
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return parsed.length ? [...new Set(parsed)] : DEFAULT_TARGET_ALLOWED_EMAILS;
}

export function getAllowedTargetEmails(settings = []) {
  const row = (settings || []).find((item) => item.key === TARGET_WORKSPACE_SETTING_KEY);
  return parseAllowedEmails(row?.value || "");
}

export function hasTargetWorkspaceAccess(user, settings = []) {
  const email = user?.email?.trim().toLowerCase();
  if (!email) return false;
  return getAllowedTargetEmails(settings).includes(email);
}

export function canManageTargetAllowlist(user) {
  const email = user?.email?.trim().toLowerCase();
  return user?.role === "Owner" || user?.role === "Developer" || email === "tegardarmawan59@gmail.com";
}

export function isTargetOwner(user) {
  return user?.role === "Owner";
}

const PIC_FALLBACK_STYLES = [
  {
    key: "teal",
    label: "Teal",
    chip: "border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-500/40 dark:bg-teal-950/55 dark:text-teal-200",
    pill: "border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-500/35 dark:bg-teal-950/50 dark:text-teal-200",
    dot: "bg-teal-500",
  },
  {
    key: "amber",
    label: "Oranye",
    chip: "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/55 dark:text-amber-200",
    pill: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/35 dark:bg-amber-950/50 dark:text-amber-200",
    dot: "bg-amber-500",
  },
  {
    key: "emerald",
    label: "Hijau",
    chip: "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/55 dark:text-emerald-200",
    pill: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-950/50 dark:text-emerald-200",
    dot: "bg-emerald-500",
  },
  {
    key: "cyan",
    label: "Cyan",
    chip: "border-cyan-300 bg-cyan-50 text-cyan-800 dark:border-cyan-500/40 dark:bg-cyan-950/55 dark:text-cyan-200",
    pill: "border-cyan-200 bg-cyan-50 text-cyan-800 dark:border-cyan-500/35 dark:bg-cyan-950/50 dark:text-cyan-200",
    dot: "bg-cyan-500",
  },
];

export function getPicColorStyle(employee) {
  const email = String(employee?.email || "").toLowerCase();
  const name = String(employee?.name || "").toLowerCase();

  if (email === "tegardarmawan59@gmail.com" || /\btegar\b/.test(name)) {
    return {
      key: "red",
      label: "Merah",
      chip: "border-red-300 bg-red-50 text-red-800 dark:border-red-500/40 dark:bg-red-950/60 dark:text-red-200",
      pill: "border-red-200 bg-red-50 text-red-800 dark:border-red-500/35 dark:bg-red-950/50 dark:text-red-200",
      dot: "bg-red-500",
    };
  }

  if (email === "naylarizki16@gmail.com" || /\bnayla\b/.test(name)) {
    return {
      key: "pink",
      label: "Pink",
      chip: "border-pink-300 bg-pink-50 text-pink-800 dark:border-pink-500/40 dark:bg-pink-950/60 dark:text-pink-200",
      pill: "border-pink-200 bg-pink-50 text-pink-800 dark:border-pink-500/35 dark:bg-pink-950/50 dark:text-pink-200",
      dot: "bg-pink-500",
    };
  }

  if (email === "ayu808485@gmail.com" || /\bayu\b/.test(name)) {
    return {
      key: "purple",
      label: "Ungu",
      chip: "border-purple-300 bg-purple-50 text-purple-800 dark:border-purple-500/40 dark:bg-purple-950/60 dark:text-purple-200",
      pill: "border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-500/35 dark:bg-purple-950/50 dark:text-purple-200",
      dot: "bg-purple-500",
    };
  }

  if (email === "dosenwildandeni@gmail.com" || /\bwildan\b/.test(name) || employee?.role === "Owner") {
    return {
      key: "blue",
      label: "Biru",
      chip: "border-blue-300 bg-blue-50 text-blue-800 dark:border-blue-500/40 dark:bg-blue-950/60 dark:text-blue-200",
      pill: "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-500/35 dark:bg-blue-950/50 dark:text-blue-200",
      dot: "bg-blue-500",
    };
  }

  const index = Math.abs(Number(employee?.id) || name.length) % PIC_FALLBACK_STYLES.length;
  return PIC_FALLBACK_STYLES[index];
}

export function toLocalDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function monthKeyFromDate(date = new Date()) {
  const key = typeof date === "string" && /^\d{4}-\d{2}/.test(date) ? date.slice(0, 7) : toLocalDateKey(date).slice(0, 7);
  return key || toLocalDateKey(new Date()).slice(0, 7);
}

export function shiftMonthKey(monthKey, delta) {
  const [yearStr, monthStr] = String(monthKey || monthKeyFromDate()).split("-");
  const date = new Date(Number(yearStr), Number(monthStr) - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function formatMonthLabel(monthKey) {
  const [yearStr, monthStr] = String(monthKey || monthKeyFromDate()).split("-");
  const date = new Date(Number(yearStr), Number(monthStr) - 1, 1);
  return new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(date);
}

export function formatShortDate(dateStr) {
  if (!dateStr) return "-";
  const date = new Date(`${String(dateStr).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

export function getLastDayOfMonth(monthKey) {
  const [yearStr, monthStr] = String(monthKey || monthKeyFromDate()).split("-");
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  const day = new Date(year, monthIndex + 1, 0).getDate();
  const dateKey = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return { day, dateKey };
}

export function getCalendarDays(monthKey) {
  const [yearStr, monthStr] = String(monthKey || monthKeyFromDate()).split("-");
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  // Monday-first grid: Mon=0 .. Sun=6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const cells = [];

  for (let i = 0; i < startOffset; i += 1) {
    cells.push({ empty: true, key: `empty-start-${i}` });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateKey = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    cells.push({ empty: false, day, dateKey, key: dateKey });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ empty: true, key: `empty-end-${cells.length}` });
  }
  return cells;
}

export function daysUntilDate(dateStr) {
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${String(dateStr).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  return Math.ceil((target - today) / 86400000);
}

export function isTaskCompleted(task) {
  return task?.status === "Selesai" || task?.approval === "Approved";
}

export function getDeadlineMeta(task) {
  if (isTaskCompleted(task)) {
    return { severity: "done", label: "Selesai", shortLabel: "Selesai", tone: "emerald" };
  }
  const remaining = daysUntilDate(task?.deadline);
  if (remaining === null) {
    return { severity: "none", label: "Tanpa deadline", shortLabel: "-", tone: "slate" };
  }
  if (remaining < 0 || task?.status === "Terlambat") {
    const lateDays = remaining !== null && remaining < 0 ? Math.abs(remaining) : 1;
    return { severity: "overdue", label: `Terlambat ${lateDays} hari`, shortLabel: `Telat ${lateDays}h`, tone: "rose" };
  }
  if (remaining === 0) {
    return { severity: "today", label: "Deadline Hari Ini", shortLabel: "Hari Ini", tone: "amber" };
  }
  if (remaining === 1) {
    return { severity: "h1", label: "Besok (H-1)", shortLabel: "H-1", tone: "amber" };
  }
  if (remaining <= 3) {
    return { severity: "h3", label: `${remaining} hari lagi`, shortLabel: `H-${remaining}`, tone: "blue" };
  }
  return { severity: "upcoming", label: `${remaining} hari lagi`, shortLabel: `${remaining}h`, tone: "slate" };
}

export function isPlanningCycleWindow(today = new Date()) {
  const day = today.getDate();
  return day >= 25;
}

export function getUserAlerts(tasks = [], user, settings = []) {
  if (!hasTargetWorkspaceAccess(user, settings)) {
    return {
      overdue: [],
      dueToday: [],
      dueTomorrow: [],
      dueSoon: [],
      needsEvaluation: [],
      waitingOwnerAcc: [],
      planningReminder: false,
      totalUrgent: 0,
    };
  }

  const isOwner = isTargetOwner(user);
  const relevantTasks = isOwner
    ? tasks.filter((task) => {
        const assigneeId = task.assigneeId;
        return Boolean(assigneeId || task.targetStatus);
      })
    : tasks.filter((task) => String(task.assigneeId) === String(user?.employeeId));

  const openTasks = relevantTasks.filter((task) => !isTaskCompleted(task));
  const overdue = openTasks.filter((task) => getDeadlineMeta(task).severity === "overdue");
  const dueToday = openTasks.filter((task) => getDeadlineMeta(task).severity === "today");
  const dueTomorrow = openTasks.filter((task) => getDeadlineMeta(task).severity === "h1");
  const dueSoon = openTasks.filter((task) => getDeadlineMeta(task).severity === "h3");
  const needsEvaluation = relevantTasks.filter((task) => task.targetStatus === "Perlu Evaluasi");
  const waitingOwnerAcc = isOwner
    ? tasks.filter((task) => task.targetStatus === "Menunggu ACC Owner")
    : relevantTasks.filter((task) => task.targetStatus === "Menunggu ACC Owner");

  const nextMonthKey = shiftMonthKey(monthKeyFromDate(new Date()), 1);
  const hasNextMonthTargets = relevantTasks.some((task) => (task.targetMonth || monthKeyFromDate(task.deadline)) === nextMonthKey);
  const planningReminder = isPlanningCycleWindow(new Date()) && !isOwner && !hasNextMonthTargets;

  const totalUrgent =
    overdue.length +
    dueToday.length +
    dueTomorrow.length +
    (isOwner ? waitingOwnerAcc.length : needsEvaluation.length) +
    (planningReminder ? 1 : 0);

  return {
    overdue,
    dueToday,
    dueTomorrow,
    dueSoon,
    needsEvaluation,
    waitingOwnerAcc,
    planningReminder,
    nextMonthKey,
    totalUrgent,
  };
}

export function getWeekOfMonth(dateStr) {
  if (!dateStr) return 1;
  const day = Number(String(dateStr).slice(8, 10)) || 1;
  return Math.min(5, Math.ceil(day / 7));
}

export function buildOutputSummaryRows({ tasks = [], taskSubmissions = [], employees = [], settings = [], monthKey, weekFilter = "all" }) {
  const allowedEmails = getAllowedTargetEmails(settings);
  const submissionByTaskId = new Map((taskSubmissions || []).map((item) => [String(item.taskId), item]));

  const allowedEmployees = (employees || []).filter(
    (emp) => emp.status === "Aktif" && allowedEmails.includes(String(emp.email || "").toLowerCase()) && emp.role !== "Owner"
  );

  const monthTasks = (tasks || []).filter((task) => {
    const taskMonth = task.targetMonth || (task.deadline ? String(task.deadline).slice(0, 7) : "");
    if (monthKey && taskMonth !== monthKey) return false;
    if (weekFilter !== "all") {
      const w = getWeekOfMonth(task.deadline || task.startDate);
      if (String(w) !== String(weekFilter)) return false;
    }
    return true;
  });

  return allowedEmployees.map((emp) => {
    const empTasks = monthTasks.filter((task) => String(task.assigneeId) === String(emp.id));
    const approvedTargets = empTasks.filter((task) => task.targetStatus === "Disetujui").length;
    const completed = empTasks.filter((task) => isTaskCompleted(task)).length;
    const late = empTasks.filter((task) => getDeadlineMeta(task).severity === "overdue").length;
    const avgProgress = empTasks.length
      ? Math.round(empTasks.reduce((sum, task) => sum + Number(task.progress || 0), 0) / empTasks.length)
      : 0;
    const outputs = empTasks
      .map((task) => {
        const sub = submissionByTaskId.get(String(task.id));
        const link = sub?.driveLink || task.submissionFileUrl;
        if (!link) return null;
        return {
          taskId: task.id,
          title: task.title,
          link,
          status: sub?.status || task.status,
          submittedAt: sub?.submittedAt || task.submittedAt,
        };
      })
      .filter(Boolean);

    return {
      id: emp.id,
      name: emp.name,
      role: emp.role,
      divisionId: emp.divisionId,
      totalTargets: empTasks.length,
      approvedTargets,
      completed,
      late,
      avgProgress,
      outputs,
      tasks: empTasks,
    };
  });
}

