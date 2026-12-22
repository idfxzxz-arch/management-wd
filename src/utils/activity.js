import { supabase, isSupabaseConfigured } from "../lib/supabase";

export function logActivity({ actor = "User", divisionId = "all", action, severity = "info" }) {
  if (!isSupabaseConfigured || !action) return;
  void supabase
    .from("activity_logs")
    .insert({
      actor,
      division_id: divisionId || "all",
      action,
      time: new Date().toISOString().slice(0, 16).replace("T", " "),
      severity,
    })
    .then(() => {}, () => {});
}
