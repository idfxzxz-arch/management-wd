import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

function joinClass(...classes) {
  return classes.filter(Boolean).join(" ");
}

const wrapKeys = ["description", "content", "discussion", "decision", "followUp", "done", "blockers", "next", "note", "action"];

export default function DataTable({
  columns,
  rows,
  empty = "Data tidak ditemukan",
  minWidth = "920px",
  pageSize = 10,
}) {
  const [page, setPage] = useState(1);
  const [activeRowKey, setActiveRowKey] = useState(null);

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));

  useEffect(() => {
    if (page > totalPages) {
      setPage(1);
    }
  }, [page, totalPages]);

  const startIndex = (page - 1) * pageSize;
  const visibleRows = rows.slice(startIndex, startIndex + pageSize);
  const showFrom = rows.length === 0 ? 0 : startIndex + 1;
  const showTo = Math.min(startIndex + pageSize, rows.length);

  function handleRowClick(event, rowKey) {
    if (event.target.closest("a, button, input, select, textarea")) return;
    setActiveRowKey((prev) => (prev === rowKey ? null : rowKey));
  }

  return (
    <div className="space-y-3">
      {/* Mobile Card List */}
      <div className="grid gap-3 md:hidden">
        {visibleRows.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-400 dark:border-slate-700 dark:bg-[#151e31]">
            {empty}
          </div>
        )}
        {visibleRows.map((row, index) => {
          const rowKey = row.id ?? startIndex + index;
          const isActive = activeRowKey === rowKey;
          return (
            <article
              key={rowKey}
              onClick={(event) => handleRowClick(event, rowKey)}
              className={`rounded-2xl border p-4 transition-all duration-200 ${
                isActive
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white shadow-[0_14px_28px_-8px_var(--accent-shadow)]"
                  : "border-slate-100 bg-white shadow-[0_4px_18px_-4px_rgba(15,23,42,0.05)] hover:border-blue-200 dark:border-slate-800 dark:bg-[#151e31] dark:hover:border-blue-500/40"
              }`}
            >
              <div className="space-y-2.5">
                {columns.map((column) => {
                  const value = column.render ? column.render(row) : row[column.key];

                  return (
                    <div
                      key={column.key}
                      className={`rounded-xl p-2.5 text-sm sm:grid sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-3 sm:bg-transparent sm:p-0 ${
                        isActive ? "bg-white/10" : "bg-slate-50/70 dark:bg-slate-900/50"
                      }`}
                    >
                      <p
                        className={`mb-1 text-[11px] font-medium uppercase tracking-wide sm:mb-0 sm:text-xs ${
                          isActive ? "text-white/75" : "text-slate-400"
                        }`}
                      >
                        {column.header}
                      </p>
                      <div className={`min-w-0 break-words leading-6 ${isActive ? "text-white" : "text-slate-700 dark:text-slate-200"}`}>
                        {value || "-"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>

      {/* Desktop Floating Row Table (matches reference UI) */}
      <div className="table-scroll hidden overflow-x-auto pb-3 md:block">
        <table style={{ minWidth }} className="w-full border-separate border-spacing-x-0 border-spacing-y-2.5 text-sm">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  style={{ width: column.width }}
                  className={joinClass(
                    "whitespace-nowrap px-4 pb-2 pt-1 text-left text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-400",
                    "first:pl-5 last:pr-5",
                    column.headerClassName
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.length === 0 && (
              <tr>
                <td
                  className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-12 text-center text-sm text-slate-400 dark:border-slate-700 dark:bg-[#151e31]"
                  colSpan={columns.length}
                >
                  {empty}
                </td>
              </tr>
            )}
            {visibleRows.map((row, index) => {
              const rowKey = row.id ?? startIndex + index;
              const isActive = activeRowKey === rowKey;
              return (
                <tr
                  key={rowKey}
                  onClick={(event) => handleRowClick(event, rowKey)}
                  className={joinClass("floating-row cursor-pointer", isActive && "is-active")}
                >
                  {columns.map((column) => {
                    const shouldWrap = column.wrap || wrapKeys.includes(column.key);

                    return (
                      <td
                        key={column.key}
                        className={joinClass(
                          "px-4 py-3.5 align-middle text-[13px] text-slate-600 first:pl-5 last:pr-5",
                          shouldWrap ? "min-w-[190px] whitespace-normal leading-6" : "whitespace-nowrap",
                          column.cellClassName
                        )}
                      >
                        <div className={joinClass(shouldWrap && "max-w-md", column.contentClassName)}>
                          {column.render ? column.render(row) : row[column.key]}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Minimalist Footer & Pagination */}
      <div className="flex flex-col gap-3 pt-1 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <span className="font-medium">
          {rows.length === 0
            ? "Showing 0 of 0"
            : `Showing ${String(showFrom).padStart(2, "0")}-${String(showTo).padStart(2, "0")} of ${rows.length}`}
        </span>
        {totalPages > 1 ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Halaman sebelumnya"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-transparent"
            >
              <ChevronLeft size={15} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .map((p, idx, arr) => (
                <span key={p} className="inline-flex items-center gap-1.5">
                  {idx > 0 && arr[idx - 1] !== p - 1 && <span className="px-1 text-slate-300">...</span>}
                  <button
                    type="button"
                    onClick={() => setPage(p)}
                    className={`flex h-7 min-w-[28px] items-center justify-center rounded-lg px-1.5 text-xs transition ${
                      page === p
                        ? "font-semibold text-[var(--accent)] bg-[#eef3ff] dark:bg-blue-500/20 dark:text-blue-300"
                        : "font-normal text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    }`}
                  >
                    {p}
                  </button>
                </span>
              ))}
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Halaman berikutnya"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-transparent"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        ) : (
          <span className="font-medium text-slate-400">WD Group Internal Management</span>
        )}
      </div>
    </div>
  );
}
