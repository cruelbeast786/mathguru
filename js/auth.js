
import { supabase } from "./supabase.js";

// Login with email and password
export async function login(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    throw error;
  }

  // Fetch the user's profile
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, username, role, status")
    .eq("id", data.user.id)
    .single();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    throw new Error("User profile not found.");
  }

  if (profile.status !== "active") {
    await supabase.auth.signOut();
    throw new Error("Your account is blocked. Contact the administrator.");
  }

  return profile;
}

// Logout
export async function logout() {
  const { error } = await supabase.auth.signOut();

  if (error) throw error;
}
