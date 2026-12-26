import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { displayPersonName } from "../utils/company";
import { getCurrentUser, logout } from "../utils/auth";

const emptyData = {
  users: [],
  divisions: [],
  employees: [],
  tasks: [],
  monthlyGoals: [],
  taskSubmissions: [],
  meetings: [],
  minutes: [],
  reports: [],
  weeklyReports: [],
  announcements: [],
  documents: [],
  activityLogs: [],
  sops: [],
  settings: [],
};

const tableMap = [
  ["users", "app_users", mapUser],
  ["divisions", "divisions", mapDivision],
  ["employees", "employees", mapEmployee],
  ["tasks", "tasks", mapTask],
  ["monthlyGoals", "monthly_goals", mapMonthlyGoal, true],
  ["taskSubmissions", "task_submissions", mapTaskSubmission],
  ["meetings", "meetings", mapMeeting],
  ["minutes", "minutes", mapMinute],
  ["reports", "reports", mapReport],
  ["weeklyReports", "weekly_reports", mapWeeklyReport],
  ["announcements", "announcements", mapAnnouncement],
  ["documents", "documents", mapDocument],
  ["activityLogs", "activity_logs", mapActivityLog],
  ["sops", "sops", mapSop],
  ["settings", "app_settings", mapSetting],
];

const AppDataContext = createContext({
  ...emptyData,
  loading: false,
  error: "",
  reload: () => Promise.resolve(),
  patchData: () => {},
  divisionName: () => "-",
  employeeName: () => "-",
  scopedByDivision: (items) => items,
});

export function AppDataProvider({ children }) {
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState("");
  const hasLoadedRef = useRef(false);
  const loadingAllRef = useRef(false);

  const patchData = useCallback((updater) => {
    setData((prev) => (typeof updater === "function" ? updater(prev) : { ...prev, ...updater }));
  }, []);

  const loadData = useCallback(async (onlyKeys = null) => {
    if (!isSupabaseConfigured) {
      setData(emptyData);
      setLoading(false);
      setError("Koneksi data belum dikonfigurasi. Isi environment variable aplikasi.");
      return;
    }

    const keysFilter = Array.isArray(onlyKeys) && onlyKeys.length ? new Set(onlyKeys) : null;
    if (!keysFilter && loadingAllRef.current) return;
    if (!keysFilter) loadingAllRef.current = true;

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        hasLoadedRef.current = false;
        setData(emptyData);
        setLoading(false);
        setError("");
        return;
      }

      if (!hasLoadedRef.current && !keysFilter) {
        setLoading(true);
      }
      setError("");

      const targetTables = keysFilter
        ? tableMap.filter(([key]) => keysFilter.has(key))
        : tableMap;

      const results = await Promise.all(
        targetTables.map(async ([key, table, mapper, optional = false]) => {
          const { data: rows, error: tableError } = await supabase.from(table).select("*");
          return { key, rows, tableError, mapper, optional };
        })
      );

      let firstError = "";
      const updates = {};
      for (const { key, rows, tableError, mapper, optional } of results) {
        if (tableError) {
          if (optional) {
            updates[key] = [];
          } else if (!firstError) {
            firstError = tableError.message;
          }
        } else {
          updates[key] = (rows || []).map(mapper);
        }
      }
      if (firstError) setError(firstError);

      if (!keysFilter || keysFilter.has("users")) {
        const usersList = updates.users || [];
        const currentUser = getCurrentUser();
        const currentProfile = usersList.find(
          (item) => item.email?.toLowerCase() === currentUser?.email?.toLowerCase()
        );
        if (currentProfile && currentProfile.status !== "Aktif") {
          logout();
          hasLoadedRef.current = false;
          setData(emptyData);
          setLoading(false);
          setError("Akun Anda telah dinonaktifkan.");
          return;
        }
      }

      hasLoadedRef.current = true;
      setData((prev) => ({ ...(keysFilter ? prev : emptyData), ...updates }));
      setLoading(false);
    } finally {
      if (!keysFilter) loadingAllRef.current = false;
    }
  }, []);

  useEffect(() => {
    loadData();
    if (!isSupabaseConfigured) return undefined;

    const { data: subscription } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        hasLoadedRef.current = false;
        setData(emptyData);
        setLoading(false);
      } else if (event === "SIGNED_IN") {
        loadData();
      }
    });

    return () => subscription.subscription.unsubscribe();
  }, [loadData]);

  const value = useMemo(() => {
    function divisionName(id, role = "") {
      if (role === "Owner") return "Owner";
      if (role === "Wakil Owner") return "Wakil Owner";
      if (role === "Developer") return "Developer";
      if (role === "HRD") return "HRD";
      if (id === "all") return "Semua Divisi";
      return data.divisions.find((division) => division.id === id)?.name || "-";
    }

    function employeeName(id) {
      return data.employees.find((employee) => String(employee.id) === String(id))?.name || "-";
    }

    function scopedByDivision(items, user) {
      if (!Array.isArray(items)) return [];
      if (!user || ["Owner", "Wakil Owner", "Developer", "HRD"].includes(user.role) || user.divisionId === "all") {
        return items;
      }
      return items.filter(
        (item) => String(item.divisionId) === String(user.divisionId) || item.divisionId === "all"
      );
    }

    return { ...data, loading, error, reload: loadData, patchData, divisionName, employeeName, scopedByDivision };
  }, [data, loading, error, loadData, patchData]);

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  return useContext(AppDataContext);
}

function mapUser(row) {
  return {
    id: row.id,
    name: displayPersonName(row.name, row.role),
    email: row.email,
    role: row.role,
    divisionId: row.division_id,
    employeeId: row.employee_id,
    status: row.status,
  };
}

