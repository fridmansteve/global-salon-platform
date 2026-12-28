create or replace function private.reserve_payment_attempt(
  p_booking_id uuid, p_customer_id uuid, p_idempotency_key text
)
returns table(payment_id uuid,booking_id uuid,amount_minor bigint,currency character(3),payment_status text,replayed boolean)
language plpgsql security definer set search_path=pg_catalog,public,private
as $$
declare v_booking public.bookings%rowtype; v_payment public.payments%rowtype; v_payment_id uuid;
begin
  if p_booking_id is null or p_customer_id is null then raise exception 'Booking and customer are required' using errcode='22023'; end if;
  if p_idempotency_key is null or length(p_idempotency_key)<16 or length(p_idempotency_key)>128 then raise exception 'A valid idempotency key is required' using errcode='22023'; end if;
  select * into v_booking from public.bookings b where b.id=p_booking_id and b.customer_id=p_customer_id for update;
  if not found then raise exception 'Booking not found' using errcode='P0002'; end if;
  if v_booking.status<>'pending_payment' or v_booking.hold_expires_at is null or v_booking.hold_expires_at<=now() then raise exception 'Booking payment hold is no longer active' using errcode='22023'; end if;
  select * into v_payment from public.payments p where p.idempotency_key=p_idempotency_key;
  if found then
    if v_payment.booking_id<>p_booking_id or v_payment.customer_id<>p_customer_id or v_payment.amount_minor<>v_booking.total_minor or v_payment.currency<>v_booking.currency then
      raise exception 'Payment idempotency key was used for a different request' using errcode='22023';
    end if;
    return query select v_payment.id,v_payment.booking_id,v_payment.amount_minor,v_payment.currency,v_payment.status,true; return;
  end if;
  if exists(select 1 from public.payments p where p.booking_id=p_booking_id and p.status in ('created','authorized','captured')) then
    raise exception 'A payment attempt already exists for this booking' using errcode='23505';
  end if;
  insert into public.payments(booking_id,customer_id,provider,idempotency_key,amount_minor,currency,status,provider_payload)
  values(p_booking_id,p_customer_id,'razorpay',p_idempotency_key,v_booking.total_minor,v_booking.currency,'created','{}'::jsonb)
  returning id into v_payment_id;
  return query select v_payment_id,p_booking_id,v_booking.total_minor,v_booking.currency,'created'::text,false;
end;
$$;
revoke all on function private.reserve_payment_attempt(uuid,uuid,text) from public,anon,authenticated;
grant execute on function private.reserve_payment_attempt(uuid,uuid,text) to service_role;