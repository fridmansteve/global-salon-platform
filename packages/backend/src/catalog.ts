import { getMobileSupabase } from "./mobile";

export type SalonDiscoveryFilters = {
  query?: string;
  city?: string;
  locality?: string;
  page?: number;
  pageSize?: number;
};

export type BranchAvailabilitySlot = {
  staff_id: string;
  starts_at: string;
  ends_at: string;
  duration_minutes: number;
  timezone: string;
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

export async function listActiveServiceCategories() {
  const { data, error } = await getMobileSupabase()
    .from("service_categories")
    .select("id, name, slug, sort_order")
    .eq("is_active", true)
    .order("sort_order")
    .order("name");

  if (error) throw new Error(error.message);
  return data ?? [];
}

/**
 * Returns bookable 15-minute start times in the branch's local timezone.
 * Pass staffId to constrain results to one stylist; omit it to discover
 * availability across all qualified active/bookable stylists.
 *
 * Availability is a read-time snapshot only. create_booking revalidates the
 * requested time atomically and remains the source of truth.
 */
export async function getBranchAvailability(input: {
  branchId: string;
  serviceIds: string[];
  localDate: string;
  staffId?: string;
}): Promise<BranchAvailabilitySlot[]> {
  if (!input.branchId) throw new Error("A branch is required.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.localDate)) {
    throw new Error("localDate must use YYYY-MM-DD.");
  }
  if (input.serviceIds.length < 1 || input.serviceIds.length > 10) {
    throw new Error("Select between 1 and 10 services.");
  }
  if (new Set(input.serviceIds).size !== input.serviceIds.length) {
    throw new Error("Service IDs must be unique.");
  }

  const { data, error } = await getMobileSupabase().rpc("get_branch_availability", {
    p_branch_id: input.branchId,
    p_service_ids: input.serviceIds,
    p_local_date: input.localDate,
    p_staff_id: input.staffId ?? null,
  });

  if (error) throw new Error(error.message);
  return (data ?? []) as BranchAvailabilitySlot[];
}

export type CancelBookingResult = {
  booking_id: string;
  booking_status: "cancelled";
  cancelled_at: string;
  cancelled_by_user_id: string;
  replayed: boolean;
};

/**
 * Cancels an eligible booking through the authenticated database command.
 * The database verifies customer ownership or salon owner/manager membership,
 * enforces the status/time rules, and writes the audit event atomically.
 */
export async function cancelBooking(input: {
  bookingId: string;
  reason?: string;
}): Promise<CancelBookingResult> {
  if (!input.bookingId) throw new Error("A booking ID is required.");
  if (input.reason && input.reason.trim().length > 500) {
    throw new Error("Cancellation reason must be 500 characters or fewer.");
  }

  const { data, error } = await getMobileSupabase().rpc("cancel_booking", {
    p_booking_id: input.bookingId,
    p_reason: input.reason?.trim() || null,
  });

  if (error) throw new Error(error.message);
  const result = Array.isArray(data) ? data[0] : data;
  if (!result) throw new Error("The cancellation command returned no result.");
  return result as CancelBookingResult;
}

export type IssueBookingCheckinCodeResult = {
  booking_id: string;
  checkin_code: string;
  checkin_qr_token: string;
  expires_at: string;
};

export type VerifyBookingCheckinResult = {
  booking_id: string;
  booking_status: "confirmed" | "in_progress";
  service_started_at: string | null;
  attempts_remaining: number;
};

/**
 * Issues a short-lived check-in code to the authenticated booking customer.
 * The raw code is returned once; only a salted digest is stored in Postgres.
 * A replacement can be requested after the 30-second reissue cooldown.
 */
export async function issueBookingCheckinCode(
  bookingId: string,
): Promise<IssueBookingCheckinCodeResult> {
  if (!bookingId) throw new Error("A booking ID is required.");
  const { data, error } = await getMobileSupabase().rpc("issue_booking_checkin_code", {
    p_booking_id: bookingId,
  });
  if (error) throw new Error(error.message);
  const result = Array.isArray(data) ? data[0] : data;
  if (!result) throw new Error("The check-in code command returned no result.");
  return result as IssueBookingCheckinCodeResult;
}

/**
 * Verifies a customer code for an active member of the booking's salon.
 * Successful verification atomically moves the booking to in_progress and
 * records service_started_at, which the customer app can use as its timer base.
 */
export async function verifyBookingCheckin(input: {
  bookingId: string;
  code: string;
}): Promise<VerifyBookingCheckinResult> {
  if (!input.bookingId) throw new Error("A booking ID is required.");
  if (!/^\d{4}$/.test(input.code)) throw new Error("Enter the four-digit check-in code.");
  const { data, error } = await getMobileSupabase().rpc("verify_booking_checkin", {
    p_booking_id: input.bookingId,
    p_code: input.code,
  });
  if (error) throw new Error(error.message);
  const result = Array.isArray(data) ? data[0] : data;
  if (!result) throw new Error("The check-in verification returned no result.");
  return result as VerifyBookingCheckinResult;
}

/**
 * Parses the customer booking-pass QR payload and verifies its one-time token
 * through the authenticated partner RPC. The QR content is untrusted input;
 * the database validates salon membership, booking status, expiry and token.
 */
export async function verifyPartnerCheckinQrPayload(rawPayload: string): Promise<Omit<VerifyBookingCheckinResult, "attempts_remaining">> {
  if (!rawPayload || rawPayload.length > 2048) throw new Error("Invalid QR check-in payload.");
  let parsed: unknown;
  try { parsed = JSON.parse(rawPayload); } catch { throw new Error("This is not a valid Deaol booking QR code."); }
  if (!parsed || typeof parsed !== "object") throw new Error("This is not a valid Deaol booking QR code.");
  const payload = parsed as Record<string, unknown>;
  if (payload.v !== 1 || typeof payload.booking_id !== "string" || typeof payload.token !== "string") throw new Error("Unsupported booking QR format.");
  return verifyBookingCheckinQr({ bookingId: payload.booking_id, qrToken: payload.token });
}

/** Verifies the one-time QR token for an active member of the booking's salon. */
export async function verifyBookingCheckinQr(input: {
  bookingId: string;
  qrToken: string;
}): Promise<Omit<VerifyBookingCheckinResult, "attempts_remaining">> {
  if (!input.bookingId) throw new Error("A booking ID is required.");
  if (!/^[a-f0-9]{64}$/.test(input.qrToken)) throw new Error("Invalid QR check-in credential.");
  const { data, error } = await getMobileSupabase().rpc("verify_booking_checkin_qr", {
    p_booking_id: input.bookingId,
    p_qr_token: input.qrToken,
  });
  if (error) throw new Error(error.message);
  const result = Array.isArray(data) ? data[0] : data;
  if (!result) throw new Error("The QR check-in verification returned no result.");
  return result as Omit<VerifyBookingCheckinResult, "attempts_remaining">;
}

/**
 * Loads the public customer-facing salon profile by its stable URL slug.
 * All related records are fetched through the caller's publishable client and
 * remain subject to the project's public-read RLS policies.
 */
export async function getSalonDetails(slug: string) {
  const normalizedIdentifier = slug.trim().toLowerCase();
  if (!normalizedIdentifier) throw new Error("A salon ID or slug is required.");

  const supabase = getMobileSupabase();
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(normalizedIdentifier);
  let salonQuery = supabase
    .from("salons")
    .select("id, display_name, slug, description, default_currency, country_code")
    .eq("status", "active");
  salonQuery = isUuid
    ? salonQuery.eq("id", normalizedIdentifier)
    : salonQuery.eq("slug", normalizedIdentifier);
  const { data: salon, error: salonError } = await salonQuery.maybeSingle();

  if (salonError) throw new Error(salonError.message);
  if (!salon) return null;

  const [
    branchesResult,
    servicesResult,
    staffResult,
    reviewsResult,
    reviewCountResult,
  ] = await Promise.all([
    supabase
      .from("salon_branches")
      .select("id, salon_id, name, slug, address_line_1, address_line_2, locality, city, region, postal_code, country_code, timezone, currency, latitude, longitude")
      .eq("salon_id", salon.id)
      .eq("is_active", true)
      .order("city")
      .order("name"),
    supabase
      .from("salon_services")
      .select("id, salon_id, category_id, name, description, duration_minutes, price_minor, currency, category:service_categories(id, name, slug, sort_order)")
      .eq("salon_id", salon.id)
      .eq("is_active", true)
      .order("name"),
    supabase
      .from("salon_staff")
      .select("id, salon_id, display_name, bio, avatar_path, is_bookable")
      .eq("salon_id", salon.id)
      .eq("is_active", true)
      .eq("is_bookable", true)
      .order("display_name"),
    supabase
      .from("reviews")
      .select("id, rating, body, created_at")
      .eq("salon_id", salon.id)
      .eq("moderation_status", "published")
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("reviews")
      .select("id", { count: "exact", head: true })
      .eq("salon_id", salon.id)
      .eq("moderation_status", "published"),
  ]);

  for (const result of [branchesResult, servicesResult, staffResult, reviewsResult, reviewCountResult]) {
    if (result.error) throw new Error(result.error.message);
  }

  const branchIds = (branchesResult.data ?? []).map((branch) => branch.id);
  const staffIds = (staffResult.data ?? []).map((member) => member.id);

  const [hoursResult, staffServicesResult] = await Promise.all([
    supabase
      .from("branch_business_hours")
      .select("id, branch_id, weekday, opens_at, closes_at, is_closed")
      .in("branch_id", branchIds)
      .order("weekday"),
    supabase
      .from("staff_services")
      .select("staff_id, service_id")
      .in("staff_id", staffIds),
  ]);

  if (hoursResult.error) throw new Error(hoursResult.error.message);
  if (staffServicesResult.error) throw new Error(staffServicesResult.error.message);

  const hoursByBranch = new Map<string, typeof hoursResult.data>();
  for (const hours of hoursResult.data ?? []) {
    const current = hoursByBranch.get(hours.branch_id) ?? [];
    current.push(hours);
    hoursByBranch.set(hours.branch_id, current);
  }

  const serviceIdsByStaff = new Map<string, string[]>();
  for (const assignment of staffServicesResult.data ?? []) {
    const current = serviceIdsByStaff.get(assignment.staff_id) ?? [];
    current.push(assignment.service_id);
    serviceIdsByStaff.set(assignment.staff_id, current);
  }

  return {
    salon,
    branches: (branchesResult.data ?? []).map((branch) => ({
      ...branch,
      businessHours: hoursByBranch.get(branch.id) ?? [],
    })),
    services: servicesResult.data ?? [],
    staff: (staffResult.data ?? []).map((member) => ({
      ...member,
      serviceIds: serviceIdsByStaff.get(member.id) ?? [],
    })),
    reviews: reviewsResult.data ?? [],
    reviewCount: reviewCountResult.count ?? 0,
  };
}


/** Loads only the signed-in customer's saved salon IDs. */
export async function listCustomerFavoriteSalonIds(): Promise<string[]> {
  const { data, error } = await getMobileSupabase()
    .from("customer_favorites")
    .select("salon_id")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => row.salon_id);
}

