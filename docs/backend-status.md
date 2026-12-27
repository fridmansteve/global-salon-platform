

## Customer checkout client adapter (first integration slice)
- Added `packages/backend/src/checkout.ts` with typed client methods for `bookings-create`, `payments-create-order`, and `payments-verify`. The mobile client invokes Supabase Edge Functions with its persisted authenticated session; no service-role credential is present in the client package.
- Booking creation accepts branch, service, staff, start time and a caller-persisted idempotency key only. It does not accept price, discount, tax, currency or payment status from the client. The server derives the amount from active service records.
- Razorpay order creation accepts a booking ID and a stable payment-attempt idempotency key. Amount and currency are returned by the server-created order. Verification sends only Razorpay's payment ID, order ID and checkout signature; the server performs signature and provider API verification.
- Exported the adapter as `@deaol/backend/checkout` and declared `expo-crypto` for the mobile package. Stable idempotency keys are required parameters so the app can persist and reuse them after retries.
- This is a backend-client integration slice only. It does not yet wire the archived customer screen, add the Razorpay native checkout SDK, or enable customer payments. No build/typecheck or live invocation has been performed.

## Archived customer checkout audit (source archive reviewed; not yet migrated)
- The archived customer app still uses Firebase Auth/Firestore and local hard-coded booking/service data. Its current `completeBookingCheckout` creates a booking ID and 4-digit check-in OTP on the client, confirms a legacy slot lock, writes a Firestore booking document, then calls the legacy `createAndVerifyBookingPayment` API.
- Critical legacy behavior: if online payment verification fails, the function still falls through and returns `{ ok: true }`, while setting `paidOnline: true`. This can display a successful booking despite failed or unverified payment.
- The current payment screen also exposes a “Pay at Salon” action. The new backend currently supports pending-payment holds and Razorpay online payment; no pay-at-salon settlement/confirmation workflow has been designed or implemented.
- Do not connect the old `completeBookingCheckout` to the new UI unchanged. The payment screen must be fail-closed: no booking confirmation until the backend returns a verified captured payment and confirmed booking status. Pay-at-salon must stay unavailable until its separate workflow is built.
- The source archives remain preserved in the Library and have not been modified. They are not yet committed as app source trees in this repository. The checkout adapter is therefore not yet imported by the customer app.
