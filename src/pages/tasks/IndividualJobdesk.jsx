import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import { Eye, Pencil, Plus } from "lucide-react";
import Badge from "../../components/Badge";
import DataTable from "../../components/DataTable";
import DeadlineAlertBanner from "../../components/DeadlineAlertBanner";
import Modal from "../../components/Modal";
import ProgressBar from "../../components/ProgressBar";
import SelfTargetModal from "../../components/SelfTargetModal";
import { getCurrentUser } from "../../utils/auth";
import { contains } from "../../utils/helpers";
import { getAllowedTargetEmails, getDeadlineMeta, hasTargetWorkspaceAccess } from "../../utils/targetAccess";
import { Page, Search } from "../../components/PageShell";
import { useAppData } from "../../data/AppDataProvider";

export default function IndividualJobdesk() {
  const user = getCurrentUser();
  const { tasks, employees, settings, divisionName, employeeName, loading, error, reload } = useAppData();
  const [query, setQuery] = useState("");
  const [selectedTask, setSelectedTask] = useState(null);
  const [creating, setCreating] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [notice, setNotice] = useState("");
  const hasWorkspace = hasTargetWorkspaceAccess(user, settings);
  const allowedEmails = useMemo(() => getAllowedTargetEmails(settings), [settings]);
  const base = tasks.filter((task) => String(task.assigneeId) === String(user.employeeId));
  const rows = useMemo(
    () =>
      base.filter((task) =>
        contains(
          `${task.title} ${task.description} ${task.workNotes || ""} ${employeeName(task.assigneeId)} ${task.assignedByName}`,
          query
        )
      ),
    [query, base]
  );

  return (
    <Page
      title="Jobdesk Individu"
      subtitle="Daftar tugas pribadi berdasarkan akun login masing-masing."
      action={
        hasWorkspace && (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[var(--accent-hover)]"
          >
            <Plus size={15} />
            Tambah Target / Notulen
          </button>
        )
      }
    >
      <DeadlineAlertBanner user={user} compact />
      {loading && <div className="surface-panel p-4 text-sm text-slate-500">Memuat data...</div>}
      {error && <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">{error}</div>}
      {notice && <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{notice}</div>}
      <Search value={query} setValue={setQuery} placeholder="Cari tugas, staf, atau catatan" />
      <DataTable
        rows={rows}
        minWidth="780px"
        columns={[
          { key: "assigneeId", header: "PIC", width: "105px", contentClassName: "font-medium text-slate-900", render: (row) => employeeName(row.assigneeId) },
          { key: "divisionId", header: "Divisi", width: "140px", render: (row) => divisionName(row.divisionId) },
          { key: "title", header: "Judul Tugas", width: "200px", contentClassName: "font-medium text-slate-900", render: (row) => <TaskPreview value={row.title} /> },
          ...(hasWorkspace
            ? [{ key: "targetStatus", header: "ACC Target", width: "145px", render: (row) => <Badge>{row.targetStatus || "Disetujui"}</Badge> }]
            : []),
          {
            key: "deadline",
            header: "Deadline",
            width: "115px",
            render: (row) => {
              const meta = getDeadlineMeta(row);
              return (
                <div>
                  <p className="text-xs font-semibold text-slate-800">{row.deadline || "-"}</p>
                  {hasWorkspace && meta.severity !== "done" && meta.severity !== "none" && (
                    <p className={`text-[11px] font-medium ${meta.tone === "rose" ? "text-rose-600" : meta.tone === "amber" ? "text-amber-600" : "text-slate-500"}`}>
                      {meta.label}
                    </p>
                  )}
                </div>
              );
            },
          },
          {
            key: "status",
            header: "Status",
            width: "175px",
            render: (row) => <TaskStatusCell task={row} />,
          },
          {
            key: "actions",
            header: "Aksi",
            width: hasWorkspace ? "104px" : "76px",
            cellClassName: "align-middle",
            render: (row) => (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  title="Lihat detail jobdesk"
                  aria-label={`Lihat detail jobdesk ${row.title}`}
                  onClick={() => setSelectedTask(row)}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300"
                >
                  <Eye size={16} />
                </button>
                {hasWorkspace && (
                  <button
                    type="button"
                    title="Edit target & notulen kerja"
                    aria-label={`Edit target ${row.title}`}
                    onClick={() => setEditingTask(row)}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-700 shadow-sm transition hover:bg-blue-100"
                  >
                    <Pencil size={15} />
                  </button>
                )}
              </div>
            ),
          },
        ]}
      />
      <Modal open={Boolean(selectedTask)} title="Detail Jobdesk" onClose={() => setSelectedTask(null)} size="lg">
        {selectedTask && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <TaskInfo label="PIC" value={employeeName(selectedTask.assigneeId)} />
              <TaskInfo label="Divisi" value={divisionName(selectedTask.divisionId)} />
              <TaskInfo label="Deadline" value={selectedTask.deadline} />
              <TaskInfo label="Prioritas" value={<Badge>{selectedTask.priority}</Badge>} />
              <TaskInfo label="Status" value={<Badge>{selectedTask.status}</Badge>} />
              <TaskInfo label="ACC Target Owner" value={<Badge>{selectedTask.targetStatus || "Disetujui"}</Badge>} />
            </div>
            {selectedTask.ownerEvalNote && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                <p className="text-xs font-bold uppercase text-amber-700">Evaluasi / Peringatan Owner</p>
                <p className="mt-1">{selectedTask.ownerEvalNote}</p>
              </div>
            )}
            <TaskTextBlock label="Judul Tugas" value={selectedTask.title} />
            <TaskTextBlock label="Target Output" value={selectedTask.target} />
            <TaskTextBlock label="Deskripsi" value={selectedTask.description} />
            {hasWorkspace && <TaskTextBlock label="Notulen Kerja" value={selectedTask.workNotes} />}
            <TaskTextBlock label="Catatan" value={selectedTask.note} />
            <section className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-bold uppercase text-slate-400">Progress</p>
                <p className="text-sm font-bold text-slate-900">{selectedTask.progress}%</p>
              </div>
              <ProgressBar value={selectedTask.progress} />
            </section>
            <div className="flex flex-wrap gap-2">
              <Link className="inline-flex rounded-lg bg-navy-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-navy-900" to={`/jobdesk/${selectedTask.id}`}>
                Buka Detail Jobdesk
              </Link>
              {hasWorkspace && (
                <button
                  type="button"
                  onClick={() => {
                    const t = selectedTask;
                    setSelectedTask(null);
                    setEditingTask(t);
                  }}
                  className="inline-flex rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Edit Target / Notulen
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
      <Modal open={hasWorkspace && creating} title="Tambah Target & Notulen Kerja" size="lg" onClose={() => setCreating(false)}>
        <SelfTargetModal
          user={user}
          employees={employees}
          allowedEmails={allowedEmails}
          onCancel={() => setCreating(false)}
          onSaved={(msg) => {
            setCreating(false);
            setNotice(msg);
            reload();
          }}
        />
      </Modal>
      <Modal open={hasWorkspace && Boolean(editingTask)} title="Edit Target & Notulen Kerja" size="lg" onClose={() => setEditingTask(null)}>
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
              reload();
            }}
          />
        )}
      </Modal>
    </Page>
  );
}

function TaskPreview({ value }) {
  return <span className="cell-clamp text-slate-700" title={value || ""}>{value || "-"}</span>;
}

function TaskStatusCell({ task }) {
  return (
    <div className="min-w-[155px] rounded-md border border-slate-200 bg-white px-2.5 py-2 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">{task.status}</p>
          <p className="mt-0.5 text-[11px] font-bold uppercase text-slate-400">{task.priority}</p>
        </div>
        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">{task.progress}%</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
        <div className={`h-full rounded-full ${progressColor(task)}`} style={{ width: `${task.progress || 0}%` }} />
      </div>
    </div>
  );
}

function progressColor(task) {
  if (task.status === "Terlambat") return "bg-rose-500";
  if (task.status === "Selesai" || task.progress >= 100) return "bg-emerald-600";
  if (task.status === "Proses") return "bg-blue-500";
  if (task.status === "Menunggu Review") return "bg-amber-500";
  return "bg-emerald-500";
}

function TaskInfo({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
      <div className="mt-1 min-w-0 break-words text-sm font-semibold text-slate-800">{value || "-"}</div>
    </div>
  );
}

function TaskTextBlock({ label, value }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">{value || "-"}</p>
    </section>
  );
}
