# Booking engine implementation contract

Status: design and schema audit complete; write workflow not deployed.

## Current database facts verified
- `bookings` stores customer, salon, branch, optional staff, start/end timestamps, timezone, currency, subtotal/discount/tax/total in minor units, status and an idempotency key.
- `bookings(customer_id, idempotency_key)` is unique.
- `bookings_staff_no_overlap` is a GiST exclusion constraint on staff and the half-open time range. It excludes cancelled and expired bookings; pending-payment bookings therefore reserve a staff slot until their status changes.
- `booking_items` stores service-name, duration, unit-price and currency snapshots.
- `booking_checkins` stores an OTP hash, expiry, verification timestamp and attempt counter; there is no client write policy.
- Direct client writes to bookings, booking items, check-ins and payments are not enabled by the current RLS policies.
- Branch business hours are stored by weekday and local wall-clock time. Branches have an IANA timezone and currency.

## Required booking command contract
The customer client may submit only:
- branch ID
- selected service IDs
- staff ID (required for deterministic slot protection)
- requested start timestamp
- idempotency key
- optional customer note

The server must derive and validate:
1. Authenticated customer identity from the verified Supabase JWT, never from request JSON.
2. Active salon and branch relationship.
3. Every selected service belongs to that salon, is active, and uses the branch currency.
4. Staff is active/bookable, belongs to the same salon, and is assigned every selected service.
5. Duration and line prices from current database service rows; the client never supplies totals.
6. Local business-hour fit using the branch timezone and weekday. Reject closed days and appointments outside opening hours.
7. End timestamp from the sum of service durations.
8. Slot collision through the existing exclusion constraint, inside the same transaction as booking and item inserts.
9. Idempotent retry: return the existing booking for the same customer/key; reject reuse of a key with a materially different request.
10. Explicit pricing policy for discounts and taxes. Until tax and promotion rules are configured, do not silently invent a tax rate or accept a client-provided tax/discount.

## Lifecycle and payment invariants
- Booking starts as `pending_payment`; only a verified payment provider event may move it to `confirmed`.
- Payment order amount/currency must be copied from the persisted booking, not request payload.
- Verify provider webhook signatures against the raw request body; persist provider event/order/payment IDs with uniqueness and idempotent handling.
- Pending-payment reservations need a short server-defined expiry and a cleanup transition to `expired`; otherwise the current overlap constraint can hold a slot indefinitely.
- Cancellation must be a server command with policy checks and an audited status transition.
- Generate check-in codes with a cryptographically secure random source on the server, store only a keyed hash, enforce expiry and attempt limits, and reveal the code only to the customer through an authorized response.
- Verify the code server-side before changing a confirmed booking to `in_progress`; record verification and audit metadata atomically.

## Deployment gates
- Do not expose a privileged service-role key to any client.
- Prefer a JWT-verified Edge Function as the public command boundary, plus a narrowly scoped database transaction function. Any `SECURITY DEFINER` function must live in the non-exposed `private` schema, set a fixed search path, validate `auth.uid()`, and have execute privileges explicitly restricted.
- Add tests for unauthenticated access, cross-customer access, cross-salon IDs, inactive services/staff, wrong currency, closed hours, overlapping concurrent requests, idempotent retries, payment replay and OTP brute-force limits.
- No booking/payment/check-in command is considered complete until automated tests and a real provider sandbox verification pass.
