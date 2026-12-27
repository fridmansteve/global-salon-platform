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
- `20261228170000_attach_razorpay_order_securely`
- `20261228173000_branch_availability_lookup`
- `20261228173500_harden_availability_rpc`
- `20261228180000_booking_cancellation_command`
- `20261228190000_booking_checkin_otp_and_service_timer`

## Current schema
19 public tables are present. RLS is enabled on every public application table. Public read access is limited to active catalogue content; customer, salon-member and platform-operator reads are tenant-scoped. Operational mutations are intentionally not granted directly to mobile/browser clients.

## Implemented in this repository
- Typed Supabase client factory for Expo using SecureStore.
- Browser Supabase client factory for the Vite admin surface.
- Phone OTP request/verification adapter using Supabase Auth.
- RLS-scoped salon and service catalogue query functions.
- Branch availability query adapter for customer booking discovery.
- Authenticated booking cancellation adapter with audited status transition.
- Customer check-in-code issuance and salon-member verification adapters.
- Source audit documenting the legacy Firebase integration and risks.

## Booking engine audit
- Verified the existing idempotency uniqueness constraint and staff-overlap exclusion constraint.
- Confirmed pending-payment bookings currently participate in the overlap constraint; an explicit server-side hold expiry/cleanup transition is required to avoid indefinite slot blocking.
- Confirmed booking item price/duration snapshots and check-in OTP hash/expiry/attempt columns exist.
- Added `docs/booking-engine-contract.md` with the server command contract, lifecycle invariants and test gates.

## Migration reproducibility
- The hosted project records the initial schema and RLS-hardening migrations, but their original SQL source files are not mirrored in this repository. Do not fabricate those historical files from the live schema.
- Subsequent migrations for partner operations, booking holds, booking creation, payment reservation/order attachment and availability are mirrored in the repository.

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

## Branch availability lookup applied
- Added `public.get_branch_availability` backed by a fixed-search-path private SECURITY DEFINER read helper. The public RPC is SECURITY INVOKER; the private helper is in the non-exposed schema and returns only public availability data.
- Validates active salon/branch, selected active services and currency, unique service IDs, optional active/bookable stylist, and the supported date window.
- Builds 15-minute candidate starts from the branch's local business hours and the authoritative combined service duration; converts local starts/ends to timestamptz using the branch timezone.
- A candidate is returned only when an active/bookable stylist is assigned to every selected service and no overlapping confirmed/in-progress booking or unexpired pending-payment hold exists.
- Omitting a stylist returns candidates for all qualified stylists; passing a stylist ID filters to that stylist.
- Verified function privileges and that the public wrapper is SECURITY INVOKER. Security advisors returned no lints after hardening.
- Availability is advisory, not a reservation. `create_booking` still revalidates and atomically enforces overlap at booking time.
- The live project currently has no seeded salons, branches, services, staff or bookings, so populated slot results and concurrency behavior cannot yet be exercised.

## Customer salon discovery (initial implementation)
- Added `listSalonDiscovery` to the backend catalog module with active-salon filtering, salon-name search, active-branch city/locality matching, exact total count, and bounded pagination (1–50 items per page).
- Kept `listActiveSalons` and `listActiveBranches` available for existing callers; branch listing supports partial city and locality matching.
- Uses the existing public-read RLS policies; no service-role key or new database privileges are introduced.
- Committed on `chore/platform-foundation`. Not yet typechecked or exercised against seeded salons/branches, and not yet wired into the customer app.

## Salon detail and service discovery (initial implementation)
- Added `listActiveServiceCategories` for the active, ordered service-category catalogue.
- Added `getSalonDetails(slug)`, which returns only an active salon and its active branches, branch business hours, active services with category metadata, active/bookable staff with service assignments, and the latest ten published reviews plus an exact published-review count.
- Queries use the publishable client and existing public-read RLS policies. No new privileges, schema changes, payment actions, or service-role client access were added.
- Verified the corresponding relational joins and table references against the live schema. The new Supabase project currently has zero salons, branches, services, staff, and reviews, so populated-result behavior cannot yet be exercised.
- Code committed on `chore/platform-foundation`; it has not yet been typechecked or connected to the customer app.

