import { getMobileSupabase } from "./mobile";

export async function listActiveSalons(city?: string) {
  let query = getMobileSupabase()
    .from("salons")
    .select("id, display_name, slug, description, default_currency, salon_branches(id, name, city, locality, currency, timezone)")
    .eq("status", "active")
    .order("display_name");

  if (city?.trim()) {
    query = query.eq("salon_branches.city", city.trim());
  }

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
