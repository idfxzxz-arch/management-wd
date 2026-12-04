import { Search as SearchIcon } from "lucide-react";

export function Page({ title, subtitle, children, action }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 pb-1 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <h1 className="section-title text-xl font-semibold leading-tight text-slate-900 dark:text-slate-100 sm:text-2xl">{title}</h1>
          {subtitle && <p className="mt-1.5 max-w-3xl text-xs sm:text-sm leading-6 text-slate-400 dark:text-slate-400">{subtitle}</p>}
        </div>
        {action && (
          <div className="w-full shrink-0 [&>a]:flex [&>a]:w-full [&>a]:justify-center [&>a]:rounded-xl [&>button]:w-full [&>button]:rounded-xl sm:w-auto sm:[&>a]:inline-flex sm:[&>a]:w-auto sm:[&>button]:w-auto">
            {action}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}

export function Search({ value, setValue, placeholder = "Cari data" }) {
  return (
    <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 transition focus-within:border-[var(--accent)] focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 dark:border-slate-700/70 dark:bg-slate-900/60 dark:focus-within:bg-slate-900 dark:focus-within:ring-blue-900/40 sm:px-4">
      <SearchIcon size={17} className="shrink-0 text-slate-400" />
      <input
        className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

export function FilterTabs({ tabs, active, onChange }) {
  return (
    <div className="flex items-center gap-6 overflow-x-auto border-b border-slate-100 pb-0.5 dark:border-slate-800">
      {tabs.map((tab) => {
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`relative whitespace-nowrap pb-2.5 text-xs sm:text-sm transition ${
              isActive
                ? "font-semibold text-slate-900 dark:text-slate-100"
                : "font-normal text-slate-400 hover:text-slate-600 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            {tab.label}
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[var(--accent)] dark:bg-blue-400" />
            )}
          </button>
        );
      })}
    </div>
  );
}
