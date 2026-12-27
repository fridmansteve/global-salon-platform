create table if not exists private.razorpay_webhook_events (
  event_id text primary key,
  event_type text not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  processing_error text
);

revoke all on private.razorpay_webhook_events from public, anon, authenticated;

create or replace function private.apply_razorpay_payment_event(
  p_event_id text,
  p_event_type text,
  p_provider_order_id text,
  p_provider_payment_id text,
  p_amount_minor bigint,
  p_currency text,
  p_provider_status text,
  p_provider_payload jsonb default '{}'::jsonb
)
returns table(applied boolean, payment_id uuid, booking_id uuid, payment_status text, booking_status public.booking_status)
language plpgsql security definer
set search_path = pg_catalog, public, private
as $function$
declare
  v_payment public.payments%rowtype;
  v_booking public.bookings%rowtype;
  v_inserted integer;
  v_next_status text;
begin
  if p_event_id is null or length(trim(p_event_id)) < 1 or length(p_event_id) > 255
     or p_event_type is null or length(p_event_type) > 100
     or p_provider_order_id is null or p_provider_payment_id is null
     or p_amount_minor is null or p_amount_minor <= 0
     or p_currency is null or p_currency !~ '^[A-Z]{3}$'
     or p_provider_status not in ('authorized','captured','failed') then
    raise exception 'Invalid verified Razorpay payment event' using errcode = '22023';
  end if;

  insert into private.razorpay_webhook_events(event_id,event_type)
  values (p_event_id,p_event_type) on conflict (event_id) do nothing;
  get diagnostics v_inserted = row_count;
  if v_inserted = 0 then
    return query
      select false, p.id, p.booking_id, p.status, b.status
      from public.payments p join public.bookings b on b.id = p.booking_id
      where p.provider_order_id = p_provider_order_id;
    return;
  end if;

  select * into v_payment from public.payments p
  where p.provider = 'razorpay' and p.provider_order_id = p_provider_order_id for update;
  if not found then
    update private.razorpay_webhook_events set processing_error = 'No matching payment order' where event_id = p_event_id;
    raise exception 'No matching payment order' using errcode = 'P0002';
  end if;

  select * into v_booking from public.bookings b where b.id = v_payment.booking_id for update;
  if v_payment.amount_minor <> p_amount_minor or upper(v_payment.currency) <> p_currency then
    update private.razorpay_webhook_events set processing_error = 'Amount or currency mismatch' where event_id = p_event_id;
    raise exception 'Razorpay payment amount or currency mismatch' using errcode = '22023';
  end if;
  if v_payment.provider_payment_id is not null and v_payment.provider_payment_id <> p_provider_payment_id then
    update private.razorpay_webhook_events set processing_error = 'Conflicting provider payment ID' where event_id = p_event_id;
    raise exception 'Conflicting Razorpay payment ID' using errcode = '23505';
  end if;

  v_next_status := case
    when v_payment.status = 'captured' then 'captured'
    when p_provider_status = 'captured' then 'captured'
    when p_provider_status = 'authorized' and v_payment.status <> 'failed' then 'authorized'
    when p_provider_status = 'failed' and v_payment.status not in ('authorized','captured') then 'failed'
    else v_payment.status
  end;

  update public.payments set provider_payment_id = p_provider_payment_id, status = v_next_status,
    provider_payload = coalesce(provider_payload,'{}'::jsonb) || coalesce(p_provider_payload,'{}'::jsonb),
    updated_at = now() where id = v_payment.id;

  if v_next_status = 'captured' and v_booking.status = 'pending_payment' and v_booking.hold_expires_at > now() then
    update public.bookings set status = 'confirmed', hold_expires_at = null, updated_at = now()
    where id = v_booking.id;
    insert into public.audit_logs(actor_user_id,action,resource_type,resource_id,salon_id,metadata,created_at)
    values (null,'booking.payment_confirmed','booking',v_booking.id::text,v_booking.salon_id,
      jsonb_build_object('provider','razorpay','payment_id',v_payment.id,
        'provider_payment_id',p_provider_payment_id,'event_type',p_event_type),now());
  end if;

  update private.razorpay_webhook_events set processed_at = now(), processing_error = null where event_id = p_event_id;
  return query select true, v_payment.id, v_booking.id, v_next_status,
    case when v_next_status = 'captured' and v_booking.status = 'pending_payment' and v_booking.hold_expires_at > now()
      then 'confirmed'::public.booking_status
      else (select b2.status from public.bookings b2 where b2.id = v_booking.id) end;
end;
$function$;

revoke all on function private.apply_razorpay_payment_event(text,text,text,text,bigint,text,text,jsonb) from public, anon, authenticated;
grant execute on function private.apply_razorpay_payment_event(text,text,text,text,bigint,text,text,jsonb) to service_role;
