alter table public.bookings
  add column if not exists cancelled_at timestamptz,
  add column if not exists cancelled_by_user_id uuid references auth.users(id),
  add column if not exists cancellation_reason text;

alter table public.bookings
  add constraint bookings_cancellation_reason_length
  check (cancellation_reason is null or length(cancellation_reason) <= 500);

create or replace function private.cancel_booking(
  p_booking_id uuid,
  p_reason text default null
)
returns table (
  booking_id uuid,
  booking_status public.booking_status,
  cancelled_at timestamptz,
  cancelled_by_user_id uuid,
  replayed boolean
)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_booking public.bookings%rowtype;
  v_is_customer boolean;
  v_is_partner_manager boolean;
  v_now timestamptz := now();
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if p_booking_id is null then
    raise exception 'Booking ID is required' using errcode = '22023';
  end if;
  if p_reason is not null and length(trim(p_reason)) > 500 then
    raise exception 'Cancellation reason is too long' using errcode = '22023';
  end if;

  select * into v_booking
  from public.bookings b
  where b.id = p_booking_id
  for update;

  if not found then
    raise exception 'Booking not found' using errcode = 'P0002';
  end if;

  v_is_customer := v_booking.customer_id = v_user_id;
  select exists (
    select 1 from public.salon_members sm
    where sm.salon_id = v_booking.salon_id
      and sm.user_id = v_user_id
      and sm.is_active
      and sm.role in ('owner'::public.salon_member_role, 'manager'::public.salon_member_role)
  ) into v_is_partner_manager;

  if not v_is_customer and not v_is_partner_manager then
    raise exception 'You are not authorized to cancel this booking' using errcode = '42501';
  end if;

  if v_booking.status = 'cancelled' then
    return query select v_booking.id, v_booking.status, v_booking.cancelled_at,
      v_booking.cancelled_by_user_id, true;
    return;
  end if;

  if v_booking.status not in ('pending_payment', 'confirmed') then
    raise exception 'This booking can no longer be cancelled' using errcode = '22023';
  end if;

  if v_is_customer and v_booking.starts_at <= v_now then
    raise exception 'Customer cancellation is only available before the appointment starts' using errcode = '22023';
  end if;

  update public.bookings
  set status = 'cancelled',
      cancelled_at = v_now,
      cancelled_by_user_id = v_user_id,
      cancellation_reason = nullif(trim(p_reason), ''),
      hold_expires_at = null,
      updated_at = v_now
  where id = v_booking.id;

  insert into public.audit_logs (
    actor_user_id, action, resource_type, resource_id, salon_id, metadata, created_at
  ) values (
    v_user_id,
    'booking.cancelled',
    'booking',
    v_booking.id::text,
    v_booking.salon_id,
    jsonb_build_object(
      'previous_status', v_booking.status,
      'new_status', 'cancelled',
      'reason', nullif(trim(p_reason), ''),
      'actor_type', case when v_is_customer then 'customer' else 'salon_partner' end
    ),
    v_now
  );

  return query select v_booking.id, 'cancelled'::public.booking_status,
    v_now, v_user_id, false;
end;
$function$;

create or replace function public.cancel_booking(
  p_booking_id uuid,
  p_reason text default null
)
returns table (
  booking_id uuid,
  booking_status public.booking_status,
  cancelled_at timestamptz,
  cancelled_by_user_id uuid,
  replayed boolean
)
language sql
security invoker
set search_path = ''
as $function$
  select * from private.cancel_booking(p_booking_id, p_reason);
$function$;

revoke all on function private.cancel_booking(uuid, text) from public, anon, authenticated;
grant execute on function private.cancel_booking(uuid, text) to authenticated;
revoke all on function public.cancel_booking(uuid, text) from public, anon;
grant execute on function public.cancel_booking(uuid, text) to authenticated;
