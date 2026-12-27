import { getMobileSupabase } from "./mobile";

export type SalonDiscoveryFilters = {
  query?: string;
  city?: string;
  locality?: string;
  page?: number;
  pageSize?: number;
};

function normalizeText(value: string | undefined): string | undefined {
  const normalized = value?.trim().replace(/[%,_]/g, "");
  return normalized || undefined;
}

function normalizePagination(page = 1, pageSize = 20) {
  if (!Number.isInteger(page) || page < 1) {
    throw new Error("page must be a positive integer.");
  }
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 50) {
    throw new Error("pageSize must be an integer between 1 and 50.");
  }
  return { from: (page - 1) * pageSize, to: page * pageSize - 1 };
}

/**
 * Customer-facing salon discovery.
 * Only active salons are returned; city/locality filters are matched against
 * active branches so a multi-branch salon appears when any branch matches.
 */
export async function listSalonDiscovery(filters: SalonDiscoveryFilters = {}) {
  const queryText = normalizeText(filters.query);
  const city = normalizeText(filters.city);
  const locality = normalizeText(filters.locality);
  const { from, to } = normalizePagination(filters.page, filters.pageSize);

  const supabase = getMobileSupabase();
  let matchingSalonIds: string[] | undefined;

  if (city || locality) {
    let branchesQuery = supabase
      .from("salon_branches")
      .select("salon_id")
      .eq("is_active", true);

    if (city) branchesQuery = branchesQuery.ilike("city", `%${city}%`);
    if (locality) branchesQuery = branchesQuery.ilike("locality", `%${locality}%`);

    const { data: branches, error: branchesError } = await branchesQuery;
    if (branchesError) throw new Error(branchesError.message);

    matchingSalonIds = [...new Set((branches ?? []).map((branch) => branch.salon_id))];
    if (matchingSalonIds.length === 0) {
      return { items: [], total: 0, page: filters.page ?? 1, pageSize: filters.pageSize ?? 20 };
    }
  }

  let salonsQuery = supabase
    .from("salons")
    .select("id, display_name, slug, description, default_currency", { count: "exact" })
    .eq("status", "active")
    .order("display_name");

  if (queryText) salonsQuery = salonsQuery.ilike("display_name", `%${queryText}%`);
  if (matchingSalonIds) salonsQuery = salonsQuery.in("id", matchingSalonIds);

  const { data, error, count } = await salonsQuery.range(from, to);
  if (error) throw new Error(error.message);

  return {
    items: data ?? [],
    total: count ?? 0,
    page: filters.page ?? 1,
    pageSize: filters.pageSize ?? 20,
  };
}

export async function listActiveSalons() {
  const { data, error } = await getMobileSupabase()
    .from("salons")
    .select("id, display_name, slug, description, default_currency")
    .eq("status", "active")
    .order("display_name");

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listActiveBranches(salonIds: string[], city?: string, locality?: string) {
  if (salonIds.length === 0) return [];

  let query = getMobileSupabase()
    .from("salon_branches")
    .select("id, salon_id, name, city, locality, currency, timezone, latitude, longitude")
    .in("salon_id", salonIds)
    .eq("is_active", true)
    .order("name");

  const cityFilter = normalizeText(city);
  const localityFilter = normalizeText(locality);
  if (cityFilter) query = query.ilike("city", `%${cityFilter}%`);
  if (localityFilter) query = query.ilike("locality", `%${localityFilter}%`);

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
