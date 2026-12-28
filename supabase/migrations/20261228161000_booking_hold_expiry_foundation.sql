-- Booking hold expiry foundation. This does not expose a client write path.
alter table public.bookings
  add column if not exists hold_expires_at timestamptz;

update public.bookings
set hold_expires_at = created_at + interval '10 minutes'
where status = 'pending_payment'
  and hold_expires_at is null;

create index if not exists bookings_pending_hold_expiry_idx
  on public.bookings (hold_expires_at)
  where status = 'pending_payment';

create or replace function private.expire_unpaid_booking_holds(p_now timestamptz default now())
returns integer
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_count integer;
begin
  update public.bookings
     set status = 'expired',
         updated_at = p_now
   where status = 'pending_payment'
     and hold_expires_at is not null
     and hold_expires_at <= p_now;

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function private.expire_unpaid_booking_holds(timestamptz) from public, anon, authenticated;
grant execute on function private.expire_unpaid_booking_holds(timestamptz) to service_role;

comment on column public.bookings.hold_expires_at is
  'Server-controlled deadline for pending-payment slot holds; must be expired by a trusted scheduled worker.';
