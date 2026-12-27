import { getMobileSupabase } from "./mobile";

export async function listActiveSalons() {
  const { data, error } = await getMobileSupabase()
    .from("salons")
    .select("id, display_name, slug, description, default_currency")
    .eq("status", "active")
    .order("display_name");

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listActiveBranches(salonIds: string[], city?: string) {
  if (salonIds.length === 0) return [];

  let query = getMobileSupabase()
    .from("salon_branches")
    .select("id, salon_id, name, city, locality, currency, timezone, latitude, longitude")
    .in("salon_id", salonIds)
    .eq("is_active", true)
    .order("name");

  if (city?.trim()) query = query.ilike("city", city.trim());

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listActiveServices(salonId: string) {
  const { data, error } = await getMobileSupabase()
    .from("salon_services")
    .select("id, salon_id, category_id, name, description, duration_minutes, price_minor, currency")
    .eq("salon_id", salonId)
    .eq("is_active", true)
    .order("name");

  if (error) throw new Error(error.message);
  return data ?? [];
}
