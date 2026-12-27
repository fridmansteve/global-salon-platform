
create or replace function public.reserve_payment_attempt(
  p_booking_id uuid, p_customer_id uuid, p_idempotency_key text
)
returns table(payment_id uuid, booking_id uuid, amount_minor bigint, currency character, payment_status text, replayed boolean)
language sql security invoker set search_path = ''
as $function$
  select * from private.reserve_payment_attempt(p_booking_id,p_customer_id,p_idempotency_key);
$function$;

create or replace function public.attach_razorpay_order(
  p_payment_id uuid, p_customer_id uuid, p_provider_order_id text, p_provider_payload jsonb default '{}'::jsonb
)
returns table(payment_id uuid, provider_order_id text, payment_status text)
language sql security invoker set search_path = ''
as $function$
  select * from private.attach_razorpay_order(p_payment_id,p_customer_id,p_provider_order_id,p_provider_payload);
$function$;

revoke all on function public.reserve_payment_attempt(uuid,uuid,text) from public, anon, authenticated;
revoke all on function public.attach_razorpay_order(uuid,uuid,text,jsonb) from public, anon, authenticated;
grant execute on function public.reserve_payment_attempt(uuid,uuid,text) to service_role;
grant execute on function public.attach_razorpay_order(uuid,uuid,text,jsonb) to service_role;
