import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { displayPersonName } from "./company";

const KEY = "wd_user";
let syncInFlight = null;
let lastSyncedAt = 0;
const SYNC_TTL_MS = 30_000;

export async function login(email, password) {
  if (!isSupabaseConfigured) {
    throw new Error("Koneksi data belum dikonfigurasi. Isi file .env terlebih dahulu.");
  }

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });
  if (authError) throw authError;

  if (!authData.user?.email) throw new Error("Email akun tidak ditemukan pada session login.");
  return syncCurrentUser(true);
}

export async function syncCurrentUser(force = false) {
  if (!isSupabaseConfigured) throw new Error("Koneksi data belum dikonfigurasi.");

  const cached = getCurrentUser();
  if (!force && cached && Date.now() - lastSyncedAt < SYNC_TTL_MS) {
    return cached;
  }

  if (syncInFlight) return syncInFlight;

  syncInFlight = (async () => {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const authenticatedEmail = sessionData.session?.user?.email;
      if (!authenticatedEmail) throw new Error("Session login tidak aktif.");

      const { data: user, error } = await supabase
        .from("app_users")
        .select("*")
        .eq("email", authenticatedEmail)
        .maybeSingle();
      if (error) throw error;
      if (!user) throw new Error("Profil role akun tidak ditemukan.");
      if (user.status !== "Aktif") {
        await supabase.auth.signOut();
        localStorage.removeItem(KEY);
        throw new Error("Akun Anda sedang nonaktif. Hubungi Owner atau Wakil Owner.");
      }

      let employeeId = user.employee_id;
      if (!employeeId) {
        const { data: employee } = await supabase.from("employees").select("id").eq("email", user.email).maybeSingle();
        employeeId = employee?.id || null;
      }
      const normalizedUser = {
        id: user.id,
        name: displayPersonName(user.name, user.role),
        email: user.email,
        role: user.role,
        divisionId: user.division_id,
        employeeId,
        status: user.status,
        mustChangePassword: Boolean(user.must_change_password),
        passwordSetAt: user.password_set_at,
      };
      localStorage.setItem(KEY, JSON.stringify(normalizedUser));
      lastSyncedAt = Date.now();
      return normalizedUser;
    } finally {
      syncInFlight = null;
    }
  })();

  return syncInFlight;
}

export function logout() {
  lastSyncedAt = 0;
  syncInFlight = null;
  localStorage.removeItem(KEY);
  if (isSupabaseConfigured) {
    supabase.auth.signOut();
  }
}

export function getCurrentUser() {
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    const user = JSON.parse(raw);
    return { ...user, name: displayPersonName(user.name, user.role) };
  } catch {
    logout();
    return null;
  }
}

export function dashboardPath(role) {
  if (role === "Owner") return "/owner";
  if (role === "Kepala Divisi") return "/head";
  if (role === "Wakil Owner") return "/admin";
  if (role === "Developer") return "/developer";
  if (role === "HRD") return "/hrd";
  return "/staff";
}
