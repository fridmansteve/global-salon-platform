# Deaol — Salon & Wellness Marketplace

Deaol is a global-ready salon and wellness booking marketplace. Initial launch market: Bengaluru, India. Initial launch market: Bengaluru, India.

## Product surfaces
- `apps/customer` — customer mobile app
- `apps/partner` — salon partner mobile app
- `apps/admin` — platform operations and super-admin web app
- `packages/*` — shared domain, API, validation, UI and configuration packages
- `supabase/` — database migrations, seed data and policy documentation

## Engineering principles
- Preserve the existing product UI and screen composition; refactor infrastructure behind it.
- Supabase/PostgreSQL is the intended system of record. Clients never receive privileged keys.
- Enforce tenant isolation with PostgreSQL Row Level Security (RLS).
- Booking, availability, pricing, check-in and payment transitions are server-authoritative.
- Use idempotent operations, verified payment webhooks, auditable admin actions and UTC timestamps.
- Keep secrets out of Git. Populate local environment files from examples only.

## Stack
React Native, Expo, Expo Router, TypeScript, NativeWind (or one consistent styling system), TanStack Query, Zustand, React Hook Form, Zod, Expo SecureStore and Reanimated.

Backend: Supabase Auth, PostgreSQL, Storage, Realtime and Edge Functions. Integrate SMS, payments, maps and push through isolated adapters.

## Migration status
Foundation branch: `chore/platform-foundation`. Existing source archives are retained separately and are not overwritten. Backend migration is staged; do not remove legacy code until each replacement has passed tests and parity checks.
