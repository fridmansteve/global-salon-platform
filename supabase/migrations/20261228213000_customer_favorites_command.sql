-- Customer favorites are changed only through an authenticated command.
create or replace function private.set_customer_favorite(p_salon_id uuid, p_is_favorite boolean)
returns table(salon_id uuid, is_favorite boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_customer_id uuid := auth.uid();
begin
  if v_customer_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if p_salon_id is null then
    raise exception 'Salon is required' using errcode = '22023';
  end if;
  if not exists (select 1 from public.salons s where s.id = p_salon_id and s.status = 'active') then
    raise exception 'Salon is not available' using errcode = 'P0002';
  end if;
  if p_is_favorite then
    insert into public.customer_favorites(customer_id, salon_id)
    values (v_customer_id, p_salon_id)
    on conflict (customer_id, salon_id) do nothing;
  else
    delete from public.customer_favorites f
    where f.customer_id = v_customer_id and f.salon_id = p_salon_id;
  end if;
  return query select p_salon_id, p_is_favorite;
end;
$$;
revoke all on function private.set_customer_favorite(uuid, boolean) from public, anon, authenticated;
grant execute on function private.set_customer_favorite(uuid, boolean) to authenticated;

create or replace function public.set_customer_favorite(p_salon_id uuid, p_is_favorite boolean)
returns table(salon_id uuid, is_favorite boolean)
language sql
security invoker
set search_path = ''
as $$ select * from private.set_customer_favorite(p_salon_id, p_is_favorite); $$;
revoke all on function public.set_customer_favorite(uuid, boolean) from public, anon;
grant execute on function public.set_customer_favorite(uuid, boolean) to authenticated;
