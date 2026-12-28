import { getMobileSupabase } from "./mobile";

export async function saveCustomerUsername(rawUsername: string): Promise<string> {
  const username = rawUsername.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,24}$/.test(username)) {
    throw new Error("Username must be 3–24 characters using letters, numbers, or underscores.");
  }

  const supabase = getMobileSupabase();
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const { data, error } = await supabase
    .from("profiles")
    .upsert({ id: authData.user.id, username }, { onConflict: "id" })
    .select("username")
    .single();

  if (error?.code === "23505") {
    throw new Error("That username is already taken. Try another one.");
  }
  if (error) throw new Error(error.message);
  return data.username as string;
}
