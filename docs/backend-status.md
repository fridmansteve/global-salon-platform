# Backend implementation status

Supabase project: `global-salon-platform`  
Region: `ap-south-1` (Mumbai)  
Project ref: `fuykgtfnbimjxdgqjlya`

## Applied database migrations
- `20261227195300_initial_marketplace_foundation`
- `20261227195320_harden_rls_helper_functions`
- `20261227195642_partner_operations_and_commerce`
- `20261228161000_booking_hold_expiry_foundation`
- `20261228162500_authenticated_booking_command`
- `20261228164000_move_booking_command_to_private_schema`
- `20261228165500_reserve_payment_attempt`

## Current schema
19 public tables are present. RLS is enabled on every public application table. Public read access is limited to active catalogue content; customer, salon-member and platform-operator reads are tenant-scoped. Operational mutations are intentionally not granted directly to mobile/browser clients.

## Implemented in this repository
- Typed Supabase client factory for Expo using SecureStore.
- Browser Supabase client factory for the Vite admin surface.
- Phone OTP request/verification adapter using Supabase Auth.
- RLS-scoped salon and service catalogue query functions.
- Source audit documenting the legacy Firebase integration and risks.

## Booking engine audit
- Verified the existing idempotency uniqueness constraint and staff-overlap exclusion constraint.
- Confirmed pending-payment bookings currently participate in the overlap constraint; an explicit server-side hold expiry/cleanup transition is required to avoid indefinite slot blocking.
- Confirmed booking item price/duration snapshots and check-in OTP hash/expiry/attempt columns exist.
- Added `docs/booking-engine-contract.md` with the server command contract, lifecycle invariants and test gates.

## Migration reproducibility
- The hosted project records all three migrations above, but only `20261227195642_partner_operations_and_commerce.sql` is currently mirrored in the Git repository. The initial and RLS-hardening SQL source files still need to be recovered/backfilled before a clean database can be rebuilt reproducibly. Do not fabricate these files from the live schema.

## Booking hold expiry foundation applied
- Added nullable `bookings.hold_expires_at` and a partial index for pending-payment holds.
- Added `private.expire_unpaid_booking_holds`, executable by `service_role` only; it transitions overdue pending-payment bookings to `expired`.
- Verified the column and function exist with SECURITY DEFINER; no pending-payment bookings existed at verification time.
- A trusted scheduled worker/cron invocation is still required. The expiry function is not automatically scheduled, and booking creation must set a server-defined deadline.

## Authenticated booking command applied
- Added `private.create_booking` as the SECURITY DEFINER transaction boundary with a fixed search path. The exposed `public.create_booking` wrapper is SECURITY INVOKER; both are executable by authenticated users only, and the private schema is not usable by anon.
- Derives customer identity from `auth.uid()`; validates active salon/branch, active bookable staff, service ownership/currency, staff-service assignments, future booking window and branch-local business hours.
- Calculates duration and subtotal from database catalogue rows; creates booking and immutable service snapshots atomically; sets a ten-minute hold deadline.
- Includes request fingerprinting and same-key replay behavior; a reused key with a different request is rejected.
- Verified anon cannot execute either function, authenticated can execute, private schema usage is denied to anon, and the public wrapper is SECURITY INVOKER. Supabase security advisors returned no security lints after this change.
- Deployed `bookings-create` Edge Function with `verify_jwt=true`; it validates the user session and forwards only validated booking fields to the database command. Function is ACTIVE. Not yet tested with an authenticated seeded salon/customer, concurrent requests, or a mobile client. No live bookings should be enabled yet.

## Payment attempt reservation foundation applied
- Added `private.reserve_payment_attempt`, callable only by `service_role`; anon and authenticated roles have no execute privilege.
- Locks the owned booking row, requires an active unexpired pending-payment hold, and copies the authoritative total/currency from the booking.
- Enforces payment idempotency and prevents a second active payment attempt for the same booking.
- Verified function is SECURITY DEFINER with fixed search path and execute is granted only to service_role.
- This reserves the local payment record only. Razorpay order creation, provider response persistence, payment signature verification, webhook event deduplication and booking confirmation are not implemented yet.

## Not yet production-ready
- SMS provider configuration and delivery testing.
- Cancellation policy and customer/partner cancellation commands.
- Payment order creation, signature verification and webhook reconciliation.
- Check-in OTP generation, hashing, expiry, attempt limits and verification workflow.
- Partner write APIs and platform-admin command APIs.
- Notification delivery worker, storage policies and integration tests.
- Original app source trees are not yet committed to this repository; they remain in the preserved ZIP archives.

Do not connect production users or accept payments until these workflows are implemented and tested. The schema is a foundation, not a launch-ready backend.

## Customer salon discovery (initial implementation)
- Added `listSalonDiscovery` to the backend catalog module with active-salon filtering, salon-name search, active-branch city/locality matching, exact total count, and bounded pagination (1–50 items per page).
- Kept `listActiveSalons` and `listActiveBranches` available for existing callers; branch listing now supports partial city and locality matching.
- Uses the existing public-read RLS policies; no service-role key or new database privileges are introduced.
- Committed on `chore/platform-foundation`. Not yet typechecked or exercised against seeded salons/branches, and not yet wired into the customer app.

## Salon detail and service discovery (initial implementation)
- Added `listActiveServiceCategories` for the active, ordered service-category catalogue.
- Added `getSalonDetails(slug)`, which returns only an active salon and its active branches, branch business hours, active services with category metadata, active/bookable staff with service assignments, and the latest ten published reviews plus an exact published-review count.
- Queries use the publishable client and existing public-read RLS policies. No new privileges, schema changes, payment actions, or service-role client access were added.
- Verified the corresponding relational joins and table references against the live schema. The new Supabase project currently has zero salons, branches, services, staff, and reviews, so populated-result behavior cannot yet be exercised.
- Code committed on `chore/platform-foundation`; it has not yet been typechecked or connected to the customer app.
