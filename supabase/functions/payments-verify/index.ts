import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json" },
});
async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message)));
  return Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
}
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ error: "Authentication required" }, 401);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  if (Object.keys(body).some((k) => !["razorpay_payment_id", "razorpay_order_id", "razorpay_signature"].includes(k)) ||
      typeof body.razorpay_payment_id !== "string" ||
      typeof body.razorpay_order_id !== "string" ||
      typeof body.razorpay_signature !== "string" ||
      body.razorpay_payment_id.length > 128 || body.razorpay_order_id.length > 128 ||
      !/^[a-f0-9]{64}$/i.test(body.razorpay_signature)) {
    return json({ error: "Invalid payment verification request" }, 400);
  }
  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const keyId = Deno.env.get("RAZORPAY_KEY_ID");
  const keySecret = Deno.env.get("RAZORPAY_KEY_SECRET");
  if (!url || !anon || !service || !keyId || !keySecret) return json({ error: "Payment service is not configured" }, 503);

  const authClient = createClient(url, anon, { global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false } });
  const { data: auth, error: authError } = await authClient.auth.getUser();
  if (authError || !auth.user) return json({ error: "Invalid or expired session" }, 401);
  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: payment, error: paymentError } = await admin.from("payments")
    .select("id,booking_id,provider_order_id,amount_minor,currency,status")
    .eq("provider_order_id", body.razorpay_order_id)
    .eq("customer_id", auth.user.id).eq("provider", "razorpay").maybeSingle();
  if (paymentError || !payment) return json({ error: "Payment order not found" }, 404);

  const expected = await hmacHex(keySecret, payment.provider_order_id + "|" + body.razorpay_payment_id);
  if (!safeEqual(expected.toLowerCase(), body.razorpay_signature.toLowerCase()))
    return json({ error: "Payment signature verification failed" }, 400);

  const apiResponse = await fetch("https://api.razorpay.com/v1/payments/" +
    encodeURIComponent(body.razorpay_payment_id), {
      headers: { Authorization: "Basic " + btoa(keyId + ":" + keySecret) },
    });
  const providerPayment = await apiResponse.json().catch(() => null);
  if (!apiResponse.ok || !providerPayment) return json({ error: "Could not verify payment status with Razorpay" }, 502);
  if (providerPayment.order_id !== payment.provider_order_id ||
      providerPayment.amount !== Number(payment.amount_minor) ||
      providerPayment.currency !== payment.currency.trim()) {
    return json({ error: "Razorpay payment details do not match this booking" }, 409);
  }
  const state = providerPayment.status;
  if (!["captured", "authorized", "failed"].includes(state))
    return json({ error: "Payment is not in a final verifiable state", status: state }, 409);

  const { data: applied, error: applyError } = await admin.rpc("apply_razorpay_payment_event", {
    p_event_id: "checkout:" + body.razorpay_payment_id,
    p_event_type: "checkout.signature_verified",
    p_provider_order_id: payment.provider_order_id,
    p_provider_payment_id: body.razorpay_payment_id,
    p_amount_minor: providerPayment.amount,
    p_currency: providerPayment.currency,
    p_provider_status: state,
    p_provider_payload: { status: state, method: providerPayment.method ?? null, verified_via: "checkout_and_api" },
  });
  if (applyError) {
    console.error("Payment state application failed", applyError.code);
    return json({ error: "Payment was verified but booking status could not be updated. Contact support." }, 500);
  }
  const result = Array.isArray(applied) ? applied[0] : applied;
  return json({ verified: true, payment_status: result?.payment_status,
    booking_id: result?.booking_id, booking_status: result?.booking_status });
});