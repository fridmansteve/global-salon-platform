# Partner check-in integration

The partner app must authenticate with the same Deaol Supabase project before invoking these commands. Do not trust a locally cached booking OTP, QR contents, salon ID, or booking status.

- OTP: import `verifyPartnerCheckinOtp` from `@deaol/backend/partner-checkin` and call it with `{ bookingId, code }`.
- QR: import `verifyPartnerCheckinQrPayload` from `@deaol/backend/partner-checkin` and pass the raw string returned by Expo Camera's QR scanner.
- The customer QR payload is JSON: `{ "v": 1, "booking_id": "...", "token": "..." }`. The helper parses it and calls the database verifier.
- On success, the database atomically changes `confirmed` to `in_progress` and writes `service_started_at`. Refresh the booking from Supabase; do not call the legacy Firebase chair-start mutation.
- Both OTP and QR credentials expire after 15 minutes and are one-time. OTP allows at most five attempts. A successful check-in invalidates the QR token.
- Never log the QR token or OTP, persist either credential, or accept a client-provided success flag.

The current archived partner app still uses Firebase auth and a legacy HTTP verification endpoint. It must be migrated to Supabase Auth and this shared adapter before the UI can be considered production-connected.
