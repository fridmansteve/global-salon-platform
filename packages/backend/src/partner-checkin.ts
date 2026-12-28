import { getMobileSupabase } from "./mobile";
import { requestCustomerPhoneOtp, signOutCustomer, verifyCustomerPhoneOtp } from "./customer-auth";
import {
  verifyBookingCheckin,
  verifyPartnerCheckinQrPayload,
  type VerifyBookingCheckinResult,
} from "./catalog";

export type PartnerSalonMembership = {
  salon_id: string;
  role: "owner" | "manager" | "staff";
  salon_name: string;
};

export type PartnerCheckinBooking = {
  id: string;
  salon_id: string;
  branch_id: string;
  staff_id: string | null;
  status: "confirmed" | "in_progress";
  starts_at: string;
  ends_at: string;
  service_started_at: string | null;
};

/** Sends the shared Supabase SMS OTP; salon membership is checked after verification. */
export async function requestPartnerPhoneOtp(indianTenDigitPhone: string): Promise<void> {
  await requestCustomerPhoneOtp(indianTenDigitPhone);
}

/** Verifies SMS OTP and refuses access unless the account has an active salon membership. */
export async function verifyPartnerPhoneOtp(indianTenDigitPhone: string, code: string): Promise<PartnerSalonMembership[]> {
  await verifyCustomerPhoneOtp(indianTenDigitPhone, code);
  const memberships = await listPartnerSalonMemberships();
  if (!memberships.length) {
    await signOutCustomer();
    throw new Error("This phone number is not linked to an active Deaol salon partner account.");
  }
  return memberships;
}

/** Returns only active salon memberships belonging to the authenticated user. */
export async function listPartnerSalonMemberships(): Promise<PartnerSalonMembership[]> {
  const client = getMobileSupabase();
  const { data: authData, error: authError } = await client.auth.getUser();
  if (authError) throw new Error(authError.message);
  if (!authData.user) throw new Error("Sign in with your partner account first.");

  const { data: memberships, error } = await client
    .from("salon_members")
    .select("salon_id,role,is_active")
    .eq("user_id", authData.user.id)
    .eq("is_active", true);
  if (error) throw new Error(error.message);

  const active = (memberships ?? []).filter((m) =>
    m.role === "owner" || m.role === "manager" || m.role === "staff"
  );
  if (!active.length) return [];

  const salonIds = [...new Set(active.map((m) => m.salon_id))];
  const { data: salons, error: salonsError } = await client
    .from("salons")
    .select("id,display_name")
    .in("id", salonIds);
  if (salonsError) throw new Error(salonsError.message);

  const names = new Map((salons ?? []).map((salon) => [salon.id, salon.display_name]));
  return active.map((membership) => ({
    salon_id: membership.salon_id,
    role: membership.role as PartnerSalonMembership["role"],
    salon_name: names.get(membership.salon_id) ?? "Salon",
  }));
}

/** Lists check-in eligible bookings visible to the authenticated salon member. */
export async function listPartnerCheckinBookings(salonId: string): Promise<PartnerCheckinBooking[]> {
  if (!salonId) throw new Error("Choose a salon before loading bookings.");
  const { data, error } = await getMobileSupabase()
    .from("bookings")
    .select("id,salon_id,branch_id,staff_id,status,starts_at,ends_at,service_started_at")
    .eq("salon_id", salonId)
    .in("status", ["confirmed", "in_progress"])
    .order("starts_at", { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: row.id,
    salon_id: row.salon_id,
    branch_id: row.branch_id,
    staff_id: row.staff_id,
    status: row.status as PartnerCheckinBooking["status"],
    starts_at: row.starts_at,
    ends_at: row.ends_at,
    service_started_at: row.service_started_at,
  }));
}

/** Loads the authoritative booking state after check-in; service_started_at is the timer source. */
export async function getPartnerCheckinBooking(bookingId: string): Promise<PartnerCheckinBooking | null> {
  if (!bookingId) throw new Error("A booking ID is required.");
  const memberships = await listPartnerSalonMemberships();
  if (!memberships.length) throw new Error("An active salon partner membership is required.");

  const { data, error } = await getMobileSupabase()
    .from("bookings")
    .select("id,salon_id,branch_id,staff_id,status,starts_at,ends_at,service_started_at")
    .eq("id", bookingId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;

  if (!memberships.some((membership) => membership.salon_id === data.salon_id)) {
    throw new Error("This booking does not belong to one of your salons.");
  }
  if (data.status !== "confirmed" && data.status !== "in_progress") return null;

  return {
    id: data.id,
    salon_id: data.salon_id,
    branch_id: data.branch_id,
    staff_id: data.staff_id,
    status: data.status,
    starts_at: data.starts_at,
    ends_at: data.ends_at,
    service_started_at: data.service_started_at,
  };
}

/** Verifies a four-digit customer OTP; the database enforces salon membership. */
export async function verifyPartnerCheckinOtp(input: { bookingId: string; code: string }): Promise<VerifyBookingCheckinResult> {
  return verifyBookingCheckin(input);
}

/** Verifies the JSON QR payload from the customer's booking pass. */
export async function verifyPartnerCheckinQr(rawPayload: string): Promise<Omit<VerifyBookingCheckinResult, "attempts_remaining">> {
  return verifyPartnerCheckinQrPayload(rawPayload);
}
