import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.89.0";

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json" },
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
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const webhookSecret = Deno.env.get("RAZORPAY_WEBHOOK_SECRET");
  const url = Deno.env.get("SUPABASE_URL");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const keyId = Deno.env.get("RAZORPAY_KEY_ID");
  const keySecret = Deno.env.get("RAZORPAY_KEY_SECRET");
  if (!webhookSecret || !url || !service || !keyId || !keySecret)
    return json({ error: "Webhook service is not configured" }, 503);

  const rawBody = await req.text();
  const signature = req.headers.get("X-Razorpay-Signature") ?? "";
  const expected = await hmacHex(webhookSecret, rawBody);
  if (!safeEqual(expected.toLowerCase(), signature.toLowerCase()))
    return json({ error: "Invalid webhook signature" }, 401);

  let event: Record<string, any>;
  try { event = JSON.parse(rawBody); } catch { return json({ error: "Invalid webhook JSON" }, 400); }
  const eventId = req.headers.get("x-razorpay-event-id");
  const eventType = event.event;
  if (!eventId || !["payment.authorized", "payment.captured", "payment.failed", "order.paid"].includes(eventType))
    return json({ received: true, ignored: true });
  const entity = event.payload?.payment?.entity;
  const orderEntity = event.payload?.order?.entity;
  const paymentId = entity?.id;
  const orderId = entity?.order_id ?? orderEntity?.id;
  if (typeof paymentId !== "string" || typeof orderId !== "string")
    return json({ error: "Webhook payment or order reference missing" }, 400);

  const apiResponse = await fetch("https://api.razorpay.com/v1/payments/" + encodeURIComponent(paymentId), {
    headers: { Authorization: "Basic " + btoa(keyId + ":" + keySecret) },
  });
  const providerPayment = await apiResponse.json().catch(() => null);
  if (!apiResponse.ok || !providerPayment) return json({ error: "Could not reconcile payment with Razorpay API" }, 502);
  if (providerPayment.order_id !== orderId) return json({ error: "Payment order mismatch" }, 409);
  const state = providerPayment.status;
  if (!["captured", "authorized", "failed"].includes(state))
    return json({ received: true, ignored: true, status: state });

  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await admin.rpc("apply_razorpay_payment_event", {
    p_event_id: eventId,
    p_event_type: eventType,
    p_provider_order_id: orderId,
    p_provider_payment_id: paymentId,
    p_amount_minor: providerPayment.amount,
    p_currency: providerPayment.currency,
    p_provider_status: state,
    p_provider_payload: { status: state, method: providerPayment.method ?? null, webhook_event: eventType },
  });
  if (error) {
    console.error("Webhook payment processing failed", error.code);
    return json({ error: "Payment event could not be processed" }, 500);
  }
  return json({ received: true, processed: true });
});