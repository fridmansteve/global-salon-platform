# Partner check-in integration

The partner app must authenticate with the Deaol Supabase project before invoking these commands. A verified phone number alone is not enough: the account must also have an active `owner`, `manager`, or `staff` membership in `salon_members`.

## Authentication

- Request the SMS code with `requestPartnerPhoneOtp(indianTenDigitPhone)`.
- Verify with `verifyPartnerPhoneOtp(indianTenDigitPhone, code)`.
- The verification helper signs out accounts that do not have an active salon membership.
- Load available studios with `listPartnerSalonMemberships()`; do not trust a salon ID stored in local state without checking membership.
- Load the booking list with `listPartnerCheckinBookings(salonId)`. After a check-in attempt, refresh one booking with `getPartnerCheckinBooking(bookingId)`; its `service_started_at` is the authoritative timer start.

## Select the booking before OTP verification

The four-digit OTP is scoped to a specific booking. It is deliberately **not** possible to search every booking by trying the same four digits against many booking IDs.

1. Load the member-visible confirmed/in-progress bookings with `listPartnerCheckinBookings(salonId)`.
2. The partner selects the customer booking from that list (or opens check-in from that booking's details).
3. Pass the selected booking ID and four-digit code to `verifyPartnerCheckinOtp({ bookingId, code })`.

The database checks active salon membership, booking state, code expiry and attempt count. It atomically changes a confirmed booking to `in_progress` and writes `service_started_at`.

## QR alternative

- Import `verifyPartnerCheckinQr(rawPayload)` from `@deaol/backend/partner-checkin`.
- Pass the raw JSON string returned by Expo Camera's QR scanner.
- The customer QR payload is JSON: `{ "v": 1, "booking_id": "...", "token": "..." }`.
- The adapter validates the payload shape and the database validates the one-time token, expiry, booking and salon membership.

## Security requirements

- Never compare OTPs or QR tokens against local booking objects.
- Never persist or log either credential.
- Never call the legacy `verifyCheckinPassApi` endpoint or the Firebase `startBookingChair` mutation.
- After success, refresh the booking from Supabase and use the server's `service_started_at` as the service timer base.
- OTP and QR credentials expire after 15 minutes and are one-time. OTP verification allows at most five attempts. A successful check-in invalidates the QR token.
- Do not show a local success state unless the database command returns success.

The archived partner UI still uses Firebase auth and its legacy HTTP check-in endpoint. The shared adapter is ready, but the UI must be migrated and tested with an authenticated partner account before partner check-in is production-connected.