/** Adds or removes a favorite through the authenticated database command. */
export async function setCustomerFavorite(input: {
  salonId: string;
  isFavorite: boolean;
}): Promise<void> {
  if (!input.salonId) throw new Error("A salon is required.");
  const { error } = await getMobileSupabase().rpc("set_customer_favorite", {
    p_salon_id: input.salonId,
    p_is_favorite: input.isFavorite,
  });
  if (error) throw new Error(error.message);
}


export type CustomerBookingRecord = {
  id: string;
  status: string;
  starts_at: string;
  ends_at: string;
  service_started_at: string | null;
  timezone: string;
  currency: string;
  subtotal_minor: number;
  discount_minor: number;
  tax_minor: number;
  total_minor: number;
  hold_expires_at: string | null;
  cancelled_at: string | null;
  cancellation_reason: string | null;
  salon: { id: string; display_name: string } | null;
  branch: { id: string; name: string; locality: string | null; city: string; timezone: string } | null;
  stylist: { id: string; display_name: string } | null;
  items: Array<{ id: string; service_name_snapshot: string; duration_minutes: number; unit_price_minor: number; quantity: number; currency: string }>;
  payment_status: string | null;
};

/**
 * Lists the authenticated customer's real bookings. Every query uses the
 * caller's Supabase session and remains protected by row-level security.
 * Related data is fetched in bounded batches rather than trusting client state.
 */
