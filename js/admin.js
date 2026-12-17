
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

export async function createUser(userData) {
  const { data, error } = await supabase.functions.invoke(
    "create-user",
    {
      body: userData
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  return data;
}

export async function updateUserRole(userId, role) {
  const { data, error } = await supabase.functions.invoke(
    "update-user-role",
    {
      body: {
        userId,
        role
      }
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  return data;
}

export async function updateUserStatus(userId, status) {
  const { data, error } = await supabase.functions.invoke(
    "update-user-status",
    {
      body: {
        userId,
        status
      }
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  return data;
}
