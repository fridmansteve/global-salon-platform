create or replace function private.attach_razorpay_order(
  p_payment_id uuid,
  p_customer_id uuid,
  p_provider_order_id text,
  p_provider_payload jsonb default '{}'::jsonb
)
returns table(payment_id uuid, provider_order_id text, payment_status text)
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $function$
declare
  v_payment public.payments%rowtype;
  v_booking public.bookings%rowtype;
begin
  if p_payment_id is null or p_customer_id is null
     or p_provider_order_id is null or length(trim(p_provider_order_id)) = 0
     or length(p_provider_order_id) > 128 then
    raise exception 'Valid payment and provider order details are required' using errcode = '22023';
  end if;

  select * into v_payment
  from public.payments p
  where p.id = p_payment_id and p.customer_id = p_customer_id
  for update;

  if not found then raise exception 'Payment not found' using errcode = 'P0002'; end if;
  if v_payment.provider <> 'razorpay' then
    raise exception 'Unsupported payment provider' using errcode = '22023';
  end if;

  if v_payment.provider_order_id is not null then
    if v_payment.provider_order_id <> p_provider_order_id then
      raise exception 'A different provider order is already attached' using errcode = '23505';
    end if;
    return query select v_payment.id, v_payment.provider_order_id, v_payment.status;
    return;
  end if;

  select * into v_booking from public.bookings b
  where b.id = v_payment.booking_id and b.customer_id = p_customer_id
  for update;

  if not found or v_booking.status <> 'pending_payment'
     or v_booking.hold_expires_at is null or v_booking.hold_expires_at <= now() then
    raise exception 'Booking payment hold is no longer active' using errcode = '22023';
  end if;

  update public.payments
  set provider_order_id = p_provider_order_id,
      provider_payload = coalesce(provider_payload, '{}'::jsonb) || coalesce(p_provider_payload, '{}'::jsonb),
      updated_at = now()
  where id = p_payment_id
  returning id, payments.provider_order_id, payments.status
  into payment_id, provider_order_id, payment_status;

  return next;
end;
$function$;

revoke all on function private.attach_razorpay_order(uuid, uuid, text, jsonb) from public, anon, authenticated;
grant execute on function private.attach_razorpay_order(uuid, uuid, text, jsonb) to service_role;
