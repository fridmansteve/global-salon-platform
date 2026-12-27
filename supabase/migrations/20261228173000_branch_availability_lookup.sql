-- Customer-facing availability lookup. Slot results are advisory; create_booking remains authoritative.
create or replace function private.get_branch_availability(
  p_branch_id uuid,
  p_service_ids uuid[],
  p_local_date date,
  p_staff_id uuid default null
)
returns table (
  staff_id uuid,
  starts_at timestamptz,
  ends_at timestamptz,
  duration_minutes integer,
  timezone text
)
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $function$
declare
  v_salon_id uuid;
  v_timezone text;
  v_currency character(3);
  v_duration integer;
  v_service_count integer;
begin
  if p_branch_id is null or p_local_date is null then
    raise exception 'Branch and date are required' using errcode = '22023';
  end if;
  if p_service_ids is null or cardinality(p_service_ids) < 1 or cardinality(p_service_ids) > 10
     or array_position(p_service_ids, null) is not null
     or cardinality(p_service_ids) <> (
       select count(distinct x.service_id) from unnest(p_service_ids) as x(service_id)
     ) then
    raise exception 'Select between 1 and 10 unique services' using errcode = '22023';
  end if;
  if p_local_date < (now() at time zone 'UTC')::date - 1
     or p_local_date > (now() at time zone 'UTC')::date + 91 then
    raise exception 'Date is outside the supported booking window' using errcode = '22023';
  end if;

  select b.salon_id, b.timezone, b.currency
    into v_salon_id, v_timezone, v_currency
  from public.salon_branches b
  join public.salons s on s.id = b.salon_id
  where b.id = p_branch_id and b.is_active and s.status = 'active';

  if not found then
    raise exception 'Salon branch is unavailable' using errcode = '22023';
  end if;

  select count(*), coalesce(sum(ss.duration_minutes), 0)::integer
    into v_service_count, v_duration
  from public.salon_services ss
  where ss.id = any(p_service_ids)
    and ss.salon_id = v_salon_id
    and ss.is_active
    and ss.currency = v_currency;

  if v_service_count <> cardinality(p_service_ids) or v_duration < 1 or v_duration > 600 then
    raise exception 'One or more services are unavailable' using errcode = '22023';
  end if;

  if p_staff_id is not null and not exists (
    select 1 from public.salon_staff st
    where st.id = p_staff_id and st.salon_id = v_salon_id
      and st.is_active and st.is_bookable
  ) then
    raise exception 'Selected staff member is unavailable' using errcode = '22023';
  end if;

  return query
  with business_window as (
    select
      (p_local_date + h.opens_at) as local_open,
      (p_local_date + h.closes_at) as local_close
    from public.branch_business_hours h
    where h.branch_id = p_branch_id
      and h.weekday = extract(dow from p_local_date)::smallint
      and not h.is_closed
      and h.opens_at is not null
      and h.closes_at is not null
      and h.closes_at > h.opens_at
  ),
  candidate_staff as (
    select st.id
    from public.salon_staff st
    where st.salon_id = v_salon_id
      and st.is_active and st.is_bookable
      and (p_staff_id is null or st.id = p_staff_id)
      and not exists (
        select 1
        from unnest(p_service_ids) as selected(service_id)
        where not exists (
          select 1 from public.staff_services map
          where map.staff_id = st.id and map.service_id = selected.service_id
        )
      )
  ),
  candidates as (
    select
      cs.id as candidate_staff_id,
      (gs.local_start at time zone v_timezone) as candidate_start,
      ((gs.local_start + make_interval(mins => v_duration)) at time zone v_timezone) as candidate_end
    from candidate_staff cs
    cross join business_window bw
    cross join lateral generate_series(
      bw.local_open,
      bw.local_close - make_interval(mins => v_duration),
      interval '15 minutes'
    ) as gs(local_start)
    where gs.local_start > (now() at time zone v_timezone)
      and (gs.local_start + make_interval(mins => v_duration))::date = p_local_date
  )
  select
    c.candidate_staff_id,
    c.candidate_start,
    c.candidate_end,
    v_duration,
    v_timezone
  from candidates c
  where not exists (
    select 1
    from public.bookings b
    where b.staff_id = c.candidate_staff_id
      and b.starts_at < c.candidate_end
      and b.ends_at > c.candidate_start
      and (
        b.status in ('confirmed', 'in_progress')
        or (b.status = 'pending_payment' and b.hold_expires_at > now())
      )
  )
  order by c.candidate_start, c.candidate_staff_id;
end;
$function$;

create or replace function public.get_branch_availability(
  p_branch_id uuid,
  p_service_ids uuid[],
  p_local_date date,
  p_staff_id uuid default null
)
returns table (
  staff_id uuid,
  starts_at timestamptz,
  ends_at timestamptz,
  duration_minutes integer,
  timezone text
)
language sql
security definer
set search_path = pg_catalog, public, private
as $function$
  select * from private.get_branch_availability(
    p_branch_id, p_service_ids, p_local_date, p_staff_id
  );
$function$;

revoke all on function private.get_branch_availability(uuid, uuid[], date, uuid) from public, anon, authenticated;
grant execute on function private.get_branch_availability(uuid, uuid[], date, uuid) to postgres;
revoke all on function public.get_branch_availability(uuid, uuid[], date, uuid) from public;
grant execute on function public.get_branch_availability(uuid, uuid[], date, uuid) to anon, authenticated;
