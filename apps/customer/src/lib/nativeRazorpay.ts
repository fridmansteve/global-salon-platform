import RazorpayCheckout from "react-native-razorpay";

export type NativeRazorpayResult = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

export type NativeRazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: { color: string };
};

/**
 * Opens the native Razorpay checkout for a server-created order.
 * The key is the public Key ID; never pass the API secret to this function.
 * The returned signature must be verified by the backend before showing success.
 */
export async function openNativeRazorpayCheckout(
  options: NativeRazorpayOptions,
): Promise<NativeRazorpayResult> {
  if (!options.key || !options.order_id || !Number.isSafeInteger(options.amount) || options.amount <= 0) {
    throw new Error("Secure checkout options are incomplete.");
  }
  const result = await RazorpayCheckout.open({
    ...options,
    amount: String(options.amount),
  });
  if (
    !result?.razorpay_payment_id ||
    !result?.razorpay_order_id ||
    !result?.razorpay_signature
  ) {
    throw new Error("Razorpay returned incomplete payment confirmation details.");
  }
  return result as NativeRazorpayResult;
}
