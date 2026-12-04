import { X } from "lucide-react";

const sizeClass = {
  sm: "sm:max-w-lg",
  md: "sm:max-w-xl",
  lg: "sm:max-w-2xl",
};

export default function Modal({ open, title, children, onClose, size = "md" }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div
        className={`max-h-[92vh] w-full overflow-hidden rounded-t-2xl border border-slate-100 bg-white shadow-[0_24px_60px_-15px_rgba(15,23,42,0.2)] dark:border-slate-700/70 dark:bg-[#151e31] ${
          sizeClass[size] || sizeClass.md
        } sm:rounded-2xl`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-5 py-4 dark:border-slate-700/70 dark:bg-[#151e31] sm:px-6">
          <h2 className="min-w-0 truncate text-base font-semibold text-slate-900 dark:text-slate-100 sm:text-lg">{title}</h2>
          <button
            className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            onClick={onClose}
            aria-label="Tutup modal"
          >
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[calc(92vh-62px)] overflow-y-auto bg-slate-50/40 p-5 dark:bg-[#111827]/70 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
