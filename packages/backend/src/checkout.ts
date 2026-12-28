import { getMobileSupabase } from "./mobile";

export type CreateBookingInput = {
  branchId: string;
  serviceIds: string[];
  staffId: string;
  startsAt: string;
  idempotencyKey: string;
  customerNote?: string;
};

export type CreatedBooking = {
  booking_id: string;
  booking_status: "pending_payment";
  starts_at: string;
  ends_at: string;
  currency: string;
  subtotal_minor: number;
  total_minor: number;
  hold_expires_at: string;
  replayed: boolean;
};

export type RazorpayOrder = {
  payment_id: string;
  razorpay_order_id: string;
  razorpay_key_id: string;
  amount: number;
  currency: string;
};

export type VerifiedCheckout = {
  verified: true;
  payment_status: "captured" | "authorized" | "failed";
  booking_id: string;
  booking_status: string;
};

function unwrap<T>(data: T | null, error: { message: string } | null, fallback: string): T {
  if (error) throw new Error(error.message || fallback);
  if (data == null) throw new Error(fallback);
  return data;
}

/**
 * Creates a server-priced booking and its short payment hold.
 * Persist and reuse idempotencyKey when retrying the same user action.
 * Never send client-calculated prices or a client-selected total.
 */
export async function createBooking(input: CreateBookingInput): Promise<CreatedBooking> {
  if (!input.branchId || !input.staffId || !input.startsAt) {
    throw new Error("Choose a branch, stylist and appointment time.");
  }
  if (!input.idempotencyKey || input.idempotencyKey.length < 16 || input.idempotencyKey.length > 128) {
    throw new Error("A valid booking request key is required.");
  }
  if (input.serviceIds.length < 1 || input.serviceIds.length > 10) {
    throw new Error("Select between 1 and 10 services.");
  }
  if (new Set(input.serviceIds).size !== input.serviceIds.length) {
    throw new Error("Selected services must be unique.");
  }

  const { data, error } = await getMobileSupabase().functions.invoke("bookings-create", {
    body: {
      branch_id: input.branchId,
      service_ids: input.serviceIds,
      staff_id: input.staffId,
      starts_at: input.startsAt,
      idempotency_key: input.idempotencyKey,
      customer_note: input.customerNote?.trim() || null,
    },
  });
  const payload = unwrap<{ booking?: CreatedBooking }>(data, error, "Could not reserve this appointment.");
  if (!payload.booking?.booking_id || !payload.booking.hold_expires_at) {
    throw new Error("Booking service returned an incomplete reservation.");
  }
  return payload.booking;
}

/**
 * Requests a Razorpay order. The Edge Function derives amount and currency
 * from the booking row; the app cannot override either value. Reuse the
 * same idempotency key for retries of this payment attempt.
 */
export async function createRazorpayOrder(
  bookingId: string,
  idempotencyKey: string,
): Promise<RazorpayOrder> {
  if (!bookingId) throw new Error("A booking is required before payment.");
  if (!idempotencyKey || idempotencyKey.length < 16 || idempotencyKey.length > 128) {
    throw new Error("A valid payment request key is required.");
  }
  const { data, error } = await getMobileSupabase().functions.invoke("payments-create-order", {
    body: { booking_id: bookingId, idempotency_key: idempotencyKey },
  });
  const order = unwrap<RazorpayOrder>(data, error, "Could not start secure checkout.");
  if (
    !order.payment_id ||
    !order.razorpay_order_id ||
    !order.razorpay_key_id ||
    !Number.isSafeInteger(order.amount) ||
    order.amount <= 0 ||
    !order.currency
  ) {
    throw new Error("Payment service returned an invalid order.");
  }
  return order;
}

/**
 * Verifies the Razorpay checkout signature and fetches the payment directly
 * from Razorpay on the server before the booking can be confirmed.
 */
export async function verifyRazorpayCheckout(input: {
  paymentId: string;
  orderId: string;
  signature: string;
}): Promise<VerifiedCheckout> {
  if (!input.paymentId || !input.orderId || !/^[a-f0-9]{64}$/i.test(input.signature)) {
    throw new Error("Payment confirmation details are incomplete.");
  }
  const { data, error } = await getMobileSupabase().functions.invoke("payments-verify", {
    body: {
      razorpay_payment_id: input.paymentId,
      razorpay_order_id: input.orderId,
      razorpay_signature: input.signature,
    },
  });
  const result = unwrap<VerifiedCheckout>(data, error, "Could not verify payment.");
  if (result.verified !== true || !result.booking_id || !result.booking_status) {
    throw new Error("Payment has not been verified. Do not retry by creating a new booking.");
  }
  return result;
}
