import { useMemo, useState } from "react";
import Badge from "../../components/Badge";
import DataTable from "../../components/DataTable";
import { contains } from "../../utils/helpers";
import { FilterTabs, Page, Search } from "../../components/PageShell";
import { useAppData } from "../../data/AppDataProvider";
import { Building2 } from "lucide-react";

export default function Employees() {
  const { employees, divisions, divisionName, loading, error } = useAppData();
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [divisionFilter, setDivisionFilter] = useState("all");

  // Filter out Magang from Staff page (Magang is handled in /interns)
  const nonInternEmployees = useMemo(
    () => employees.filter((employee) => employee.role !== "Magang"),
    [employees]
  );

  const rows = useMemo(() => {
    return nonInternEmployees
      .filter((employee) => {
        if (roleFilter === "staff") return employee.role === "Staff";
        if (roleFilter === "head") return employee.role === "Kepala Divisi";
        if (roleFilter === "management") return ["Owner", "Wakil Owner", "Developer", "HRD"].includes(employee.role);
        return true;
      })
      .filter((employee) => {
        if (divisionFilter !== "all") {
          return String(employee.divisionId) === String(divisionFilter);
        }
        return true;
      })
      .filter((employee) => contains(Object.values(employee).join(" "), query));
  }, [nonInternEmployees, roleFilter, divisionFilter, query]);

  const staffCount = nonInternEmployees.filter((e) => e.role === "Staff").length;
  const headCount = nonInternEmployees.filter((e) => e.role === "Kepala Divisi").length;
  const managementCount = nonInternEmployees.filter((e) => ["Owner", "Wakil Owner", "Developer", "HRD"].includes(e.role)).length;

  return (
    <Page
      title="Daftar Staf & Karyawan"
      subtitle={`${rows.length} staf ditemukan across divisi (staf magang dikelola terpisah pada menu Staf Magang).`}
    >
      {loading && <div className="surface-panel p-4 text-sm text-slate-500">Memuat data staf...</div>}
      {error && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">{error}</div>}

      {/* Clean Underline Tabs & Filters (matches reference UI) */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <FilterTabs
            active={roleFilter}
            onChange={setRoleFilter}
            tabs={[
              { id: "all", label: `Semua Staf (${nonInternEmployees.length})` },
              { id: "staff", label: `Staff Tetap (${staffCount})` },
              { id: "head", label: `Kepala Divisi (${headCount})` },
              { id: "management", label: `Manajemen (${managementCount})` },
            ]}
          />

          <div className="flex items-center gap-2 shrink-0">
            <Building2 size={16} className="hidden text-slate-400 sm:block" />
            <select
              value={divisionFilter}
              onChange={(e) => setDivisionFilter(e.target.value)}
              className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs outline-none transition focus:border-[var(--accent)]"
            >
              <option value="all">Semua Divisi</option>
              {divisions.map((div) => (
                <option key={div.id} value={div.id}>
                  {div.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <Search value={query} setValue={setQuery} placeholder="Cari nama karyawan, email, jabatan, atau divisi..." />
      </div>

      {/* Employees Table */}
      <DataTable
        rows={rows}
        columns={[
          {
            key: "name",
            header: "Nama",
            render: (row) => (
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eef3ff] text-xs font-semibold text-[var(--accent)]">
                  {row.name ? row.name.charAt(0).toUpperCase() : "U"}
                </div>
                <span className="row-text-primary font-semibold text-slate-900">{row.name}</span>
              </div>
            ),
          },
          { key: "email", header: "Email" },
          { key: "position", header: "Jabatan" },
          {
            key: "divisionId",
            header: "Divisi",
            render: (row) => (
              <span className="row-text-primary font-medium text-slate-700">{divisionName(row.divisionId, row.role)}</span>
            ),
          },
          { key: "role", header: "Role", render: (row) => <Badge>{row.role}</Badge> },
          { key: "status", header: "Status", render: (row) => <Badge>{row.status}</Badge> },
          { key: "joinedAt", header: "Bergabung" },
        ]}
      />
    </Page>
  );
}
