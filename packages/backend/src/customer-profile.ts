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
    .upsert(
      {
        id: authData.user.id,
        username,
        phone_e164: authData.user.phone ?? null,
      },
      { onConflict: "id" },
    )
    .select("username")
    .single();

  if (error?.code === "23505") {
    throw new Error("That username is already taken. Try another one.");
  }
  if (error) throw new Error(error.message);
  return data.username as string;
}

/**
 * Loads the signed-in customer's own profile row. Returns null when the
 * authenticated user has not completed profile creation yet.
 */
export async function loadCustomerProfile() {
  const supabase = getMobileSupabase();
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError) throw new Error(authError.message);
  if (!authData.user) throw new Error("Sign in to load your Deaol profile.");

  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, username, phone_e164, avatar_path, preferred_locale, preferred_currency, created_at, updated_at")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}


/**
 * Persists the customer's display name on their own profile row.
 * Other personal/business fields remain local until their schema and
 * validation rules are introduced in a separate migration.
 */
export async function updateCustomerDisplayName(rawName: string): Promise<string> {
  const displayName = rawName.trim();
  if (displayName.length < 2 || displayName.length > 80) {
    throw new Error("Name must be between 2 and 80 characters.");
  }

  const supabase = getMobileSupabase();
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: authData.user.id,
        display_name: displayName,
        phone_e164: authData.user.phone ?? null,
      },
      { onConflict: "id" },
    )
    .select("display_name")
    .single();

  if (error) throw new Error(error.message);
  return data.display_name ?? displayName;
}
