

## Customer phone authentication migration (first UI slice)
- Added `packages/backend/src/customer-auth.ts` using the Expo mobile Supabase client. It reads the authenticated session from Supabase Auth (SecureStore-backed persistence), requests SMS OTP for normalized Indian mobile numbers in E.164 format (+91), verifies the SMS token, and exposes sign-out.
- Added the `@deaol/backend/customer-auth` package export.
- Added the migrated `LoginOtpScreen` at `apps/customer/src/screens/LoginOtpScreen.tsx`. It retains the original collage/glow-sheet visual structure and OTP entry flow while removing the legacy custom `X-Kora-Session`/Firebase auth path and sandbox OTP display. The six-digit code is submitted directly to Supabase Auth.
- Phone OTP is the only enabled sign-in path in this screen. Google/X buttons were removed from the migrated screen rather than leaving Firebase OAuth as a second identity system; provider OAuth can be added later through Supabase once redirect/deep-link settings are configured.
- The existing app archive still has not been fully imported into `apps/customer`; this screen is a staged migration file and is not yet a complete runnable app target. The current repo also has no root workspace manifest or customer app package manifest, so the app import path and build cannot yet be validated.
- Required before OTP can be used: enable Phone auth in the new Supabase project, configure an SMS provider and OTP template, set appropriate rate limits, and test delivery to an authorized test number. The backend client uses the existing Supabase URL and publishable key environment variables; no Firebase or service-role credentials are used by this screen.
- No live OTP was sent and no customer login was tested. Firebase remains in the archived source for Firestore data paths and other legacy integrations; this change migrates only the login screen/session path, not the rest of the app.


### Customer username persistence (database foundation)

- Added a case-insensitive unique index on `public.profiles.username` (excluding null values) in migration `20261228200000_profiles_case_insensitive_username_uniqueness.sql`; applied successfully to the new `global-salon-platform` Supabase project.
- Added `packages/backend/src/customer-profile.ts` with `saveCustomerUsername()`. It requires an authenticated Supabase user, validates the username format, upserts only the caller's own profile row, and maps unique conflicts to a user-friendly error. Exported as `@deaol/backend/customer-profile`.
- Not yet wired into the original UsernameSetup screen. The original screen still uses local state and hard-coded taken-name examples in the source archive. No live account/profile creation test or app build has been run.


### Customer username screen integration (staged UI slice)

- Added `apps/customer/src/screens/UsernameSetupScreen.tsx`, preserving the original collage/glow-sheet layout, controls, suggestions, and navigation destination while replacing the hard-coded taken-username check with the Supabase profile adapter.
- The screen validates the username format locally, then persists through `saveCustomerUsername()` before continuing. Duplicate-name conflicts are returned from the database and displayed in the existing status area; the UI no longer falsely claims that a username is globally available before the server accepts it.
- Added `expo-secure-store` to the customer workspace dependencies because the shared mobile Supabase client persists sessions with SecureStore.
- This is a staged file only: the remaining original customer source/assets have not been imported, and the full app has not been installed, typechecked, or run. No live account test has been performed.


### Customer profile read path and check-in input validation

- Added `loadCustomerProfile()` to the shared customer-profile adapter. It requires a valid Supabase Auth user, reads only that user's profile row through the authenticated client, and returns `null` when profile setup has not yet created a row.
- Corrected the booking check-in adapter's eight-digit code regex so it validates eight numeric digits rather than a literal backslash/d sequence.
- These changes are committed to the staging branch. They have not been typechecked or exercised against a signed-in test account; the complete customer app source is still not present in the repository.


### Verified phone persisted on customer profile

- Updated `saveCustomerUsername()` to persist the phone number returned by the authenticated Supabase user (`auth.user.phone`) alongside the username. The client does not accept a phone number from the username form, so this field is sourced from the verified auth identity rather than editable input.
- The profile row remains protected by the existing self-only RLS policies and the unique phone constraint. This change is committed but has not been exercised with a live verified phone session.


