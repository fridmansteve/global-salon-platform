import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import {
  createBooking,
  createRazorpayOrder,
  verifyRazorpayCheckout,
  type CreateBookingInput,
  type CreatedBooking,
  type VerifiedCheckout,
} from "@deaol/backend/checkout";
import { openNativeRazorpayCheckout } from "./nativeRazorpay";

export type StartCustomerCheckoutInput = Omit<CreateBookingInput, "idempotencyKey"> & {
  bookingIdempotencyKey: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
};

export type StartCustomerCheckoutResult = {
  booking: CreatedBooking;
  verification: VerifiedCheckout;
};

/**
 * Runs the customer-initiated booking -> order -> native checkout -> server
 * verification sequence. Call only from an explicit Pay button after a native
 * development/production build is installed. A booking hold is created here,
 * never when the customer merely opens the payment screen.
 */
export async function startCustomerCheckout(
  input: StartCustomerCheckoutInput,
): Promise<StartCustomerCheckoutResult> {
  const booking = await createBooking({
    branchId: input.branchId,
    serviceIds: input.serviceIds,
    staffId: input.staffId,
    startsAt: input.startsAt,
    idempotencyKey: input.bookingIdempotencyKey,
    customerNote: input.customerNote,
  });

  const paymentKeyStorage = `deaol_payment_request_key:${booking.booking_id}`;
  let paymentIdempotencyKey = await SecureStore.getItemAsync(paymentKeyStorage);
  if (!paymentIdempotencyKey) {
    paymentIdempotencyKey = Crypto.randomUUID();
    await SecureStore.setItemAsync(paymentKeyStorage, paymentIdempotencyKey);
  }

  const order = await createRazorpayOrder(booking.booking_id, paymentIdempotencyKey);
  const checkout = await openNativeRazorpayCheckout({
    key: order.razorpay_key_id,
    amount: order.amount,
    currency: order.currency,
    order_id: order.razorpay_order_id,
    name: "Deaol",
    description: "Salon appointment",
    prefill: {
      name: input.customerName,
      email: input.customerEmail,
      contact: input.customerPhone,
    },
    theme: { color: "#E9C6B2" },
  });

  if (checkout.razorpay_order_id !== order.razorpay_order_id) {
    throw new Error("Payment response does not match the order created for this booking.");
  }

  const verification = await verifyRazorpayCheckout({
    paymentId: checkout.razorpay_payment_id,
    orderId: checkout.razorpay_order_id,
    signature: checkout.razorpay_signature,
  });

  if (verification.booking_id !== booking.booking_id || verification.booking_status !== "confirmed") {
    throw new Error("Payment is not yet confirmed for this booking. Please check your bookings before retrying.");
  }

  await SecureStore.deleteItemAsync(paymentKeyStorage);
  return { booking, verification };
}