function mapDivision(row) {
  return { id: row.id, name: row.name, head: row.head, members: row.members || 0, description: row.description || "", performance: row.performance || "-" };
}

function mapEmployee(row) {
  return {
    id: row.id,
    name: displayPersonName(row.name, row.role),
    email: row.email,
    position: row.position,
    divisionId: row.division_id,
    role: row.role,
    status: row.status,
    joinedAt: row.joined_at,
  };
}

function mapTask(row) {
  const deadlineMonth = row.deadline ? String(row.deadline).slice(0, 7) : "";
  return {
    id: row.id,
    divisionId: row.division_id,
    assigneeId: row.assignee_id,
    assignedBy: row.assigned_by,
    assignedByName: displayPersonName(row.assigned_by_name, row.assigned_by),
    title: row.title,
    description: row.description,
    target: row.target,
    priority: row.priority,
    deadline: row.deadline,
    startDate: row.start_date || row.deadline || "",
    targetMonth: row.target_month || deadlineMonth,
    workNotes: row.work_notes || "",
    targetStatus: row.target_status || "Disetujui",
    ownerEvalNote: row.owner_eval_note || "",
    targetReviewedAt: row.target_reviewed_at || null,
    targetReviewedBy: row.target_reviewed_by || "",
    isSelfAssigned: Boolean(row.is_self_assigned),
    status: row.status,
    approval: row.approval,
    progress: row.progress || 0,
    note: row.note || "",
    submissionNote: row.submission_note || "",
    submissionFileUrl: row.submission_file_url || "",
    submissionFileName: row.submission_file_name || "",
    submittedAt: row.submitted_at,
    approvedAt: row.approved_at,
    approvedBy: row.approved_by || "",
    history: row.history || [],
  };
}

function mapMonthlyGoal(row) {
  return {
    id: row.id,
    month: row.month,
    title: row.title,
    targetMetric: row.target_metric || "",
    description: row.description || "",
    scope: row.scope || "personal",
    employeeId: row.employee_id,
    divisionId: row.division_id || "all",
    progress: Number(row.progress || 0),
    status: row.status || "Aktif",
    createdByEmail: row.created_by_email || "",
    createdByName: row.created_by_name || "",
    createdAt: row.created_at || null,
    updatedAt: row.updated_at || null,
  };
}

function mapTaskSubmission(row) {
  return {
    id: row.id,
    taskId: row.task_id,
    taskTitle: row.task_title,
    taskDescription: row.task_description || "",
    staffName: row.staff_name,
    staffRole: row.staff_role,
    divisionId: row.division_id,
    deadline: row.deadline,
    driveLink: row.drive_link,
    submissionNote: row.submission_note || "",
    submittedAt: row.submitted_at,
    status: row.status,
    headFeedback: row.head_feedback || "",
    reviewerName: displayPersonName(row.reviewed_by || "", row.reviewer_role),
    reviewerRole: row.reviewer_role || "",
    reviewedAt: row.reviewed_at,
    revisionCount: row.revision_count || 0,
    revisionHistory: row.revision_history || [],
  };
}

function mapMeeting(row) {
  return { id: row.id, date: row.date, time: row.time, divisionId: row.division_id, topic: row.topic, participants: row.participants || [], status: row.status };
}

function mapMinute(row) {
  return {
    id: row.id,
    title: row.title,
    date: row.date,
    time: row.time,
    divisionId: row.division_id,
    leader: row.leader,
    participants: row.participants || [],
    discussion: row.discussion || "",
    decision: row.decision || "",
    followUp: row.follow_up || "",
    actionDeadline: row.action_deadline,
  };
}

function mapReport(row) {
  return { id: row.id, employeeId: row.employee_id, staff: row.staff, divisionId: row.division_id, done: row.done || "", blockers: row.blockers || "", next: row.next || "", date: row.date, status: row.status };
}

function mapWeeklyReport(row) {
  return {
    id: row.id,
    employeeId: row.employee_id,
    reportType: row.report_type || "weekly",
    month: row.month || "",
    week: row.week,
    period: row.period,
    staff: row.staff,
    divisionId: row.division_id,
    completedTasks: row.completed_tasks || 0,
    targetTasks: row.target_tasks || 0,
    averageProgress: row.average_progress || 0,
    lateTasks: row.late_tasks || 0,
    revisionTasks: row.revision_tasks || 0,
    summary: row.summary || "",
    blocker: row.blocker || "",
    nextPlan: row.next_plan || "",
    headNote: row.head_note || "",
    status: row.status,
  };
}

function mapAnnouncement(row) {
  return { id: row.id, title: row.title, content: row.content || "", author: displayPersonName(row.author, row.author === "Wildan Deni Fahrezi" ? "Owner" : ""), date: row.date, target: row.target, priority: row.priority };
}

function mapDocument(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    divisionId: row.division_id,
    uploadedAt: row.uploaded_at,
    type: row.type,
    fileUrl: row.file_url || "",
    fileName: row.file_name || "",
    filePath: row.file_path || "",
  };
}

function mapActivityLog(row) {
  return { id: row.id, actor: displayPersonName(row.actor, row.severity === "owner" ? "Owner" : ""), divisionId: row.division_id, action: row.action, time: row.time, severity: row.severity };
}

function mapSop(row) {
  return { id: row.id, title: row.title, divisionId: row.division_id, description: row.description || "", updatedAt: row.updated_at, status: row.status };
}

function mapSetting(row) {
  return { key: row.setting_key, value: row.setting_value, updatedAt: row.updated_at };
}
