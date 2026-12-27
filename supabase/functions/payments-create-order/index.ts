import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ error: "Authentication required" }, 401);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Request body must be valid JSON" }, 400);
  }
  if (Object.keys(body).some((key) => !["booking_id", "idempotency_key"].includes(key))) {
    return json({ error: "Unexpected request field" }, 400);
  }
  if (
    typeof body.booking_id !== "string" ||
    typeof body.idempotency_key !== "string" ||
    body.idempotency_key.length < 16 ||
    body.idempotency_key.length > 128
  ) return json({ error: "Invalid payment request" }, 400);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const razorpayKeyId = Deno.env.get("RAZORPAY_KEY_ID");
  const razorpayKeySecret = Deno.env.get("RAZORPAY_KEY_SECRET");
  if (!url || !anonKey || !serviceKey || !razorpayKeyId || !razorpayKeySecret) {
    return json({ error: "Payment service is not configured" }, 503);
  }

  const authClient = createClient(url, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser();
  if (authError || !authData.user) return json({ error: "Invalid or expired session" }, 401);

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: reservation, error: reserveError } = await admin.rpc("reserve_payment_attempt", {
    p_booking_id: body.booking_id,
    p_customer_id: authData.user.id,
    p_idempotency_key: body.idempotency_key,
  });
  if (reserveError) {
    const conflict = reserveError.code === "23505";
    return json({ error: conflict ? "A payment attempt already exists" : reserveError.message }, conflict ? 409 : 400);
  }
  const payment = Array.isArray(reservation) ? reservation[0] : reservation;
  if (!payment?.payment_id || !payment.amount_minor || !payment.currency) {
    return json({ error: "Could not reserve payment attempt" }, 500);
  }

  // A replay with an already-created order returns the same order instead of creating another.
  const { data: existing, error: lookupError } = await admin
    .from("payments")
    .select("provider_order_id")
    .eq("id", payment.payment_id)
    .eq("customer_id", authData.user.id)
    .maybeSingle();
  if (lookupError) return json({ error: "Could not load payment attempt" }, 500);
  if (existing?.provider_order_id) {
    return json({
      payment_id: payment.payment_id,
      razorpay_order_id: existing.provider_order_id,
      razorpay_key_id: razorpayKeyId,
      amount: payment.amount_minor,
      currency: payment.currency,
    });
  }

  const amount = Number(payment.amount_minor);
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return json({ error: "Invalid booking amount" }, 400);
  }

  const basic = btoa(`${razorpayKeyId}:${razorpayKeySecret}`);
  const orderResponse = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount,
      currency: payment.currency.trim(),
      receipt: payment.payment_id,
      notes: { payment_id: payment.payment_id, booking_id: payment.booking_id },
    }),
  });

  const orderData = await orderResponse.json().catch(() => null);
  if (!orderResponse.ok || typeof orderData?.id !== "string") {
    console.error("Razorpay order creation failed", orderResponse.status);
    return json({ error: "Could not create payment order. Retry using the same idempotency key." }, 502);
  }

  const { data: attached, error: attachError } = await admin.rpc("attach_razorpay_order", {
    p_payment_id: payment.payment_id,
    p_customer_id: authData.user.id,
    p_provider_order_id: orderData.id,
    p_provider_payload: { order_status: orderData.status ?? "created" },
  });
  if (attachError) {
    console.error("Could not attach Razorpay order", attachError.code);
    return json({ error: "Payment order was created but could not be safely attached. Contact support before retrying." }, 502);
  }

  return json({
    payment_id: payment.payment_id,
    razorpay_order_id: orderData.id,
    razorpay_key_id: razorpayKeyId,
    amount,
    currency: payment.currency,
  });
});
