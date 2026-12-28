create or replace function public.create_booking(
  p_branch_id uuid, p_service_ids uuid[], p_staff_id uuid, p_starts_at timestamptz,
  p_idempotency_key text, p_customer_note text default null
)
returns table (booking_id uuid, booking_status public.booking_status, starts_at timestamptz, ends_at timestamptz,
  currency character(3), subtotal_minor bigint, total_minor bigint, hold_expires_at timestamptz, replayed boolean)
language plpgsql security definer set search_path = pg_catalog, public, private
as $$
declare
  v_customer_id uuid := auth.uid(); v_salon_id uuid; v_timezone text; v_currency character(3);
  v_duration integer; v_subtotal bigint; v_ends_at timestamptz; v_local_start timestamp; v_local_end timestamp;
  v_fingerprint text; v_existing public.bookings%rowtype; v_booking_id uuid;
  v_hold_expires_at timestamptz := now() + interval '10 minutes'; v_service_count integer;
begin
  if v_customer_id is null then raise exception 'Authentication required' using errcode = '28000'; end if;
  if p_branch_id is null or p_staff_id is null or p_starts_at is null then raise exception 'Branch, staff and start time are required' using errcode = '22023'; end if;
  if p_service_ids is null or cardinality(p_service_ids) < 1 or cardinality(p_service_ids) > 10 then raise exception 'Select between 1 and 10 services' using errcode = '22023'; end if;
  if array_position(p_service_ids, null) is not null or cardinality(p_service_ids) <> (select count(distinct selected.service_id) from unnest(p_service_ids) as selected(service_id)) then raise exception 'Service IDs must be unique and non-null' using errcode = '22023'; end if;
  if p_idempotency_key is null or length(p_idempotency_key) < 16 or length(p_idempotency_key) > 128 then raise exception 'A valid idempotency key is required' using errcode = '22023'; end if;
  if p_customer_note is not null and length(p_customer_note) > 500 then raise exception 'Customer note is too long' using errcode = '22023'; end if;
  if p_starts_at <= now() or p_starts_at > now() + interval '90 days' then raise exception 'Requested time must be within the next 90 days' using errcode = '22023'; end if;
  select b.salon_id,b.timezone,b.currency into v_salon_id,v_timezone,v_currency
  from public.salon_branches b join public.salons s on s.id=b.salon_id
  where b.id=p_branch_id and b.is_active and s.status='active';
  if not found then raise exception 'Salon branch is unavailable' using errcode = '22023'; end if;
  if not exists(select 1 from public.salon_staff st where st.id=p_staff_id and st.salon_id=v_salon_id and st.is_active and st.is_bookable) then raise exception 'Selected staff member is unavailable' using errcode = '22023'; end if;
  select count(*),coalesce(sum(ss.duration_minutes),0),coalesce(sum(ss.price_minor),0) into v_service_count,v_duration,v_subtotal
  from public.salon_services ss where ss.id=any(p_service_ids) and ss.salon_id=v_salon_id and ss.is_active and ss.currency=v_currency;
  if v_service_count<>cardinality(p_service_ids) then raise exception 'One or more services are unavailable for this branch' using errcode = '22023'; end if;
  if exists(select 1 from unnest(p_service_ids) as selected(service_id)
    where not exists(select 1 from public.staff_services map where map.staff_id=p_staff_id and map.service_id=selected.service_id)) then
    raise exception 'Selected staff member does not provide every selected service' using errcode = '22023';
  end if;
  v_ends_at:=p_starts_at+make_interval(mins=>v_duration);
  v_local_start:=p_starts_at at time zone v_timezone; v_local_end:=v_ends_at at time zone v_timezone;
  if v_local_start::date<>v_local_end::date then raise exception 'Booking must fit within one local business day' using errcode = '22023'; end if;
  if not exists(select 1 from public.branch_business_hours h where h.branch_id=p_branch_id
    and h.weekday=extract(dow from v_local_start)::smallint and not h.is_closed
    and v_local_start::time>=h.opens_at and v_local_end::time<=h.closes_at) then
    raise exception 'Requested time is outside branch business hours' using errcode = '22023';
  end if;
  select md5(p_branch_id::text||'|'||p_staff_id::text||'|'||p_starts_at::text||'|'||
    (select string_agg(selected.service_id::text,',' order by selected.service_id::text) from unnest(p_service_ids) as selected(service_id))||
    '|'||coalesce(trim(p_customer_note),'')) into v_fingerprint;
  select * into v_existing from public.bookings b where b.customer_id=v_customer_id and b.idempotency_key=p_idempotency_key;
  if found then
    if v_existing.request_fingerprint is distinct from v_fingerprint then raise exception 'Idempotency key was already used for a different request' using errcode='22023'; end if;
    return query select v_existing.id,v_existing.status,v_existing.starts_at,v_existing.ends_at,v_existing.currency,
      v_existing.subtotal_minor,v_existing.total_minor,v_existing.hold_expires_at,true; return;
  end if;
  insert into public.bookings(customer_id,salon_id,branch_id,staff_id,starts_at,ends_at,timezone,currency,
    subtotal_minor,discount_minor,tax_minor,total_minor,idempotency_key,customer_note,hold_expires_at,request_fingerprint)
  values(v_customer_id,v_salon_id,p_branch_id,p_staff_id,p_starts_at,v_ends_at,v_timezone,v_currency,
    v_subtotal,0,0,v_subtotal,p_idempotency_key,nullif(trim(p_customer_note),''),v_hold_expires_at,v_fingerprint)
  returning id into v_booking_id;
  insert into public.booking_items(booking_id,service_id,service_name_snapshot,duration_minutes,unit_price_minor,quantity,currency)
  select v_booking_id,ss.id,ss.name,ss.duration_minutes,ss.price_minor,1,ss.currency
  from public.salon_services ss where ss.id=any(p_service_ids) order by array_position(p_service_ids,ss.id);
  return query select v_booking_id,'pending_payment'::public.booking_status,p_starts_at,v_ends_at,v_currency,v_subtotal,v_subtotal,v_hold_expires_at,false;
end;
$$;
revoke all on function public.create_booking(uuid,uuid[],uuid,timestamptz,text,text) from public,anon;
grant execute on function public.create_booking(uuid,uuid[],uuid,timestamptz,text,text) to authenticated;