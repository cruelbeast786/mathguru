
import { supabase } from "./supabase.js";

export async function loadUsers() {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, username, role, status, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data;
}
