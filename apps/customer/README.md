# Deaol Customer App

React Native / Expo customer application workspace. The initial migration preserves the original customer UI source and moves data/auth operations incrementally to the shared Supabase backend.

## Current migration status

- Customer phone OTP screen is staged in `src/screens/LoginOtpScreen.tsx` and calls `@deaol/backend/customer-auth`.
- The remaining original customer source tree and image assets have not yet been imported into this repository. The app is therefore not runnable or build-verified yet.
- Firebase-backed screens and data adapters remain legacy until each vertical slice is migrated. Do not enable production checkout or accept payments from this staged workspace.

## Setup

From the repository root, install the pnpm workspace dependencies, then configure the public Supabase URL and publishable key using the backend package's documented environment setup. Never place a service-role key or Razorpay secret in this app.
