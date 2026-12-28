create table if not exists public.customer_addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  label text not null check (char_length(btrim(label)) between 1 and 60),
  formatted_address text not null check (char_length(btrim(formatted_address)) between 5 and 500),
  city text,
  state text,
  postal_code text,
  country_code text not null default 'IN' check (country_code ~ '^[A-Z]{2}$'),
  latitude double precision check (latitude is null or latitude between -90 and 90),
  longitude double precision check (longitude is null or longitude between -180 and 180),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists customer_addresses_customer_created_idx
  on public.customer_addresses (customer_id, created_at desc);
create unique index if not exists customer_addresses_one_default_per_customer
  on public.customer_addresses (customer_id) where is_default;
alter table public.customer_addresses enable row level security;
drop policy if exists customer_addresses_select_own on public.customer_addresses;
create policy customer_addresses_select_own on public.customer_addresses for select to authenticated using (customer_id = (select auth.uid()));
drop policy if exists customer_addresses_insert_own on public.customer_addresses;
create policy customer_addresses_insert_own on public.customer_addresses for insert to authenticated with check (customer_id = (select auth.uid()));
drop policy if exists customer_addresses_update_own on public.customer_addresses;
create policy customer_addresses_update_own on public.customer_addresses for update to authenticated using (customer_id = (select auth.uid())) with check (customer_id = (select auth.uid()));
drop policy if exists customer_addresses_delete_own on public.customer_addresses;
create policy customer_addresses_delete_own on public.customer_addresses for delete to authenticated using (customer_id = (select auth.uid()));
grant select, insert, update, delete on public.customer_addresses to authenticated;
revoke all on public.customer_addresses from anon;

create or replace function public.set_customer_default_address(p_address_id uuid)
returns table (address_id uuid, is_default boolean)
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required.';
  end if;
  if not exists (
    select 1 from public.customer_addresses a
    where a.id = p_address_id and a.customer_id = auth.uid()
  ) then
    raise exception 'Address not found.';
  end if;
  update public.customer_addresses
    set is_default = false, updated_at = now()
    where customer_id = auth.uid() and is_default = true;
  update public.customer_addresses
    set is_default = true, updated_at = now()
    where id = p_address_id and customer_id = auth.uid();
  return query select p_address_id, true;
end;
$$;
revoke all on function public.set_customer_default_address(uuid) from public, anon;
grant execute on function public.set_customer_default_address(uuid) to authenticated;
