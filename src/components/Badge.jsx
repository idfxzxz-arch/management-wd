const dotStyles = {
  Selesai: { dot: "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.55)]", text: "text-emerald-600 dark:text-emerald-400" },
  Approved: { dot: "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.55)]", text: "text-emerald-600 dark:text-emerald-400" },
  Disetujui: { dot: "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.55)]", text: "text-emerald-600 dark:text-emerald-400" },
  Diterima: { dot: "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.55)]", text: "text-emerald-600 dark:text-emerald-400" },
  Aktif: { dot: "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.55)]", text: "text-emerald-600 dark:text-emerald-400" },
  Tercapai: { dot: "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.55)]", text: "text-emerald-600 dark:text-emerald-400" },
  "Sangat Baik": { dot: "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.55)]", text: "text-emerald-600 dark:text-emerald-400" },
  Rendah: { dot: "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.55)]", text: "text-emerald-600 dark:text-emerald-400" },

  Proses: { dot: "bg-[#2553c5] shadow-[0_0_6px_rgba(37,83,197,0.45)]", text: "text-[#2553c5] dark:text-blue-400" },
  "Dalam Proses": { dot: "bg-[#2553c5] shadow-[0_0_6px_rgba(37,83,197,0.45)]", text: "text-[#2553c5] dark:text-blue-400" },
  Baik: { dot: "bg-[#2553c5] shadow-[0_0_6px_rgba(37,83,197,0.45)]", text: "text-[#2553c5] dark:text-blue-400" },
  Terjadwal: { dot: "bg-[#2553c5] shadow-[0_0_6px_rgba(37,83,197,0.45)]", text: "text-[#2553c5] dark:text-blue-400" },
  "Kepala Divisi": { dot: "bg-[#2553c5] shadow-[0_0_6px_rgba(37,83,197,0.45)]", text: "text-[#2553c5] dark:text-blue-400" },
  "Revisi Dikirim Ulang": { dot: "bg-indigo-500 shadow-[0_0_6px_rgba(99,102,241,0.5)]", text: "text-indigo-600 dark:text-indigo-400" },

  Pending: { dot: "bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.55)]", text: "text-amber-600 dark:text-amber-400" },
  Menunggu: { dot: "bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.55)]", text: "text-amber-600 dark:text-amber-400" },
  "Menunggu Konfirmasi": { dot: "bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.55)]", text: "text-amber-600 dark:text-amber-400" },
  "Menunggu Review": { dot: "bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.55)]", text: "text-amber-600 dark:text-amber-400" },
  "Menunggu ACC": { dot: "bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.55)]", text: "text-amber-600 dark:text-amber-400" },
  "Menunggu Approval": { dot: "bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.55)]", text: "text-amber-600 dark:text-amber-400" },
  "Menunggu ACC Owner": { dot: "bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.55)]", text: "text-amber-600 dark:text-amber-400" },
  Review: { dot: "bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.55)]", text: "text-amber-600 dark:text-amber-400" },
  Sedang: { dot: "bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.55)]", text: "text-amber-600 dark:text-amber-400" },

  Revisi: { dot: "bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.6)]", text: "text-rose-600 dark:text-rose-400" },
  "Perlu Evaluasi": { dot: "bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.6)]", text: "text-rose-600 dark:text-rose-400" },
  Terlambat: { dot: "bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.6)]", text: "text-rose-600 dark:text-rose-400" },
  "Tidak Tercapai": { dot: "bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.6)]", text: "text-rose-600 dark:text-rose-400" },
  "Perlu Perhatian": { dot: "bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.6)]", text: "text-rose-600 dark:text-rose-400" },
  "Butuh Monitoring": { dot: "bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.6)]", text: "text-rose-600 dark:text-rose-400" },
  Nonaktif: { dot: "bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.6)]", text: "text-rose-600 dark:text-rose-400" },
  Tinggi: { dot: "bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.6)]", text: "text-rose-600 dark:text-rose-400" },

  Draft: { dot: "bg-slate-400", text: "text-slate-500 dark:text-slate-400" },
  "Belum Mulai": { dot: "bg-slate-400", text: "text-slate-500 dark:text-slate-400" },
  "Belum Dikumpulkan": { dot: "bg-slate-400", text: "text-slate-500 dark:text-slate-400" },
  Staff: { dot: "bg-slate-400", text: "text-slate-600 dark:text-slate-300" },

  Pendampingan: { dot: "bg-cyan-500 shadow-[0_0_6px_rgba(6,182,212,0.5)]", text: "text-cyan-600 dark:text-cyan-400" },
  Magang: { dot: "bg-cyan-500 shadow-[0_0_6px_rgba(6,182,212,0.5)]", text: "text-cyan-600 dark:text-cyan-400" },
  Owner: { dot: "bg-purple-500 shadow-[0_0_6px_rgba(168,85,247,0.5)]", text: "text-purple-600 dark:text-purple-400" },
  "Wakil Owner": { dot: "bg-indigo-500 shadow-[0_0_6px_rgba(99,102,241,0.5)]", text: "text-indigo-600 dark:text-indigo-400" },
  Developer: { dot: "bg-slate-800 dark:bg-slate-300", text: "text-slate-800 dark:text-slate-200" },
  HRD: { dot: "bg-teal-500 shadow-[0_0_6px_rgba(20,184,166,0.5)]", text: "text-teal-600 dark:text-teal-400" },
};

const pulseStatuses = ["Terlambat", "Tinggi", "Perlu Perhatian", "Revisi", "Perlu Evaluasi"];

export default function Badge({ children }) {
  const isPulse = pulseStatuses.includes(children);
  const style = dotStyles[children] || { dot: "bg-slate-400", text: "text-slate-600 dark:text-slate-300" };

  return (
    <span
      className={`status-pill-text inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${style.text}`}
    >
      {isPulse ? (
        <span className="relative flex h-2 w-2 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
        </span>
      ) : (
        <span className={`h-2 w-2 shrink-0 rounded-full ${style.dot}`} />
      )}
      <span>{children}</span>
    </span>
  );
}
