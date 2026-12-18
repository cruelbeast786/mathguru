
import { supabase } from "./supabase.js";

// ==========================================
// USER MANAGEMENT
// ==========================================

export async function loadUsers() {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, username, role, status, created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function createUser(userData) {
  const { data, error } = await supabase.functions.invoke(
    "create-user",
    { body: userData }
  );

  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(data.error);

  return data;
}

export async function updateUserRole(userId, role) {
  const { data, error } = await supabase.functions.invoke(
    "update-user-role",
    { body: { userId, role } }
  );

  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(data.error);

  return data;
}

export async function updateUserStatus(userId, status) {
  const { data, error } = await supabase.functions.invoke(
    "update-user-status",
    { body: { userId, status } }
  );

  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(data.error);

  return data;
}

// ==========================================
// GRADE MANAGEMENT
// ==========================================

// Load all grades
export async function loadGrades() {
  const { data, error } = await supabase
    .from("grades")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return data;
}

// Add a new grade
export async function createGrade(gradeData) {
  const { data, error } = await supabase
    .from("grades")
    .insert({
      name: gradeData.name,
      curriculum: gradeData.curriculum,
      sort_order: gradeData.sort_order ?? 0,
      is_active: true
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Update a grade
export async function updateGrade(gradeId, gradeData) {
  const { data, error } = await supabase
    .from("grades")
    .update({
      name: gradeData.name,
      curriculum: gradeData.curriculum,
      sort_order: gradeData.sort_order
    })
    .eq("id", gradeId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Activate or deactivate a grade
export async function updateGradeStatus(gradeId, isActive) {
  const { data, error } = await supabase
    .from("grades")
    .update({ is_active: isActive })
    .eq("id", gradeId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Delete a grade
export async function deleteGrade(gradeId) {
  const { error } = await supabase
    .from("grades")
    .delete()
    .eq("id", gradeId);

  if (error) throw error;
  return true;
}
