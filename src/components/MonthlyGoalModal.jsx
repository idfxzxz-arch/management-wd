import { useState } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { logActivity } from "../utils/activity";
import {
  GOAL_STATUS_OPTIONS,
  formatMonthLabel,
  isTargetOwner,
  monthKeyFromDate,
  shiftMonthKey,
} from "../utils/targetAccess";

export default function MonthlyGoalModal({
  goal = null,
  defaultMonth = "",
  user,
  employees = [],
  allowedEmails = [],
  onSaved,
  onCancel,
}) {
  const isManagement =
    isTargetOwner(user) || user?.role === "Wakil Owner" || user?.role === "Developer";
  const isEditing = Boolean(goal?.id);
  const initialMonth = goal?.month || defaultMonth || monthKeyFromDate(new Date());
  const nextMonthKey = shiftMonthKey(initialMonth, 1);

  const selectableEmployees = (employees || []).filter(
    (emp) => emp.status === "Aktif" && allowedEmails.includes(String(emp.email || "").toLowerCase())
  );

  const [form, setForm] = useState({
    month: initialMonth,
    scope: goal?.scope || "personal",
    employeeId: goal?.employeeId || user?.employeeId || selectableEmployees[0]?.id || "",
    title: goal?.title || "",
    targetMetric: goal?.targetMetric || "",
    description: goal?.description || "",
    progress: goal?.progress ?? 0,
    status: goal?.status || "Aktif",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  function updateField(key, value) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "progress") {
        const num = Math.min(100, Math.max(0, Number(value) || 0));
        next.progress = num;
        if (num >= 100) next.status = "Tercapai";
        else if (num > 0 && prev.status === "Aktif") next.status = "Dalam Proses";
      }
      if (key === "status" && value === "Tercapai") {
        next.progress = 100;
      }
      return next;
    });
  }

  async function submit(event) {
    event.preventDefault();
    setMessage("");

    if (!isSupabaseConfigured) {
      setMessage("Koneksi data belum dikonfigurasi.");
      return;
    }

    if (!form.title.trim() || !/^\d{4}-\d{2}$/.test(form.month)) {
      setMessage("Bulan dan judul goal wajib diisi.");
      return;
    }

    const isTeam = form.scope === "team";
    const resolvedEmployee = isTeam
      ? null
      : selectableEmployees.find((emp) => String(emp.id) === String(form.employeeId)) ||
        employees.find((emp) => String(emp.id) === String(user?.employeeId));

    if (!isTeam && !resolvedEmployee?.id) {
      setMessage("Profil karyawan akun ini belum terhubung. Pilih cakupan Tim atau hubungi admin.");
      return;
    }

    const divisionId = isTeam
      ? "all"
      : resolvedEmployee.divisionId && resolvedEmployee.divisionId !== "all"
        ? resolvedEmployee.divisionId
        : user?.divisionId || "all";

    const payload = {
      month: form.month,
      title: form.title.trim(),
      target_metric: form.targetMetric.trim(),
      description: form.description.trim(),
      scope: form.scope,
      employee_id: isTeam ? null : Number(resolvedEmployee.id),
      division_id: divisionId,
      progress: Math.min(100, Math.max(0, Number(form.progress) || 0)),
      status: form.status,
      updated_at: new Date().toISOString(),
    };

    setSaving(true);
    const actorName = user?.name || "User";
    const query = isEditing
      ? supabase.from("monthly_goals").update(payload).eq("id", goal.id)
      : supabase.from("monthly_goals").insert({
          ...payload,
          created_by_email: (user?.email || "").toLowerCase(),
          created_by_name: actorName,
        });

    const { error } = await query;
    if (error) {
      const missingTable =
        /monthly_goals/i.test(error.message) &&
        /(does not exist|schema cache|not found)/i.test(error.message);
      setMessage(
        missingTable
          ? "Tabel monthly_goals belum tersedia di Supabase. Jalankan migration 20261227033000_add_monthly_goals.sql terlebih dahulu."
          : error.message
      );
      setSaving(false);
      return;
    }

    logActivity({
      actor: actorName,
      divisionId,
      action: `${isEditing ? "memperbarui" : "menambahkan"} goal akhir bulan "${form.title.trim()}" (${formatMonthLabel(form.month)})`,
      severity: "info",
    });

    setSaving(false);
    onSaved(
      isEditing
        ? `Goal "${form.title.trim()}" berhasil diperbarui.`
        : `Goal akhir bulan "${form.title.trim()}" untuk ${formatMonthLabel(form.month)} berhasil ditambahkan.`,
      form.month
    );
  }

  return (
    <form className="form-grid" onSubmit={submit}>
      {message && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-200">
          {message}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="form-field">
          <div className="flex items-center justify-between gap-2">
            <span className="form-label">Bulan Goal</span>
            {!isEditing && form.month !== nextMonthKey && (
              <button
                type="button"
                onClick={() => updateField("month", nextMonthKey)}
                className="text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-300"
              >
                Pakai {formatMonthLabel(nextMonthKey)}
              </button>
            )}
          </div>
          <input
            type="month"
            className="form-control"
            value={form.month}
            onChange={(e) => updateField("month", e.target.value)}
          />
        </label>

        <label className="form-field">
          <span className="form-label">Cakupan Goal</span>
          <select
            className="form-control"
            value={form.scope}
            onChange={(e) => updateField("scope", e.target.value)}
          >
            <option value="personal">Personal (Per Individu)</option>
            <option value="team">Tim (Semua Anggota)</option>
          </select>
        </label>
      </div>

      {form.scope === "personal" && isManagement && selectableEmployees.length > 0 && (
        <label className="form-field">
          <span className="form-label">PIC Goal</span>
          <select
            className="form-control"
            value={form.employeeId}
            onChange={(e) => updateField("employeeId", e.target.value)}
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
        <span className="form-label">Judul Goal Akhir Bulan</span>
        <input
          className="form-control"
          placeholder="Contoh: Capai 30 konten tayang & evaluasi performa IG"
          value={form.title}
          onChange={(e) => updateField("title", e.target.value)}
        />
      </label>

      <label className="form-field">
        <span className="form-label">Target / KPI Terukur</span>
        <input
          className="form-control"
          placeholder="Contoh: 30 desain feed, 8 reels, engagement +15%"
          value={form.targetMetric}
          onChange={(e) => updateField("targetMetric", e.target.value)}
        />
      </label>

      <label className="form-field">
        <span className="form-label">Deskripsi / Rencana Pencapaian</span>
        <textarea
          rows={3}
          className="form-control"
          placeholder="Tuliskan fokus utama, milestone, atau catatan evaluasi akhir bulan..."
          value={form.description}
          onChange={(e) => updateField("description", e.target.value)}
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="form-field">
          <div className="flex items-center justify-between gap-2">
            <span className="form-label">Progres (%)</span>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{form.progress}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            className="mt-2 h-2 w-full cursor-pointer accent-indigo-600"
            value={form.progress}
            onChange={(e) => updateField("progress", e.target.value)}
          />
        </label>

        <label className="form-field">
          <span className="form-label">Status Goal</span>
          <select
            className="form-control"
            value={form.status}
            onChange={(e) => updateField("status", e.target.value)}
          >
            {GOAL_STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="form-actions flex justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            disabled={saving}
            onClick={onCancel}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Batal
          </button>
        )}
        <button disabled={saving} className="primary-action">
          {saving ? "Menyimpan..." : isEditing ? "Simpan Perubahan Goal" : "Simpan Goal"}
        </button>
      </div>
    </form>
  );
}
