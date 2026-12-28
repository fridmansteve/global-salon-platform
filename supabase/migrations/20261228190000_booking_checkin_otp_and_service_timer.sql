alter table public.bookings
  add column if not exists service_started_at timestamptz;

alter table public.booking_checkins
  add column if not exists issued_at timestamptz not null default now();

create or replace function private.issue_booking_checkin_code(p_booking_id uuid)
returns table(booking_id uuid, checkin_code text, expires_at timestamptz)
language plpgsql security definer set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_booking public.bookings%rowtype;
  v_code text;
  v_salt uuid := gen_random_uuid();
  v_expires_at timestamptz := now() + interval '15 minutes';
  v_existing public.booking_checkins%rowtype;
begin
  if v_user_id is null then raise exception 'Authentication required' using errcode = '28000'; end if;
  if p_booking_id is null then raise exception 'Booking ID is required' using errcode = '22023'; end if;

  select * into v_booking from public.bookings b
  where b.id = p_booking_id and b.customer_id = v_user_id for update;
  if not found then raise exception 'Booking not found' using errcode = 'P0002'; end if;
  if v_booking.status <> 'confirmed' then
    raise exception 'Check-in code is available only for confirmed bookings' using errcode = '22023';
  end if;

  select * into v_existing from public.booking_checkins c
  where c.booking_id = p_booking_id for update;
  if found and v_existing.verified_at is not null then
    raise exception 'Booking has already been checked in' using errcode = '22023';
  end if;
  if found and v_existing.issued_at > now() - interval '30 seconds' then
    raise exception 'Please wait before requesting a new check-in code' using errcode = '22023';
  end if;

  v_code := lpad(
    (('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))::bit(32)::bigint % 100000000)::text,
    8, '0'
  );

  insert into public.booking_checkins
    (booking_id, otp_hash, expires_at, verified_at, attempts, created_at, issued_at)
  values
    (p_booking_id, v_salt::text || ':' || md5(p_booking_id::text || ':' || v_salt::text || ':' || v_code),
     v_expires_at, null, 0, now(), now())
  on conflict (booking_id) do update
    set otp_hash = excluded.otp_hash, expires_at = excluded.expires_at,
        verified_at = null, attempts = 0, created_at = now(), issued_at = now();

  return query select p_booking_id, v_code, v_expires_at;
end;
$function$;

create or replace function private.verify_booking_checkin(p_booking_id uuid, p_code text)
returns table(booking_id uuid, booking_status public.booking_status, service_started_at timestamptz, attempts_remaining integer)
language plpgsql security definer set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_booking public.bookings%rowtype;
  v_checkin public.booking_checkins%rowtype;
  v_salt text;
  v_digest text;
  v_now timestamptz := now();
begin
  if v_user_id is null then raise exception 'Authentication required' using errcode = '28000'; end if;
  if p_booking_id is null or p_code is null or p_code !~ '^[0-9]{8}$' then
    raise exception 'A valid eight-digit check-in code is required' using errcode = '22023';
  end if;

  select * into v_booking from public.bookings b where b.id = p_booking_id for update;
  if not found then raise exception 'Booking not found' using errcode = 'P0002'; end if;

  if not exists (
    select 1 from public.salon_members sm
    where sm.salon_id = v_booking.salon_id and sm.user_id = v_user_id
      and sm.is_active and sm.role in (
        'owner'::public.salon_member_role, 'manager'::public.salon_member_role,
        'staff'::public.salon_member_role
      )
  ) then raise exception 'You are not authorized to check in this booking' using errcode = '42501'; end if;

  if v_booking.status = 'in_progress' then
    return query select v_booking.id, v_booking.status, v_booking.service_started_at, 0;
    return;
  end if;
  if v_booking.status <> 'confirmed' then
    raise exception 'Only confirmed bookings can be checked in' using errcode = '22023';
  end if;

  select * into v_checkin from public.booking_checkins c
  where c.booking_id = p_booking_id for update;
  if not found or v_checkin.verified_at is not null then
    raise exception 'No active check-in code exists' using errcode = '22023';
  end if;
  if v_checkin.expires_at <= v_now then raise exception 'Check-in code has expired' using errcode = '22023'; end if;
  if v_checkin.attempts >= 5 then
    raise exception 'Check-in code is locked after too many attempts' using errcode = '42501';
  end if;

  v_salt := split_part(v_checkin.otp_hash, ':', 1);
  v_digest := split_part(v_checkin.otp_hash, ':', 2);
  if md5(p_booking_id::text || ':' || v_salt || ':' || p_code) <> v_digest then
    update public.booking_checkins set attempts = attempts + 1 where booking_id = p_booking_id;
    return query select p_booking_id, v_booking.status, v_booking.service_started_at,
      greatest(0, 4 - v_checkin.attempts)::integer;
    return;
  end if;

  update public.booking_checkins set verified_at = v_now where booking_id = p_booking_id;
  update public.bookings set status = 'in_progress', service_started_at = v_now, updated_at = v_now
  where id = p_booking_id;

  insert into public.audit_logs
    (actor_user_id, action, resource_type, resource_id, salon_id, metadata, created_at)
  values
    (v_user_id, 'booking.checkin_verified', 'booking', p_booking_id::text, v_booking.salon_id,
     jsonb_build_object('previous_status', 'confirmed', 'new_status', 'in_progress'), v_now);

  return query select p_booking_id, 'in_progress'::public.booking_status, v_now, 5;
end;
$function$;

create or replace function public.issue_booking_checkin_code(p_booking_id uuid)
returns table(booking_id uuid, checkin_code text, expires_at timestamptz)
language sql security invoker set search_path = ''
as $function$ select * from private.issue_booking_checkin_code(p_booking_id); $function$;

create or replace function public.verify_booking_checkin(p_booking_id uuid, p_code text)
returns table(booking_id uuid, booking_status public.booking_status, service_started_at timestamptz, attempts_remaining integer)
language sql security invoker set search_path = ''
as $function$ select * from private.verify_booking_checkin(p_booking_id, p_code); $function$;

revoke all on function private.issue_booking_checkin_code(uuid) from public, anon, authenticated;
revoke all on function private.verify_booking_checkin(uuid, text) from public, anon, authenticated;
grant execute on function private.issue_booking_checkin_code(uuid) to authenticated;
grant execute on function private.verify_booking_checkin(uuid, text) to authenticated;
revoke all on function public.issue_booking_checkin_code(uuid) from public, anon;
revoke all on function public.verify_booking_checkin(uuid, text) from public, anon;
grant execute on function public.issue_booking_checkin_code(uuid) to authenticated;
grant execute on function public.verify_booking_checkin(uuid, text) to authenticated;
