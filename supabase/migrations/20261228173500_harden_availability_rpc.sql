-- Keep the public RPC invoker-safe. The privileged read helper lives in the
-- non-exposed private schema and returns only public availability data.
alter function public.get_branch_availability(uuid, uuid[], date, uuid) security invoker;
grant usage on schema private to anon, authenticated;
grant execute on function private.get_branch_availability(uuid, uuid[], date, uuid) to anon, authenticated;
