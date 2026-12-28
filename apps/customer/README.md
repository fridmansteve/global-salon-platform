# Deaol Customer App

React Native / Expo customer application workspace. The original customer UI source, screens, components, navigation, theme and assets have been imported from the archived Kora Expo project. The customer app is the active development priority; partner-app implementation is paused until the customer release is tested and approved.

## Verified repository state

- Customer workspace exists at `apps/customer` and uses the shared `@deaol/backend` workspace package.
- The app is configured for Expo and loads DM Sans / DM Mono fonts.
- The customer navigation includes onboarding, home, discovery, salon details, service selection, date/time selection, review, payment, booking confirmation, bookings, profile, offers, notifications and account/support screens.
- Phone OTP and username setup screens call the Supabase-backed `@deaol/backend/customer-auth` and `@deaol/backend/customer-profile` modules.
- The customer typecheck and repository metadata workflows passed on the current `chore/platform-foundation` branch revision at the time this file was updated.

## Release blockers — do not treat the app as production-ready

1. **Legacy Firebase remains in the customer runtime.** `src/context/AppStateContext.tsx`, `src/lib/firebase.ts` and `src/lib/koraApi.ts` still import or call Firebase Auth / Firestore. The imported source must be migrated to the shared Supabase backend before the Firebase project can be retired.
2. **Demo state is still present.** The app state initializes with sample customer details, a sample salon and a sample booking/check-in code. Replace demo defaults with authenticated profile and live booking data; never expose a demo check-in credential as a real booking.
3. **Booking vertical slice needs end-to-end integration.** Connect discovery, branch/service/staff selection, real availability, slot holds, booking creation, Razorpay native checkout, server-side payment verification, QR/manual OTP check-in and booking status refresh to the Supabase backend. The server must remain authoritative for prices, availability, payment and booking status.
4. **Account features need persistence review.** Verify profile edits, favorites, saved addresses, offers, wallet, notifications, invoices, support and cancellation/rescheduling against real backend data and ownership policies. Do not present local-only/demo actions as completed server actions.
5. **Remove partner-only screens and state from the customer app release.** Partner onboarding components/routes currently exist in the customer source tree; keep the partner app as a separate deliverable and remove these from the customer navigation/runtime when safe.
6. **Build and device QA are still required.** A successful TypeScript check is not an Android build or a functional test. Produce an installable Android build and test the complete customer journey on a real device before release.

## Development checks

From the repository root:

```bash
pnpm install --no-frozen-lockfile
pnpm typecheck:backend
pnpm typecheck:customer
```

Configure `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for the app environment. Never put a Supabase service-role key or Razorpay secret in the mobile app. Use server-side Edge Functions for privileged operations and payment verification.

## Release acceptance criteria

- New customer can register and sign in with Indian phone OTP.
- Username and profile are loaded from and saved to the authenticated customer's own profile.
- Discovery shows active salons and branches from Supabase, with real service and stylist availability.
- Booking creation revalidates availability and prices server-side; retries are idempotent.
- Razorpay checkout is opened natively and payment signature is verified server-side before confirmation.
- Customer can see booking status, invoice and a booking-specific QR/manual check-in code; no static demo code is accepted.
- Check-in starts the service timer from the authoritative server timestamp.
- Cancellation/rescheduling and all account data are persisted and ownership-checked.
- Android install build and full-device regression test pass.

**Current status:** Source imported and TypeScript checks passing; functional migration, Firebase removal, Android build and end-to-end QA remain outstanding.
