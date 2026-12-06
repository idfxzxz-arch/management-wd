import { useState } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { isTargetOwner, monthKeyFromDate, toLocalDateKey } from "../utils/targetAccess";

export default function SelfTargetModal({
  task = null,
  defaultDate = "",
  defaultMonth = "",
  user,
  employees = [],
  allowedEmails = [],
  onSaved,
  onCancel,
}) {
  const isOwner = isTargetOwner(user);
  const initialDate = task?.deadline || defaultDate || toLocalDateKey(new Date());
  const initialMonth = task?.targetMonth || defaultMonth || monthKeyFromDate(initialDate);
  const isEditing = Boolean(task?.id);
  const isApprovedLocked = isEditing && task.targetStatus === "Disetujui" && !isOwner;

  const selectableEmployees = (employees || []).filter(
    (emp) => emp.status === "Aktif" && allowedEmails.includes(String(emp.email || "").toLowerCase())
  );

  const [form, setForm] = useState({
    assigneeId: task?.assigneeId || user?.employeeId || selectableEmployees[0]?.id || "",
    title: task?.title || "",
    target: task?.target || "",
    description: task?.description || "",
    startDate: task?.startDate || initialDate,
    deadline: initialDate,
    priority: task?.priority || "Sedang",
    workNotes: task?.workNotes || "",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setMessage("");

    if (!isSupabaseConfigured) {
      setMessage("Koneksi data belum dikonfigurasi.");
      return;
    }

    if (!isApprovedLocked && (!form.title.trim() || !form.target.trim() || !form.deadline)) {
      setMessage("Judul jobdesk, target output, dan tanggal deadline wajib diisi.");
      return;
    }

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      setMessage("Session login belum aktif. Silakan logout lalu login ulang.");
      return;
    }

    const targetEmployee =
      selectableEmployees.find((emp) => String(emp.id) === String(form.assigneeId)) ||
      employees.find((emp) => String(emp.id) === String(user?.employeeId));

    if (!isEditing && !targetEmployee?.id) {
      setMessage("Profil karyawan akun ini belum terhubung. Hubungi admin untuk menautkan employee_id.");
      return;
    }

    setSaving(true);
    const computedMonth = monthKeyFromDate(form.deadline) || initialMonth;
    const actorName = user?.name || "User";

    if (isEditing) {
      const updatePayload = isApprovedLocked
        ? {
            work_notes: form.workNotes.trim(),
            history: [
              ...(task.history || []),
              `${actorName} memperbarui notulen kerja`,
            ],
          }
        : {
            title: form.title.trim(),
            description: form.description.trim() || form.target.trim(),
            target: form.target.trim(),
            priority: form.priority,
            start_date: form.startDate || form.deadline,
            deadline: form.deadline,
            target_month: computedMonth,
            work_notes: form.workNotes.trim(),
            ...(isOwner
              ? {}
              : {
                  target_status: "Menunggu ACC Owner",
                }),
            history: [
              ...(task.history || []),
              `${actorName} memperbarui target/notulen kerja${task.targetStatus === "Perlu Evaluasi" && !isOwner ? " (diajukan ulang untuk ACC Owner)" : ""}`,
            ],
          };

      const { error } = await supabase.from("tasks").update(updatePayload).eq("id", task.id);
      if (error) {
        setMessage(error.message);
        setSaving(false);
        return;
      }

      await supabase.from("activity_logs").insert({
        actor: actorName,
        division_id: task.divisionId || user?.divisionId || "all",
        action: `memperbarui target & notulen "${isApprovedLocked ? task.title : form.title.trim()}"`,
        time: new Date().toISOString().slice(0, 16).replace("T", " "),
        severity: "info",
      });

      setSaving(false);
      onSaved("Target & notulen kerja berhasil diperbarui.");
      return;
    }

    const assignedDivision =
      targetEmployee.divisionId && targetEmployee.divisionId !== "all"
        ? targetEmployee.divisionId
        : user?.divisionId || "it";

    const insertPayload = {
      division_id: assignedDivision,
      assignee_id: Number(targetEmployee.id),
      assigned_by: isOwner ? "Owner" : user?.role || "Staff",
      assigned_by_name: actorName,
      title: form.title.trim(),
      description: form.description.trim() || form.target.trim(),
      target: form.target.trim(),
      priority: form.priority,
      start_date: form.startDate || form.deadline,
      deadline: form.deadline,
      target_month: computedMonth,
      work_notes: form.workNotes.trim(),
      status: "Belum Mulai",
      approval: "Draft",
      target_status: isOwner ? "Disetujui" : "Menunggu ACC Owner",
      target_reviewed_at: isOwner ? new Date().toISOString() : null,
      target_reviewed_by: isOwner ? actorName : null,
      is_self_assigned: !isOwner || String(targetEmployee.id) === String(user?.employeeId),
      progress: 0,
      note: form.workNotes.trim(),
      history: [
        `${actorName} menambahkan target ${computedMonth} (deadline ${form.deadline})`,
      ],
    };

    const { error } = await supabase.from("tasks").insert(insertPayload);
    if (error) {
      setMessage(error.message);
      setSaving(false);
      return;
    }

    await supabase.from("activity_logs").insert({
      actor: actorName,
      division_id: assignedDivision,
      action: `menambahkan target mandiri "${form.title.trim()}" (${computedMonth})`,
      time: new Date().toISOString().slice(0, 16).replace("T", " "),
      severity: "info",
    });

    setSaving(false);
    onSaved(
      isOwner
        ? "Target baru berhasil ditambahkan dan langsung berstatus Disetujui."
        : "Target baru berhasil disimpan dan menunggu ACC Owner."
    );
  }

  return (
    <form className="form-grid" onSubmit={submit}>
      {message && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {message}
        </div>
      )}

      {isApprovedLocked && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs leading-relaxed text-emerald-800">
          Target ini sudah <strong>Disetujui Owner</strong>, sehingga judul, target utama, dan deadline terkunci.
          Anda tetap dapat mengedit <strong>Notulen Kerja</strong> kapan saja atau membuat target baru untuk tambahan kerja.
        </div>
      )}

      {task?.targetStatus === "Perlu Evaluasi" && task?.ownerEvalNote && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
          <strong>Evaluasi / Peringatan Pak Wildan:</strong> {task.ownerEvalNote}
        </div>
      )}

      {isOwner && !isEditing && selectableEmployees.length > 0 && (
        <label className="form-field">
          <span className="form-label">PIC / Penerima Target</span>
          <select
            className="form-control"
            value={form.assigneeId}
            onChange={(e) => updateField("assigneeId", e.target.value)}
          >
            {selectableEmployees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name} ({emp.role})
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="form-field">
        <span className="form-label">Judul Jobdesk / Target</span>
        <input
          className="form-control"
          placeholder="Contoh: Desain Feed Instagram Promo Desember"
          value={form.title}
          disabled={isApprovedLocked}
          onChange={(e) => updateField("title", e.target.value)}
        />
      </label>

      <label className="form-field">
        <span className="form-label">Target Output (Mingguan / Bulanan)</span>
        <input
          className="form-control"
          placeholder="Contoh: 12 desain feed + 4 reels siap tayang"
          value={form.target}
          disabled={isApprovedLocked}
          onChange={(e) => updateField("target", e.target.value)}
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="form-field">
          <span className="form-label">Tanggal Mulai</span>
          <input
            type="date"
            className="form-control"
            value={form.startDate}
            disabled={isApprovedLocked}
            onChange={(e) => updateField("startDate", e.target.value)}
          />
        </label>
        <label className="form-field">
          <span className="form-label">Tanggal Deadline</span>
          <input
            type="date"
            className="form-control"
            value={form.deadline}
            disabled={isApprovedLocked}
            onChange={(e) => updateField("deadline", e.target.value)}
          />
        </label>
        <label className="form-field">
          <span className="form-label">Prioritas</span>
          <select
            className="form-control"
            value={form.priority}
            disabled={isApprovedLocked}
            onChange={(e) => updateField("priority", e.target.value)}
          >
            <option>Tinggi</option>
            <option>Sedang</option>
            <option>Rendah</option>
          </select>
        </label>
      </div>

      <label className="form-field">
        <span className="form-label">Detail Pekerjaan</span>
        <textarea
          rows={2}
          className="form-control"
          placeholder="Rincian aktivitas / deliverable yang dikerjakan"
          value={form.description}
          disabled={isApprovedLocked}
          onChange={(e) => updateField("description", e.target.value)}
        />
      </label>

      <label className="form-field">
        <span className="form-label">Notulen Kerja / Catatan Tambahan (Bisa diedit sendiri)</span>
        <textarea
          rows={3}
          className="form-control"
          placeholder="Catat progres harian, revisi brief, atau tambahan poin kerja..."
          value={form.workNotes}
          onChange={(e) => updateField("workNotes", e.target.value)}
        />
      </label>

      <div className="form-actions flex justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Batal
          </button>
        )}
        <button disabled={saving} className="primary-action">
          {saving ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Simpan Target"}
        </button>
      </div>
    </form>
  );
}

