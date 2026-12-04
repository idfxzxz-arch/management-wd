import { Bell, Building2, Check, Moon, Palette, Shield, Sun } from "lucide-react";
import { useState } from "react";
import { Page } from "../../components/PageShell";
import { useAppData } from "../../data/AppDataProvider";
import { getCurrentUser } from "../../utils/auth";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import { APP_THEMES, validTheme } from "../../utils/themes";
import { useColorMode } from "../../utils/colorMode";

export default function Settings() {
  const user = getCurrentUser();
  const { settings, loading, error, reload } = useAppData();
  const [savingKey, setSavingKey] = useState("");
  const [message, setMessage] = useState("");
  const valueByKey = Object.fromEntries(settings.map((setting) => [setting.key, setting.value]));
  const items = [
    { icon: Building2, key: "company_name", title: "Nama Perusahaan", value: valueByKey.company_name || "WD Group Company" },
    { icon: Bell, key: "notifications", title: "Notifikasi", value: valueByKey.notifications || "Email, dashboard alert, dan reminder deadline aktif" },
    { icon: Shield, key: "roles", title: "Pengaturan Role", value: valueByKey.roles || "Owner, Kepala Divisi, Staff, Magang, Wakil Owner, Developer, HRD" },
  ];
  const selectedTheme = validTheme(valueByKey.theme);

  async function saveSetting(key, value) {
    setMessage("");

    if (!isSupabaseConfigured) {
      setMessage("Koneksi data belum dikonfigurasi.");
      return;
    }

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      setMessage("Session login belum aktif. Silakan logout lalu login ulang.");
      return;
    }

    setSavingKey(key);
    const { error: upsertError } = await supabase
      .from("app_settings")
      .upsert({ setting_key: key, setting_value: value, updated_at: new Date().toISOString() }, { onConflict: "setting_key" });

    if (upsertError) {
      const isPolicyError = upsertError.message.toLowerCase().includes("row-level security");
      setMessage(isPolicyError ? "Hanya Owner atau Developer yang dapat mengubah Settings." : upsertError.message);
      setSavingKey("");
      return;
    }

    await supabase.from("activity_logs").insert({
      actor: user?.name || "User",
      division_id: "all",
      action: `mengubah setting "${key}"`,
      time: new Date().toISOString().slice(0, 16).replace("T", " "),
      severity: "info",
    });

    setSavingKey("");
    setMessage("Settings berhasil disimpan.");
    reload();
  }

  return (
    <Page title="Settings" subtitle="Pengaturan dasar aplikasi internal WD Group.">
      {loading && <div className="surface-panel p-4 text-sm text-slate-500">Memuat data...</div>}
      {error && <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">{error}</div>}
      {message && <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{message}</div>}
      <AppearancePicker />
      <ThemePicker
        selected={selectedTheme}
        saving={savingKey === "theme"}
        onSelect={(theme) => {
          document.documentElement.dataset.theme = theme;
          saveSetting("theme", theme);
        }}
      />
      <div className="grid gap-4 md:grid-cols-2">
        {items.map(({ icon: Icon, key, title, value }) => (
          <SettingCard key={key} icon={Icon} title={title} settingKey={key} value={value} savingKey={savingKey} onSave={saveSetting} />
        ))}
      </div>
    </Page>
  );
}

function AppearancePicker() {
  const [mode, setMode] = useColorMode();

  return (
    <section className="surface-panel p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-navy-50 p-3 text-navy-700 dark:bg-blue-500/15 dark:text-blue-300">
            {mode === "dark" ? <Moon size={22} /> : <Sun size={22} />}
          </div>
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-slate-100">Mode Tampilan</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Pilih tampilan Light Mode atau Dark Mode untuk kenyamanan mata Anda.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setMode("light")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition ${
              mode === "light"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <Sun size={14} /> Light
          </button>
          <button
            type="button"
            onClick={() => setMode("dark")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition ${
              mode === "dark"
                ? "bg-[var(--accent)] text-white shadow-xs"
                : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <Moon size={14} /> Dark
          </button>
        </div>
      </div>
    </section>
  );
}

function ThemePicker({ selected, saving, onSelect }) {
  return (
    <section className="surface-panel p-5 sm:p-6">
      <div className="flex items-start gap-4">
        <div className="rounded-xl bg-navy-50 p-3 text-navy-700"><Palette size={22} /></div>
        <div>
          <h2 className="font-semibold text-slate-900">Tema Warna Aplikasi</h2>
          <p className="mt-1 text-sm text-slate-500">Pilih warna utama untuk seluruh tampilan WD Management.</p>
        </div>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {APP_THEMES.map((theme) => {
          const active = selected === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              disabled={saving}
              onClick={() => onSelect(theme.id)}
              className={`relative rounded-xl border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 ${active ? "border-[var(--accent)] ring-2 ring-blue-100" : "border-slate-200"}`}
            >
              <span className="block h-12 rounded-lg" style={{ background: `linear-gradient(135deg, ${theme.color}, ${theme.soft})` }} />
              <span className="mt-3 flex items-center justify-between text-sm font-semibold text-slate-800">
                {theme.label}
                {active && <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-white"><Check size={12} /></span>}
              </span>
            </button>
          );
        })}
      </div>
      {saving && <p className="mt-3 text-sm text-slate-500">Menyimpan tema...</p>}
    </section>
  );
}

function SettingCard({ icon: Icon, title, settingKey, value, savingKey, onSave }) {
  const [draft, setDraft] = useState(value);

  return (
    <section className="rounded border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="rounded bg-navy-50 p-3 text-navy-700"><Icon size={22} /></div>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-slate-900">{title}</h2>
          <textarea className="mt-3 min-h-[88px] w-full rounded border border-slate-200 px-3 py-2 text-sm text-slate-700" value={draft} onChange={(event) => setDraft(event.target.value)} />
          <button disabled={savingKey === settingKey} onClick={() => onSave(settingKey, draft)} className="mt-3 rounded bg-navy-800 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70">
            {savingKey === settingKey ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </div>
    </section>
  );
}
