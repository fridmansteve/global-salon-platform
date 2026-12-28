alter table public.booking_checkins add column if not exists qr_token_hash text;

drop function if exists public.issue_booking_checkin_code(uuid);
drop function if exists private.issue_booking_checkin_code(uuid);

create function private.issue_booking_checkin_code(p_booking_id uuid)
returns table(booking_id uuid, checkin_code text, checkin_qr_token text, expires_at timestamptz)
language plpgsql security definer set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid(); v_booking public.bookings%rowtype; v_code text; v_qr_token text;
  v_expires_at timestamptz := now() + interval '15 minutes'; v_existing public.booking_checkins%rowtype; v_random bytea;
begin
  if v_user_id is null then raise exception 'Authentication required' using errcode='28000'; end if;
  select * into v_booking from public.bookings b where b.id=p_booking_id and b.customer_id=v_user_id for update;
  if not found then raise exception 'Booking not found' using errcode='P0002'; end if;
  if v_booking.status<>'confirmed' then raise exception 'Check-in is available only for confirmed bookings' using errcode='22023'; end if;
  select * into v_existing from public.booking_checkins c where c.booking_id=p_booking_id for update;
  if found and v_existing.verified_at is not null then raise exception 'Booking has already been checked in' using errcode='22023'; end if;
  if found and v_existing.issued_at>now()-interval '30 seconds' then raise exception 'Please wait before requesting new check-in credentials' using errcode='22023'; end if;
  v_random:=extensions.gen_random_bytes(4);
  v_code:=lpad((((get_byte(v_random,0)::bigint<<24)+(get_byte(v_random,1)::bigint<<16)+(get_byte(v_random,2)::bigint<<8)+get_byte(v_random,3)::bigint)%10000)::text,4,'0');
  v_qr_token:=encode(extensions.gen_random_bytes(32),'hex');
  insert into public.booking_checkins(booking_id,otp_hash,qr_token_hash,expires_at,verified_at,attempts,created_at,issued_at)
  values(p_booking_id,extensions.crypt(v_code,extensions.gen_salt('bf',8)),extensions.crypt(v_qr_token,extensions.gen_salt('bf',8)),v_expires_at,null,0,now(),now())
  on conflict(booking_id) do update set otp_hash=excluded.otp_hash,qr_token_hash=excluded.qr_token_hash,expires_at=excluded.expires_at,verified_at=null,attempts=0,created_at=now(),issued_at=now();
  return query select p_booking_id,v_code,v_qr_token,v_expires_at;
end;
$function$;

create or replace function private.verify_booking_checkin(p_booking_id uuid,p_code text)
returns table(booking_id uuid,booking_status public.booking_status,service_started_at timestamptz,attempts_remaining integer)
language plpgsql security definer set search_path = ''
as $function$
declare
  v_user_id uuid:=auth.uid(); v_booking public.bookings%rowtype; v_checkin public.booking_checkins%rowtype; v_now timestamptz:=now();
begin
  if v_user_id is null then raise exception 'Authentication required' using errcode='28000'; end if;
  if p_code is null or p_code !~ '^[0-9]{4}$' then raise exception 'Enter the four-digit check-in code' using errcode='22023'; end if;
  select * into v_booking from public.bookings b where b.id=p_booking_id for update;
  if not found then raise exception 'Booking not found' using errcode='P0002'; end if;
  if not exists(select 1 from public.salon_members sm where sm.salon_id=v_booking.salon_id and sm.user_id=v_user_id and sm.is_active and sm.role in ('owner'::public.salon_member_role,'manager'::public.salon_member_role,'staff'::public.salon_member_role)) then raise exception 'You are not authorized to check in this booking' using errcode='42501'; end if;
  if v_booking.status='in_progress' then return query select v_booking.id,v_booking.status,v_booking.service_started_at,0; return; end if;
  if v_booking.status<>'confirmed' then raise exception 'Only confirmed bookings can be checked in' using errcode='22023'; end if;
  select * into v_checkin from public.booking_checkins c where c.booking_id=p_booking_id for update;
  if not found or v_checkin.verified_at is not null then raise exception 'No active check-in credentials exist' using errcode='22023'; end if;
  if v_checkin.expires_at<=v_now then raise exception 'Check-in credentials have expired' using errcode='22023'; end if;
  if v_checkin.attempts>=5 then raise exception 'Check-in is locked after too many attempts' using errcode='42501'; end if;
  if extensions.crypt(p_code,v_checkin.otp_hash)<>v_checkin.otp_hash then
    update public.booking_checkins set attempts=attempts+1 where booking_id=p_booking_id;
    return query select p_booking_id,v_booking.status,v_booking.service_started_at,greatest(0,4-v_checkin.attempts)::integer; return;
  end if;
  update public.booking_checkins set verified_at=v_now,qr_token_hash=null where booking_id=p_booking_id;
  update public.bookings set status='in_progress',service_started_at=v_now,updated_at=v_now where id=p_booking_id;
  insert into public.audit_logs(actor_user_id,action,resource_type,resource_id,salon_id,metadata,created_at)
  values(v_user_id,'booking.checkin_verified','booking',p_booking_id::text,v_booking.salon_id,jsonb_build_object('method','otp','previous_status','confirmed','new_status','in_progress'),v_now);
  return query select p_booking_id,'in_progress'::public.booking_status,v_now,5;
