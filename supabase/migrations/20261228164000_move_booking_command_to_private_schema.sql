alter function public.create_booking(uuid,uuid[],uuid,timestamptz,text,text) set schema private;

revoke all on function private.create_booking(uuid,uuid[],uuid,timestamptz,text,text) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.create_booking(uuid,uuid[],uuid,timestamptz,text,text) to authenticated;

create or replace function public.create_booking(
  p_branch_id uuid, p_service_ids uuid[], p_staff_id uuid, p_starts_at timestamptz,
  p_idempotency_key text, p_customer_note text default null
)
returns table (
  booking_id uuid, booking_status public.booking_status, starts_at timestamptz, ends_at timestamptz,
  currency character(3), subtotal_minor bigint, total_minor bigint, hold_expires_at timestamptz, replayed boolean
)
language sql
security invoker
set search_path = pg_catalog, public, private
as $$
  select * from private.create_booking(
    p_branch_id, p_service_ids, p_staff_id, p_starts_at, p_idempotency_key, p_customer_note
  );
$$;

revoke all on function public.create_booking(uuid,uuid[],uuid,timestamptz,text,text) from public, anon;
grant execute on function public.create_booking(uuid,uuid[],uuid,timestamptz,text,text) to authenticated;