# Kora Partner App (Expo React Native)

Standalone partner operations mobile application (`in.korasalon.partner`) built with Expo SDK 58, React Native 0.88, and TypeScript.

## Included Screens (17)
- **Partner Auth**: Partner Login & Mobile Verification, Email OTP Verification
- **Daily Floor Operations**: Partner Studio Home (Online/Paused toggle, live active chair session, up next queue), Bookings & Chair Queue (tabbed + stylist reassignment), Customer Check-In (4-digit OTP & QR Scanner simulation)
- **Team & Catalog**: Services & Pricing (Kora Master Catalog + studio price editor), Stylists & Shifts (On/Off Duty + add stylist)
- **Earnings & Studio Profile**: Earnings & Payouts (Period switcher, instant payout request, T+1 settlements), Studio Profile & Settings, Studio Hours (Mon-Sun + lunch break + holiday closures), Bank & GSTIN KYC, Studio Promos, Studio Info & Gallery, Reviews & Ratings, Partner Support, Customer Chats, and 1-to-1 Customer Chat.

## Run Locally
```bash
cd kora-partner-expo
npm install
npx expo start
```

## Build Standalone APK (EAS)
```bash
npm run typecheck
npx eas build --platform android --profile preview
```