## Booking cancellation command applied
- Added cancellation metadata columns to bookings: timestamp, actor user ID and optional reason.
- Added `private.cancel_booking` as a fixed-search-path SECURITY DEFINER transaction command. It derives the actor from `auth.uid()`, locks the booking row, and allows only the booking customer or an active salon owner/manager to cancel.
- Customers may cancel pending-payment or confirmed bookings only before the appointment starts. Active salon owners/managers may cancel pending-payment or confirmed bookings. Repeated cancellation is idempotent and does not create duplicate audit events.
- Writes `booking.cancelled` to `audit_logs` in the same transaction; no direct table mutation privileges are granted to clients. The public RPC wrapper is SECURITY INVOKER and authenticated-only.
- Supabase security advisor returned no lints; function grants verified (anon denied, authenticated allowed). Live role-based invocation tests remain outstanding because no test users/bookings are seeded.
- Cancellation policy fees, refund handling and customer-facing cutoff windows are intentionally not invented. This command changes booking status only; it does not initiate or promise a refund.

## Booking check-in OTP and service timer applied
- Added `bookings.service_started_at` as the server timestamp for the service timer and `booking_checkins.issued_at` for reissue throttling.
- Customer-only `issue_booking_checkin_code` requires the booking to be confirmed, generates an eight-digit code server-side, returns it to the authenticated customer, and stores only a salted digest. Codes expire after 15 minutes; replacement requests are throttled for 30 seconds; issuing a replacement invalidates the prior code.
- Salon owner, manager or active staff member can call `verify_booking_checkin`. The command locks the booking and challenge, rejects expired/locked challenges, counts failed attempts (maximum five), and atomically transitions `confirmed` to `in_progress` while recording `service_started_at` and an audit event.
- Both public RPCs are SECURITY INVOKER wrappers over fixed-search-path private SECURITY DEFINER commands. Anonymous execution is denied; authenticated execution is granted. Supabase security issues check returned no findings.
- The customer app should display the returned code and show the elapsed service timer from `service_started_at` once status is `in_progress`. No raw code is persisted in the database; if the customer loses it, they must request a replacement after the cooldown.
- Role-based invocation, expiry, attempt-lockout and concurrency tests remain outstanding because the project has no seeded test users or bookings. This is implemented backend logic, not yet integrated into either mobile app.

## Not yet production-ready
- SMS provider configuration and delivery testing.
- Cancellation policy and customer/partner cancellation commands.
- Razorpay order creation, server-side payment signature verification and webhook reconciliation are implemented in the backend foundation, but remain untested with a real authenticated booking/payment and must not be enabled for customers yet.
- Check-in OTP end-to-end tests, customer/partner UI integration and service timer display.
- Partner write APIs and platform-admin command APIs.
- Notification delivery worker, storage policies and integration tests.
- Original app source trees are not yet committed to this repository; they remain in the preserved ZIP archives.

Do not connect production users or accept payments until these workflows are implemented and tested. The schema is a foundation, not a launch-ready backend.


## Razorpay payment processing (backend implementation; not yet end-to-end tested)
- Payment provider decision: Razorpay only. Cashfree is not part of this integration.
- `payments-create-order` remains an authenticated Edge Function. It reserves the payment attempt from database-derived booking amount/currency, creates a Razorpay order server-side, and attaches the provider order ID. Razorpay credentials remain server-side.
- Added `payments-verify` (JWT required). It loads the customer's stored payment order, verifies the checkout HMAC signature using the server-side API secret, fetches the payment directly from Razorpay, and checks order ID, amount, currency and provider status before applying any state change.
- Added `razorpay-webhook` (JWT disabled by design; authenticates using `X-Razorpay-Signature` over the exact raw request body). It checks the event ID, fetches the payment directly from Razorpay's API, and reconciles only supported payment events.
- Added a private, service-role-only event processor and public SECURITY INVOKER wrapper granted only to `service_role`. It validates amount/currency/order/payment consistency, deduplicates event IDs, prevents status regression, and confirms a booking only after a provider-reported captured payment while the booking hold is still active.
- If Razorpay captures payment after the booking hold expires, the payment is recorded as captured but the booking is not confirmed; this requires operational refund/reconciliation handling.
- Supabase security advisor returned no lints after the payment command wrappers were added. Edge Functions `payments-verify` and `razorpay-webhook` are ACTIVE.
- Remaining gates: confirm the webhook secret is present without exposing it, test signature rejection and duplicate delivery, run a real low-value Razorpay live transaction only when deliberately authorized, verify captured-payment booking confirmation, and implement refund/reconciliation workflows. No app checkout UI is wired yet, and no production payment launch is approved.
