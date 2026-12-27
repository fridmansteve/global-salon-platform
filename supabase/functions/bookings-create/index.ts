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

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return json({ error: "Request body must be valid JSON" }, 400);
  }

  const allowed = new Set(["branch_id", "service_ids", "staff_id", "starts_at", "idempotency_key", "customer_note"]);
  if (Object.keys(payload).some((key) => !allowed.has(key))) return json({ error: "Unexpected request field" }, 400);
  if (
    typeof payload.branch_id !== "string" ||
    typeof payload.staff_id !== "string" ||
    typeof payload.starts_at !== "string" ||
    typeof payload.idempotency_key !== "string" ||
    !Array.isArray(payload.service_ids) ||
    !payload.service_ids.every((id) => typeof id === "string") ||
    (payload.customer_note !== undefined && payload.customer_note !== null && typeof payload.customer_note !== "string")
  ) return json({ error: "Invalid booking request" }, 400);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const publishableKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !publishableKey) return json({ error: "Booking service is not configured" }, 503);

  const supabase = createClient(supabaseUrl, publishableKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) return json({ error: "Invalid or expired session" }, 401);

  const { data, error } = await supabase.rpc("create_booking", {
    p_branch_id: payload.branch_id,
    p_service_ids: payload.service_ids,
    p_staff_id: payload.staff_id,
    p_starts_at: payload.starts_at,
    p_idempotency_key: payload.idempotency_key,
    p_customer_note: payload.customer_note ?? null,
  });

  if (error) {
    const conflict = error.code === "23P01" || error.code === "23505";
    const clientError = error.code === "22023" || error.code === "28000" || conflict;
    return json({ error: conflict ? "That appointment slot is no longer available" : clientError ? error.message : "Could not create booking" }, conflict ? 409 : clientError ? 400 : 500);
  }

  return json({ booking: Array.isArray(data) ? data[0] : data });
});
