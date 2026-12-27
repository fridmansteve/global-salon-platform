# Platform Architecture

## Runtime boundaries
- Customer and partner clients are Expo/React Native applications using Expo Router.
- Admin/owner operations are web applications; share domain contracts, not mobile navigation.
- Supabase is the source of truth for identity, tenant-scoped data and transactional records.
- Edge Functions own privileged workflows and third-party integrations. Service-role keys are server-only.

## Client state
- TanStack Query: remote data, caching, invalidation and safe optimistic updates.
- Zustand: ephemeral cross-screen UI state; never a second database.
- React Hook Form + Zod: form state and runtime validation.
- Expo SecureStore: device-held session material; never payment secrets.
- Reanimated: purposeful transitions, reduced-motion support and performant gestures.

## Booking invariants
1. Availability is computed by trusted server/database logic.
2. Slot reservation and booking creation are atomic and prevent overlapping bookings.
3. Price, duration, discounts, taxes and currency are recomputed server-side.
4. Payment state changes only after a verified provider webhook or trusted reconciliation.
5. Check-in OTPs are short-lived, hashed at rest, rate-limited and verified server-side.
6. Every mutation is authorized and tenant-scoped; admin overrides are audited.
7. Mutations use idempotency keys to make retries safe.

## Data and global readiness
- PostgreSQL UUIDs; money stored as integer minor units plus ISO 4217 currency.
- Store instants in UTC; retain the salon's IANA timezone for business hours/display.
- Model country, region, locale, tax treatment and payment provider as data/configuration.
- Begin in a region close to launch. Global expansion needs deliberate data-residency and latency planning; do not assume active-active writes.

## Security
- Enable RLS on every exposed table.
- Deny by default; policies verify identity and tenant membership.
- Keep privileged keys and webhook secrets in Supabase Edge Function secrets.
- Verify webhook signatures, rate-limit sensitive flows, validate inputs and write audit events.
- Never trust client-generated booking IDs, OTPs, payment success or slot locks.

## Migration strategy
Preserve legacy archives and existing screens. Migrate vertical slices in order: auth/profile, catalogue, availability/booking, payment, partner operations, admin. Add schema, RLS, Edge Functions and integration tests before switching each screen. Remove Firebase/backend code only after parity, security and regression tests pass. Blanket deletion before replacement would break product behavior.

## External setup dependency
A Supabase project cannot be provisioned or linked without account-owner authorization and project credentials. Configure the public URL and anon key in app environments; configure privileged secrets only in Supabase. Never commit credentials.
