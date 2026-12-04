import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Lock, Mail, Moon, Sun } from "lucide-react";
import { dashboardPath, getCurrentUser, login } from "../../utils/auth";
import AuthLayout from "../../layouts/AuthLayout";
import { useColorMode } from "../../utils/colorMode";

export default function Login() {
  const navigate = useNavigate();
  const current = getCurrentUser();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [colorMode, , toggleColorMode] = useColorMode();

  if (current) return <Navigate to={dashboardPath(current.role)} replace />;

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const user = await login(form.email, form.password);
      if (!user) {
        setError("Email atau password tidak sesuai.");
        return;
      }
      navigate(user.mustChangePassword ? "/set-password" : dashboardPath(user.role), { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="grid min-h-screen bg-[#eef2fc] lg:grid-cols-[1.05fr_0.95fr]">
        <section className="login-hero relative flex min-h-[42vh] items-center overflow-hidden p-6 text-white sm:p-8 lg:min-h-screen lg:p-14">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -left-16 bottom-0 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="relative z-10 max-w-2xl">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-white p-1.5 shadow-lg shadow-blue-950/20 sm:h-20 sm:w-20">
                <img className="h-full w-full object-contain" src="/wd-group-logo.jpeg" alt="Logo WD Group" />
              </div>
              <div>
                <p className="text-lg font-semibold tracking-tight">WD Group Company</p>
                <p className="text-sm text-white/80">Internal Management</p>
              </div>
            </div>
            <div className="mt-7 inline-flex rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-white ring-1 ring-white/20 backdrop-blur-sm">
              Internal Workspace System
            </div>
            <h1 className="mt-6 max-w-2xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              WD Group Internal Management System
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/85 sm:text-base">
              Sistem untuk mengelola divisi, staf, jobdesk, approval, notulen, laporan, SOP, dokumen, dan aktivitas internal berdasarkan role user.
            </p>
          </div>
        </section>
        <section className="app-bg relative flex items-center justify-center p-4 sm:p-8">
          <button
            type="button"
            onClick={toggleColorMode}
            title={colorMode === "dark" ? "Aktifkan Light Mode" : "Aktifkan Dark Mode"}
            aria-label={colorMode === "dark" ? "Aktifkan Light Mode" : "Aktifkan Dark Mode"}
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/80 bg-white/90 text-slate-600 shadow-xs transition hover:text-[var(--accent)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-amber-300"
          >
            {colorMode === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-white/80 bg-white p-6 shadow-[0_24px_60px_-15px_rgba(15,35,95,0.12)] dark:border-slate-800 dark:bg-[#151e31] sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="h-12 w-12 overflow-hidden rounded-xl border border-slate-100 bg-white p-1 shadow-xs">
                <img className="h-full w-full object-contain" src="/wd-group-logo.jpeg" alt="Logo WD Group" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">WD Group Company</p>
                <p className="text-xs text-slate-400">Internal Management</p>
              </div>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Login</h2>
            <p className="mt-1.5 text-sm text-slate-400">Masuk menggunakan email pribadi yang sudah dibuat di Supabase Authentication.</p>
            {error && <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">{error}</div>}
            <label className="mt-6 block text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Email</label>
            <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 transition focus-within:border-[var(--accent)] focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 dark:border-slate-700 dark:bg-slate-900/70 dark:focus-within:bg-slate-900 dark:focus-within:ring-blue-900/40">
              <Mail size={18} className="text-slate-400" />
              <input className="w-full bg-transparent text-sm text-slate-900 outline-none dark:text-slate-100" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            </div>
            <label className="mt-4 block text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Password</label>
            <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 transition focus-within:border-[var(--accent)] focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 dark:border-slate-700 dark:bg-slate-900/70 dark:focus-within:bg-slate-900 dark:focus-within:ring-blue-900/40">
              <Lock size={18} className="text-slate-400" />
              <input type="password" className="w-full bg-transparent text-sm text-slate-900 outline-none dark:text-slate-100" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
            </div>
            <button disabled={loading} className="mt-6 w-full rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-6px_var(--accent-shadow)] transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-70">
              {loading ? "Memeriksa akun..." : "Masuk Dashboard"}
            </button>
          </form>
        </section>
      </div>
    </AuthLayout>
  );
}