### Customer source import and profile editing migration

- Imported the archived customer app source tree, original screen/navigation files, UI components, data modules, theme, and assets into `apps/customer` on `chore/platform-foundation`. The original ZIP remains on `main`. A temporary GitHub Actions workflow performed the extraction and removed itself from `main`; its run completed successfully.
- Preserved the staged Supabase `LoginOtpScreen` and `UsernameSetupScreen` during import. The app's original visual assets and navigation structure were retained.
- Added `updateCustomerDisplayName()` to `packages/backend/src/customer-profile.ts`. It obtains the user from Supabase Auth, validates the display name, and upserts only the caller's own `profiles` row through the authenticated Supabase client.
- Connected `EditProfileScreen` to `loadCustomerProfile()` and `updateCustomerDisplayName()`. The display name is now loaded from and saved to Supabase. Other fields shown on that screen (email, DOB, gender, GSTIN, business name, and photo) are not in the current customer profile schema and are not represented as server-persisted; the screen explicitly tells the user those preferences remain device-local.
- Inspected the live `public.profiles` schema and confirmed the required `display_name`, `phone_e164`, and `username` columns, self-only SELECT/INSERT/UPDATE RLS policies, and case-insensitive username uniqueness index are present.
- Security advisor currently reports one warning: leaked-password protection is disabled. This is not a blocker specific to phone OTP, but should be reviewed before enabling password-based authentication.
- No authenticated customer profile update has been exercised with a real test user. No app typecheck, Expo build, or end-to-end test has been run. Legacy Firebase Auth/Firestore imports remain in the customer source and are still used by other screens and booking/profile state; the app is not yet fully migrated to Supabase.


### Customer favorites Supabase command

- Added migration `20261228213000_customer_favorites_command.sql` and applied it to the new Deaol Supabase project.
- Added `private.set_customer_favorite(uuid, boolean)` as a fixed-search-path SECURITY DEFINER command that derives the customer ID from `auth.uid()`, validates that the target salon is active, and inserts/deletes only the caller's own favorite.
- Added a public SECURITY INVOKER wrapper. Anonymous execution is revoked; authenticated execution is granted. The underlying table remains without direct client write policies.
- Added `listCustomerFavoriteSalonIds()` and `setCustomerFavorite()` to `packages/backend/src/catalog.ts`.
- Verified function privileges: anon cannot execute either function; authenticated can. Security advisor continues to report only the existing leaked-password-protection warning.
- The legacy Favorites UI and AppState still use mock salon IDs/local state, so they are deliberately not wired to these UUID-based database methods yet. First migrate salon discovery/details to real Supabase salon and branch IDs, then connect favorite buttons without mixing mock IDs with production identifiers.
- No authenticated favorite mutation was exercised with a test user; this is database and adapter foundation only.


### Customer salon discovery — first Supabase UI slice

- Connected `DiscoverScreen` to `listSalonDiscovery`, `listActiveBranches`, and `listActiveServices` from the shared backend package.
- The screen now renders active Bengaluru salon records returned by the new Supabase project rather than the hard-coded `DISCOVER_SALONS` list. Service starting prices are derived from the lowest active service price in minor units; if no service price is available, the UI says "Price on request".
- Connected discovery favorite toggles to `listCustomerFavoriteSalonIds` and `setCustomerFavorite`. Optimistic UI is rolled back if the server command fails.
- Preserved the existing discovery card layout and local image assets as temporary visual fallbacks. Ratings, travel ETAs, offer badges, and distance ranking are not fabricated; production discovery data does not yet include these fields.
- Added loading and error states. Current Supabase project contains one active salon, one active branch, two active services and one bookable staff record. This is seed data, not a populated marketplace.
- Salon details, service selection and booking still use legacy/mock screen state and are not yet connected. The next slice must connect the details screen to the selected salon UUID and its real branch/services/staff before enabling booking.
- No Android build or TypeScript validation has been run in this environment. Runtime behavior and authenticated favorite mutations remain unverified.
