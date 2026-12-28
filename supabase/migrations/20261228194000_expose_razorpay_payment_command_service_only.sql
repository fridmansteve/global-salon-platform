
create or replace function public.apply_razorpay_payment_event(
  p_event_id text, p_event_type text, p_provider_order_id text, p_provider_payment_id text,
  p_amount_minor bigint, p_currency text, p_provider_status text, p_provider_payload jsonb default '{}'::jsonb
)
returns table(applied boolean, payment_id uuid, booking_id uuid, payment_status text, booking_status public.booking_status)
language sql security invoker set search_path = ''
as $function$
  select * from private.apply_razorpay_payment_event(
    p_event_id,p_event_type,p_provider_order_id,p_provider_payment_id,
    p_amount_minor,p_currency,p_provider_status,p_provider_payload
  );
$function$;
revoke all on function public.apply_razorpay_payment_event(text,text,text,text,bigint,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.apply_razorpay_payment_event(text,text,text,text,bigint,text,text,jsonb) to service_role;
