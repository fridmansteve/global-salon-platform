# Customer workspace foundation

The repository now contains the pnpm workspace metadata and a customer app package
manifest. These files establish the intended workspace boundary; they do **not**
mean the archived customer application has been fully imported or is buildable.

## Current staged customer screens

- `LoginOtpScreen.tsx` uses Supabase phone OTP through
  `@deaol/backend/customer-auth`.
- `UsernameSetupScreen.tsx` saves the selected username through
  `@deaol/backend/customer-profile`.
- Both screens retain the original Deaol collage/glow-sheet design direction.

## Import and verification status

The original customer archive still needs its complete source tree and image assets
copied into `apps/customer`. In particular, the navigation, context, components,
data, theme, and all referenced screens/assets must be present before the app can
be considered a complete target. The currently staged screen files depend on those
original modules.

The root workspace currently has no generated pnpm lockfile, and the customer app
has not been installed, typechecked, launched, or built. The new GitHub Actions
workflow therefore validates repository metadata and backend package export
targets only; it intentionally does not claim to validate the React Native app.

## Next verification gates

1. Import the full original customer source and assets without the duplicate nested
   archive directory.
2. Generate and commit the pnpm lockfile.
3. Install dependencies and resolve workspace/module/type errors.
4. Run TypeScript checks and an Expo development build.
5. Configure Supabase Phone Auth and SMS delivery, then test OTP with an authorized
   test account.