end;
$function$;

create or replace function private.verify_booking_checkin_qr(p_booking_id uuid,p_qr_token text)
returns table(booking_id uuid,booking_status public.booking_status,service_started_at timestamptz)
language plpgsql security definer set search_path = ''
as $function$
declare
  v_user_id uuid:=auth.uid(); v_booking public.bookings%rowtype; v_checkin public.booking_checkins%rowtype; v_now timestamptz:=now();
begin
  if v_user_id is null then raise exception 'Authentication required' using errcode='28000'; end if;
  if p_qr_token is null or p_qr_token !~ '^[a-f0-9]{64}$' then raise exception 'Invalid QR check-in credential' using errcode='22023'; end if;
  select * into v_booking from public.bookings b where b.id=p_booking_id for update;
  if not found then raise exception 'Booking not found' using errcode='P0002'; end if;
  if not exists(select 1 from public.salon_members sm where sm.salon_id=v_booking.salon_id and sm.user_id=v_user_id and sm.is_active and sm.role in ('owner'::public.salon_member_role,'manager'::public.salon_member_role,'staff'::public.salon_member_role)) then raise exception 'You are not authorized to check in this booking' using errcode='42501'; end if;
  if v_booking.status='in_progress' then return query select v_booking.id,v_booking.status,v_booking.service_started_at; return; end if;
  if v_booking.status<>'confirmed' then raise exception 'Only confirmed bookings can be checked in' using errcode='22023'; end if;
  select * into v_checkin from public.booking_checkins c where c.booking_id=p_booking_id for update;
  if not found or v_checkin.verified_at is not null or v_checkin.qr_token_hash is null then raise exception 'No active QR check-in credential exists' using errcode='22023'; end if;
  if v_checkin.expires_at<=v_now then raise exception 'QR check-in credential has expired' using errcode='22023'; end if;
  if extensions.crypt(p_qr_token,v_checkin.qr_token_hash)<>v_checkin.qr_token_hash then raise exception 'QR check-in credential is invalid' using errcode='42501'; end if;
  update public.booking_checkins set verified_at=v_now,qr_token_hash=null where booking_id=p_booking_id;
  update public.bookings set status='in_progress',service_started_at=v_now,updated_at=v_now where id=p_booking_id;
  insert into public.audit_logs(actor_user_id,action,resource_type,resource_id,salon_id,metadata,created_at)
  values(v_user_id,'booking.checkin_verified','booking',p_booking_id::text,v_booking.salon_id,jsonb_build_object('method','qr','previous_status','confirmed','new_status','in_progress'),v_now);
  return query select p_booking_id,'in_progress'::public.booking_status,v_now;
end;
$function$;

create function public.issue_booking_checkin_code(p_booking_id uuid)
returns table(booking_id uuid,checkin_code text,checkin_qr_token text,expires_at timestamptz)
language sql security invoker set search_path=''
as $function$ select * from private.issue_booking_checkin_code(p_booking_id); $function$;
create or replace function public.verify_booking_checkin(p_booking_id uuid,p_code text)
returns table(booking_id uuid,booking_status public.booking_status,service_started_at timestamptz,attempts_remaining integer)
language sql security invoker set search_path=''
as $function$ select * from private.verify_booking_checkin(p_booking_id,p_code); $function$;
create or replace function public.verify_booking_checkin_qr(p_booking_id uuid,p_qr_token text)
returns table(booking_id uuid,booking_status public.booking_status,service_started_at timestamptz)
language sql security invoker set search_path=''
as $function$ select * from private.verify_booking_checkin_qr(p_booking_id,p_qr_token); $function$;

revoke all on function private.issue_booking_checkin_code(uuid) from public,anon,authenticated;
revoke all on function private.verify_booking_checkin(uuid,text) from public,anon,authenticated;
revoke all on function private.verify_booking_checkin_qr(uuid,text) from public,anon,authenticated;
grant execute on function private.issue_booking_checkin_code(uuid) to authenticated;
grant execute on function private.verify_booking_checkin(uuid,text) to authenticated;
grant execute on function private.verify_booking_checkin_qr(uuid,text) to authenticated;
revoke all on function public.issue_booking_checkin_code(uuid) from public,anon;
revoke all on function public.verify_booking_checkin(uuid,text) from public,anon;
revoke all on function public.verify_booking_checkin_qr(uuid,text) from public,anon;
grant execute on function public.issue_booking_checkin_code(uuid) to authenticated;
grant execute on function public.verify_booking_checkin(uuid,text) to authenticated;
grant execute on function public.verify_booking_checkin_qr(uuid,text) to authenticated;
