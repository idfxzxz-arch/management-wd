import { useState } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { logActivity } from "../utils/activity";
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

    if (!form.title.trim() || !form.target.trim() || !form.deadline) {
      setMessage("Judul laporan, hasil/output, dan tanggal wajib diisi.");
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
      const updatePayload = {
        title: form.title.trim(),
        description: form.description.trim() || form.target.trim(),
        target: form.target.trim(),
        priority: form.priority,
        start_date: form.startDate || form.deadline,
        deadline: form.deadline,
        target_month: computedMonth,
        work_notes: form.workNotes.trim(),
        history: [
          ...(task.history || []),
          `${actorName} memperbarui laporan harian`,
        ],
      };

      const { error } = await supabase.from("tasks").update(updatePayload).eq("id", task.id);
      if (error) {
        setMessage(error.message);
        setSaving(false);
        return;
      }

      logActivity({
        actor: actorName,
        divisionId: task.divisionId || user?.divisionId || "all",
        action: `memperbarui laporan harian "${form.title.trim()}"`,
        severity: "info",
      });

      setSaving(false);
      onSaved("Laporan harian berhasil diperbarui.");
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
      target_status: "Disetujui",
      target_reviewed_at: null,
      target_reviewed_by: null,
      is_self_assigned: !isOwner || String(targetEmployee.id) === String(user?.employeeId),
      progress: 0,
      note: form.workNotes.trim(),
      history: [
        `${actorName} menambahkan laporan harian tanggal ${form.deadline}`,
      ],
    };

    const { error } = await supabase.from("tasks").insert(insertPayload);
    if (error) {
      setMessage(error.message);
      setSaving(false);
      return;
    }

    logActivity({
      actor: actorName,
      divisionId: assignedDivision,
      action: `menambahkan laporan harian "${form.title.trim()}" (${form.deadline})`,
      severity: "info",
    });

    setSaving(false);
    onSaved("Laporan harian berhasil disimpan.");
  }

  return (
    <form className="form-grid" onSubmit={submit}>
      {message && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {message}
        </div>
      )}

      {isOwner && !isEditing && selectableEmployees.length > 0 && (
        <label className="form-field">
          <span className="form-label">PIC / Anggota</span>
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
        <span className="form-label">Judul Laporan Harian / Aktivitas</span>
        <input
          className="form-control"
          placeholder="Contoh: Desain Feed Instagram Promo Desember"
          value={form.title}
          onChange={(e) => updateField("title", e.target.value)}
        />
      </label>

      <label className="form-field">
        <span className="form-label">Hasil / Output Pekerjaan</span>
        <input
          className="form-control"
          placeholder="Contoh: 3 desain feed + 1 reels selesai"
          value={form.target}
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
            onChange={(e) => updateField("startDate", e.target.value)}
          />
        </label>
        <label className="form-field">
          <span className="form-label">Tanggal Laporan</span>
          <input
            type="date"
            className="form-control"
            value={form.deadline}
            onChange={(e) => updateField("deadline", e.target.value)}
          />
        </label>
        <label className="form-field">
          <span className="form-label">Prioritas</span>
          <select
            className="form-control"
            value={form.priority}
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
          placeholder="Rincian aktivitas / pekerjaan yang dikerjakan hari ini"
          value={form.description}
          onChange={(e) => updateField("description", e.target.value)}
        />
      </label>

      <label className="form-field">
        <span className="form-label">Catatan Tambahan / Notulen Kerja</span>
        <textarea
          rows={3}
          className="form-control"
          placeholder="Catat kendala, revisi, link hasil, atau poin tambahan..."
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
          {saving ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Simpan Laporan"}
        </button>
      </div>
    </form>
  );
}

