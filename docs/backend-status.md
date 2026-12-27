# Backend implementation status

Supabase project: `global-salon-platform`  
Region: `ap-south-1` (Mumbai)  
Project ref: `fuykgtfnbimjxdgqjlya`

## Applied database migrations
- `20261227195300_initial_marketplace_foundation`
- `20261227195320_harden_rls_helper_functions`
- `20261227195642_partner_operations_and_commerce`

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
- Added `public.create_booking` as a SECURITY DEFINER transaction boundary with a fixed search path; execution is granted to authenticated users and revoked from anon/public.
- Derives customer identity from `auth.uid()`; validates active salon/branch, active bookable staff, service ownership/currency, staff-service assignments, future booking window and branch-local business hours.
- Calculates duration and subtotal from database catalogue rows; creates booking and immutable service snapshots atomically; sets a ten-minute hold deadline.
- Includes request fingerprinting and same-key replay behavior; a reused key with a different request is rejected.
- Verified anon cannot execute, authenticated can execute, and the function has SECURITY DEFINER with fixed search_path. The unauthenticated guard check returned without an unexpected-success exception.
- Not yet tested with an authenticated seeded salon/customer, concurrent requests, or a mobile client. No live bookings should be enabled yet.

## Not yet production-ready
- SMS provider configuration and delivery testing.
- Server-authoritative booking creation and cancellation policy workflow.
- Payment order creation, signature verification and webhook reconciliation.
- Check-in OTP generation, hashing, expiry, attempt limits and verification workflow.
- Partner write APIs and platform-admin command APIs.
- Notification delivery worker, storage policies and integration tests.
- Original app source trees are not yet committed to this repository; they remain in the preserved ZIP archives.

Do not connect production users or accept payments until these workflows are implemented and tested. The schema is a foundation, not a launch-ready backend.
