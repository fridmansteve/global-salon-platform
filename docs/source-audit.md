# Legacy source audit — 27 December 2026

## Inputs reviewed
- Customer Expo archive: `kora-expo (12).zip`
- Salon partner Expo archive: `kora-partner-expo (3).zip`
- Admin web archive: `admin-panel.zip`

The archives remain preserved in the user's Library and were not modified.

## Current source shape
- Customer: Expo / React Native / TypeScript, React Navigation, Firebase Auth + Firestore, a large `src/lib/koraApi.ts` integration module.
- Partner: Expo / React Native / TypeScript, React Navigation, Firebase Auth + Firestore, `src/lib/partnerApi.ts`.
- Admin: React + Vite + TypeScript, Firebase client, Express server in `server.ts`, plus a Firebase-oriented backend adapter.

## Confirmed migration risks
1. The customer app combines direct Firestore access and HTTP calls to a custom API.
2. Customer booking creation writes client-provided price/status fields and generates a check-in OTP in the client. These must move behind trusted server/database logic.
3. Customer payment flow writes payment-order metadata directly to Firestore in addition to server API calls.
4. Partner app still uses Firebase client integration and partner-specific API logic.
5. Admin has a custom Express API that verifies Firebase ID tokens and a hard-coded admin email.
6. Admin server falls back to a random per-process QR signing secret if an environment secret is absent; this breaks stable verification across restarts and instances.
7. Legacy Firebase config/rules and archive JSON files are bundled in the admin source archive.

## Migration policy
- Preserve screens, navigation, assets and styling. Do not redesign.
- Keep the three archives as immutable rollback references.
- Replace data/auth adapters in vertical slices, not by mass search-and-replace.
- Never port client-generated OTPs, prices, payment-success flags or slot locks as trusted data.
- Remove Firebase dependencies/config only after each app's replacement is integrated and regression-checked.
- Keep all privileged credentials server-side in Supabase Edge Function secrets.

## Verification boundary
This is a static source review of the three supplied archives. It is not a live penetration test, production deployment test, or end-to-end device test. The current GitHub repository does not yet contain the original app source trees.