export async function listCustomerBookings(): Promise<CustomerBookingRecord[]> {
  const supabase = getMobileSupabase();
  const { data: bookings, error } = await supabase
    .from("bookings")
    .select("*")
    .order("starts_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);
  // The hosted schema includes service_started_at; the checked-in generated
  // Supabase type snapshot predates that migration, so narrow the row shape here.
  const rows = (bookings ?? []) as unknown as Array<{
    id: string; salon_id: string; branch_id: string; staff_id: string | null; status: string;
    starts_at: string; ends_at: string; service_started_at: string | null; timezone: string;
    currency: string; subtotal_minor: number | string; discount_minor: number | string;
    tax_minor: number | string; total_minor: number | string; hold_expires_at: string | null;
    cancelled_at: string | null; cancellation_reason: string | null;
  }>;
  if (rows.length === 0) return [];

  const salonIds = [...new Set(rows.map((row) => row.salon_id))];
  const branchIds = [...new Set(rows.map((row) => row.branch_id))];
  const staffIds = [...new Set(rows.map((row) => row.staff_id).filter((id): id is string => Boolean(id)))];
  const bookingIds = rows.map((row) => row.id);

  const [salonsResult, branchesResult, staffResult, itemsResult, paymentsResult] = await Promise.all([
    supabase.from("salons").select("id, display_name").in("id", salonIds),
    supabase.from("salon_branches").select("id, name, locality, city, timezone").in("id", branchIds),
    staffIds.length ? supabase.from("salon_staff").select("id, display_name").in("id", staffIds) : Promise.resolve({ data: [], error: null }),
    supabase.from("booking_items").select("id, booking_id, service_name_snapshot, duration_minutes, unit_price_minor, quantity, currency").in("booking_id", bookingIds),
    supabase.from("payments").select("booking_id, status, created_at").in("booking_id", bookingIds).order("created_at", { ascending: false }),
  ]);
  for (const result of [salonsResult, branchesResult, staffResult, itemsResult, paymentsResult]) {
    if (result.error) throw new Error(result.error.message);
  }

  const salons = new Map((salonsResult.data ?? []).map((row) => [row.id, row]));
  const branches = new Map((branchesResult.data ?? []).map((row) => [row.id, row]));
  const staff = new Map((staffResult.data ?? []).map((row) => [row.id, row]));
  const items = new Map<string, NonNullable<typeof itemsResult.data>>();
  for (const item of itemsResult.data ?? []) {
    const current = items.get(item.booking_id) ?? [];
    current.push(item);
    items.set(item.booking_id, current);
  }
  const paymentStatuses = new Map<string, string>();
  for (const payment of paymentsResult.data ?? []) {
    if (!paymentStatuses.has(payment.booking_id)) paymentStatuses.set(payment.booking_id, payment.status);
  }

  return rows.map((row) => ({
    ...row,
    subtotal_minor: Number(row.subtotal_minor),
    discount_minor: Number(row.discount_minor),
    tax_minor: Number(row.tax_minor),
    total_minor: Number(row.total_minor),
    salon: salons.get(row.salon_id) ?? null,
    branch: branches.get(row.branch_id) ?? null,
    stylist: row.staff_id ? staff.get(row.staff_id) ?? null : null,
    items: (items.get(row.id) ?? []).map((item) => ({
      ...item,
      unit_price_minor: Number(item.unit_price_minor),
    })),
    payment_status: paymentStatuses.get(row.id) ?? null,
  }));
}


export type CustomerAddress = {
  id: string;
  label: string;
  formatted_address: string;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country_code: string;
  latitude: number | null;
  longitude: number | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
};

/** Lists the signed-in customer's saved addresses. RLS limits rows to their owner. */
export async function listCustomerAddresses(): Promise<CustomerAddress[]> {
  const { data, error } = await getMobileSupabase()
    .from("customer_addresses")
    .select("id, label, formatted_address, city, state, postal_code, country_code, latitude, longitude, is_default, created_at, updated_at")
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as CustomerAddress[];
}

/** Creates a saved address for the authenticated customer. */
export async function createCustomerAddress(input: {
  label: string;
  formattedAddress: string;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
}): Promise<CustomerAddress> {
  const label = input.label.trim();
  const formattedAddress = input.formattedAddress.trim();
  if (label.length < 1 || label.length > 60) throw new Error("Address label must be 1–60 characters.");
  if (formattedAddress.length < 5 || formattedAddress.length > 500) throw new Error("Enter an address between 5 and 500 characters.");
  const { data, error } = await getMobileSupabase()
    .from("customer_addresses")
    .insert({
      label,
      formatted_address: formattedAddress,
      city: input.city?.trim() || null,
      state: input.state?.trim() || null,
      postal_code: input.postalCode?.trim() || null,
      country_code: "IN",
    })
    .select("id, label, formatted_address, city, state, postal_code, country_code, latitude, longitude, is_default, created_at, updated_at")
    .single();
  if (error) throw new Error(error.message);
  return data as CustomerAddress;
}

/** Sets one of the caller's own saved addresses as the default. */
export async function setCustomerDefaultAddress(addressId: string): Promise<void> {
  if (!addressId) throw new Error("An address is required.");
  const { error } = await getMobileSupabase().rpc("set_customer_default_address", {
    p_address_id: addressId,
  });
  if (error) throw new Error(error.message);
}

/** Deletes one of the caller's own saved addresses. */
export async function deleteCustomerAddress(addressId: string): Promise<void> {
  if (!addressId) throw new Error("An address is required.");
  const { error } = await getMobileSupabase()
    .from("customer_addresses")
    .delete()
    .eq("id", addressId);
  if (error) throw new Error(error.message);
}
