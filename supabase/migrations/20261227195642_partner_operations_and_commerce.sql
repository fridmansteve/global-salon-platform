-- Generated from the applied Supabase migration:
-- 20261227195642_partner_operations_and_commerce
-- Project: fuykgtfnbimjxdgqjlya (global-salon-platform)

create extension if not exists btree_gist with schema extensions;

create table public.salon_staff (
  id uuid primary key default gen_random_uuid(),
  salon_id uuid not null references public.salons(id) on delete cascade,
  display_name text not null,
  bio text,
  avatar_path text,
  is_bookable boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.staff_services (
  staff_id uuid not null references public.salon_staff(id) on delete cascade,
  service_id uuid not null references public.salon_services(id) on delete cascade,
  primary key (staff_id, service_id)
);

create table public.branch_business_hours (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.salon_branches(id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  opens_at time,
  closes_at time,
  is_closed boolean not null default false,
  unique (branch_id, weekday),
  check ((is_closed and opens_at is null and closes_at is null) or
    (not is_closed and opens_at is not null and closes_at is not null and closes_at > opens_at))
);

alter table public.bookings add column staff_id uuid references public.salon_staff(id) on delete restrict;
alter table public.bookings add constraint bookings_staff_no_overlap
  exclude using gist (staff_id with =, tstzrange(starts_at, ends_at, '[)') with &&)
  where (staff_id is not null and status not in ('cancelled','expired'));

create table public.booking_checkins (
  booking_id uuid primary key references public.bookings(id) on delete cascade,
  otp_hash text not null,
  expires_at timestamptz not null,
  verified_at timestamptz,
  attempts smallint not null default 0 check (attempts between 0 and 10),
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete restrict,
  customer_id uuid not null references auth.users(id) on delete restrict,
  provider text not null,
  provider_order_id text unique,
  provider_payment_id text unique,
  idempotency_key text not null unique,
  amount_minor bigint not null check (amount_minor >= 0),
  currency char(3) not null check (currency ~ '^[A-Z]{3}$'),
  status text not null default 'created'
    check (status in ('created','authorized','captured','failed','refunded','partially_refunded')),
  provider_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  salon_id uuid references public.salons(id) on delete cascade,
  code text unique,
  title text not null,
  description text,
  discount_type text not null check (discount_type in ('fixed','percentage')),
  discount_value integer not null check (discount_value > 0),
  currency char(3),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  max_redemptions integer check (max_redemptions is null or max_redemptions > 0),
  redemption_count integer not null default 0 check (redemption_count >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at),
  check (discount_type <> 'percentage' or discount_value <= 100),
  check (discount_type <> 'fixed' or currency ~ '^[A-Z]{3}$')
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete restrict,
  customer_id uuid not null references auth.users(id) on delete restrict,
  salon_id uuid not null references public.salons(id) on delete restrict,
  rating smallint not null check (rating between 1 and 5),
  body text,
  moderation_status text not null default 'pending'
    check (moderation_status in ('pending','published','hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.customer_favorites (
  customer_id uuid not null references auth.users(id) on delete cascade,
  salon_id uuid not null references public.salons(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (customer_id, salon_id)
);

create table public.notification_outbox (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  channel text not null check (channel in ('push','email','sms','in_app')),
  template_key text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'queued' check (status in ('queued','processing','sent','failed')),
  attempts smallint not null default 0 check (attempts between 0 and 20),
  available_at timestamptz not null default now(),
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  resource_type text not null,
  resource_id text,
  salon_id uuid references public.salons(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index salon_staff_salon_active_idx on public.salon_staff(salon_id, is_active, is_bookable);
create index staff_services_service_idx on public.staff_services(service_id);
create index business_hours_branch_weekday_idx on public.branch_business_hours(branch_id, weekday);
create index payments_booking_created_idx on public.payments(booking_id, created_at desc);
create index promotions_active_window_idx on public.promotions(is_active, starts_at, ends_at);
create index reviews_salon_published_idx on public.reviews(salon_id, moderation_status, created_at desc);
create index notifications_queue_idx on public.notification_outbox(status, available_at) where status in ('queued','failed');
create index audit_logs_salon_created_idx on public.audit_logs(salon_id, created_at desc);

create trigger salon_staff_set_updated_at before update on public.salon_staff
for each row execute function public.set_updated_at();
create trigger payments_set_updated_at before update on public.payments
for each row execute function public.set_updated_at();
create trigger reviews_set_updated_at before update on public.reviews
for each row execute function public.set_updated_at();

alter table public.salon_staff enable row level security;
alter table public.staff_services enable row level security;
alter table public.branch_business_hours enable row level security;
alter table public.booking_checkins enable row level security;
alter table public.payments enable row level security;
alter table public.promotions enable row level security;
alter table public.reviews enable row level security;
alter table public.customer_favorites enable row level security;
alter table public.notification_outbox enable row level security;
alter table public.audit_logs enable row level security;

create policy "salon_staff_read_authorized" on public.salon_staff for select to anon, authenticated using (
  (is_active and exists (select 1 from public.salons s where s.id = salon_id and s.status = 'active'))
  or ((select auth.uid()) is not null and private.is_salon_member(salon_id))
);
create policy "staff_services_read_authorized" on public.staff_services for select to anon, authenticated using (
  exists (select 1 from public.salon_staff st join public.salons s on s.id = st.salon_id
    where st.id = staff_id and st.is_active and s.status = 'active')
  or exists (select 1 from public.salon_staff st where st.id = staff_id and private.is_salon_member(st.salon_id))
);
create policy "business_hours_read_authorized" on public.branch_business_hours for select to anon, authenticated using (
  exists (select 1 from public.salon_branches b join public.salons s on s.id = b.salon_id
    where b.id = branch_id and b.is_active and s.status = 'active')
  or exists (select 1 from public.salon_branches b where b.id = branch_id and private.is_salon_member(b.salon_id))
);
create policy "booking_checkins_read_authorized" on public.booking_checkins for select to authenticated using (
  exists (select 1 from public.bookings b where b.id = booking_id and (
    b.customer_id = (select auth.uid()) or private.is_salon_member(b.salon_id)
    or private.has_platform_role('super_admin')))
);
create policy "payments_read_authorized" on public.payments for select to authenticated using (
  customer_id = (select auth.uid())
  or exists (select 1 from public.bookings b where b.id = booking_id and private.is_salon_member(b.salon_id))
  or private.has_platform_role('super_admin') or private.has_platform_role('operations')
);
create policy "promotions_read_active" on public.promotions for select to anon, authenticated using (
  is_active and now() between starts_at and ends_at
);
create policy "reviews_read_published_or_owner" on public.reviews for select to anon, authenticated using (
  moderation_status = 'published' or customer_id = (select auth.uid())
  or private.has_platform_role('super_admin') or private.has_platform_role('operations')
);
create policy "favorites_select_own" on public.customer_favorites for select to authenticated using (customer_id = (select auth.uid()));
create policy "notifications_select_own" on public.notification_outbox for select to authenticated using (user_id = (select auth.uid()));
create policy "audit_logs_platform_read" on public.audit_logs for select to authenticated using (
  private.has_platform_role('super_admin') or private.has_platform_role('operations')
);
