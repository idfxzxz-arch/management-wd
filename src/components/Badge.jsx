const styles = {
  Selesai: "bg-emerald-50 text-emerald-700 ring-emerald-300/80 border-emerald-200",
  Approved: "bg-emerald-50 text-emerald-700 ring-emerald-300/80 border-emerald-200",
  Diterima: "bg-emerald-50 text-emerald-700 ring-emerald-300/80 border-emerald-200",
  Aktif: "bg-emerald-50 text-emerald-700 ring-emerald-300/80 border-emerald-200",
  "Sangat Baik": "bg-emerald-50 text-emerald-700 ring-emerald-300/80 border-emerald-200",
  Proses: "bg-blue-50 text-blue-700 ring-blue-300/80 border-blue-200",
  Baik: "bg-blue-50 text-blue-700 ring-blue-300/80 border-blue-200",
  Terjadwal: "bg-blue-50 text-blue-700 ring-blue-300/80 border-blue-200",
  Pending: "bg-amber-50 text-amber-700 ring-amber-300/80 border-amber-200",
  Menunggu: "bg-amber-50 text-amber-700 ring-amber-300/80 border-amber-200",
  "Menunggu Konfirmasi": "bg-amber-50 text-amber-700 ring-amber-300/80 border-amber-200",
  "Menunggu Review": "bg-amber-50 text-amber-700 ring-amber-300/80 border-amber-200",
  "Menunggu Approval": "bg-amber-50 text-amber-700 ring-amber-300/80 border-amber-200",
  Draft: "bg-slate-100 text-slate-700 ring-slate-300/80 border-slate-200",
  Review: "bg-amber-50 text-amber-700 ring-amber-300/80 border-amber-200",
  Revisi: "bg-rose-50 text-rose-700 ring-rose-300/80 border-rose-200",
  "Belum Mulai": "bg-slate-100 text-slate-600 ring-slate-300/80 border-slate-200",
  "Belum Dikumpulkan": "bg-slate-100 text-slate-600 ring-slate-300/80 border-slate-200",
  Terlambat: "bg-rose-100 text-rose-800 ring-rose-300 border-rose-300 shadow-sm shadow-rose-500/10",
  "Revisi Dikirim Ulang": "bg-indigo-50 text-indigo-700 ring-indigo-300/80 border-indigo-200",
  "Perlu Perhatian": "bg-rose-50 text-rose-700 ring-rose-300/80 border-rose-200",
  "Butuh Monitoring": "bg-rose-50 text-rose-700 ring-rose-300/80 border-rose-200",
  Pendampingan: "bg-cyan-50 text-cyan-700 ring-cyan-300/80 border-cyan-200",
  Nonaktif: "bg-rose-50 text-rose-700 ring-rose-300/80 border-rose-200",
  Tinggi: "bg-rose-50 text-rose-700 ring-rose-300/80 border-rose-200",
  Sedang: "bg-amber-50 text-amber-700 ring-amber-300/80 border-amber-200",
  Rendah: "bg-emerald-50 text-emerald-700 ring-emerald-300/80 border-emerald-200",
  Owner: "bg-purple-50 text-purple-700 ring-purple-300/80 border-purple-200",
  "Kepala Divisi": "bg-blue-50 text-blue-700 ring-blue-300/80 border-blue-200",
  "Wakil Owner": "bg-indigo-50 text-indigo-700 ring-indigo-300/80 border-indigo-200",
  Developer: "bg-slate-900 text-white ring-slate-700 border-slate-700",
  HRD: "bg-teal-50 text-teal-700 ring-teal-300/80 border-teal-200",
  Staff: "bg-slate-100 text-slate-700 ring-slate-300/80 border-slate-200",
  Magang: "bg-cyan-50 text-cyan-700 ring-cyan-300/80 border-cyan-200",
};

const pulseStatuses = ["Terlambat", "Tinggi", "Perlu Perhatian", "Revisi"];

export default function Badge({ children }) {
  const isPulse = pulseStatuses.includes(children);
  const style = styles[children] || "bg-slate-100 text-slate-700 ring-slate-300/80 border-slate-200";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 border transition-all ${style}`}
    >
      {isPulse && (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
        </span>
      )}
      {children}
    </span>
  );
}
