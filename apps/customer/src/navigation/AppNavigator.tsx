import React from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SplashScreen } from '../screens/SplashScreen';
import { LoginOtpScreen } from '../screens/LoginOtpScreen';
import { UsernameSetupScreen } from '../screens/UsernameSetupScreen';
import { LocationPermissionScreen } from '../screens/LocationPermissionScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { DiscoverScreen } from '../screens/DiscoverScreen';
import { DiscoverMapScreen } from '../screens/DiscoverMapScreen';
import { SalonDetailsScreen } from '../screens/SalonDetailsScreen';
import { SelectServicesScreen } from '../screens/SelectServicesScreen';
import { SelectDateTimeScreen } from '../screens/SelectDateTimeScreen';
import { ReviewBookingScreen } from '../screens/ReviewBookingScreen';
import { PaymentScreen } from '../screens/PaymentScreen';
import { BookingConfirmationScreen } from '../screens/BookingConfirmationScreen';
import { BookingsScreen } from '../screens/BookingsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { OffersScreen } from '../screens/OffersScreen';
import { FavoritesScreen } from '../screens/FavoritesScreen';
import { PaymentMethodsScreen } from '../screens/PaymentMethodsScreen';
import { SavedAddressesScreen } from '../screens/SavedAddressesScreen';
import { HelpSupportScreen } from '../screens/HelpSupportScreen';
import { LegalScreen } from '../screens/LegalScreen';
import { EditProfileScreen } from '../screens/EditProfileScreen';
import { KoraWalletScreen } from '../screens/KoraWalletScreen';
import { ReferEarnScreen } from '../screens/ReferEarnScreen';
import { StylistChatScreen } from '../screens/StylistChatScreen';
import { InvoiceScreen } from '../screens/InvoiceScreen';
import { BookingCancelledScreen } from '../screens/BookingCancelledScreen';
import { RescheduleBookingScreen } from '../screens/RescheduleBookingScreen';
import { BookingRescheduledScreen } from '../screens/BookingRescheduledScreen';
import { BookingCompletedScreen } from '../screens/BookingCompletedScreen';
import { LiveChatSupportScreen } from '../screens/LiveChatSupportScreen';
import { SupportTicketsScreen } from '../screens/SupportTicketsScreen';
import { PartnerOnboardTermsScreen } from '../screens/PartnerOnboardTermsScreen';
import { PartnerOnboardTypeScreen } from '../screens/PartnerOnboardTypeScreen';
import { PartnerOnboardCatalogScreen } from '../screens/PartnerOnboardCatalogScreen';
import { PartnerOnboardMediaScreen } from '../screens/PartnerOnboardMediaScreen';
import { PartnerOnboardEmailScreen } from '../screens/PartnerOnboardEmailScreen';
import { PartnerOnboardKycScreen } from '../screens/PartnerOnboardKycScreen';
import { PartnerOnboardBankScreen } from '../screens/PartnerOnboardBankScreen';
import { PartnerOnboardStatusScreen } from '../screens/PartnerOnboardStatusScreen';
import { PartnerApprovedScreen } from '../screens/PartnerApprovedScreen';
import { colors } from '../theme/tokens';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const KoraNavTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.glowBase,
    card: colors.darkSurfaceContainerLow,
    text: colors.darkOnSurface,
    border: colors.darkOutlineVariant,
    primary: colors.darkPrimary,
  },
};

export function AppNavigator() {
  return (
    <NavigationContainer theme={KoraNavTheme}>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.glowBase },
          animation: 'slide_from_right',
        }}
      >
        {/* Batch 1 — Exact Uploaded Sequence */}
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="LoginOtp" component={LoginOtpScreen} />
        <Stack.Screen name="UsernameSetup" component={UsernameSetupScreen} />
        <Stack.Screen name="LocationPermission" component={LocationPermissionScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />

        {/* Batch 2 — Exact Uploaded Sequence */}
        <Stack.Screen name="Discover" component={DiscoverScreen} />
        <Stack.Screen name="DiscoverMap" component={DiscoverMapScreen} />
        <Stack.Screen name="SalonDetails" component={SalonDetailsScreen} />
        <Stack.Screen name="SelectServices" component={SelectServicesScreen} />
        <Stack.Screen name="SelectDateTime" component={SelectDateTimeScreen} />
        <Stack.Screen name="ReviewBooking" component={ReviewBookingScreen} />
        <Stack.Screen name="Payment" component={PaymentScreen} />
        <Stack.Screen name="BookingConfirmation" component={BookingConfirmationScreen} />

        {/* Batch 3 — Exact Uploaded Sequence */}
        <Stack.Screen name="Bookings" component={BookingsScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="Offers" component={OffersScreen} />
        <Stack.Screen name="Favorites" component={FavoritesScreen} />
        <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} />
        <Stack.Screen name="SavedAddresses" component={SavedAddressesScreen} />
        <Stack.Screen name="HelpSupport" component={HelpSupportScreen} />
        <Stack.Screen name="Legal" component={LegalScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="KoraWallet" component={KoraWalletScreen} />
        <Stack.Screen name="ReferEarn" component={ReferEarnScreen} />

        {/* Batch 4 — Final Uploaded Sequence */}
        <Stack.Screen name="BookingDetails" component={BookingConfirmationScreen} />
        <Stack.Screen name="BookingCancelled" component={BookingCancelledScreen} />
        <Stack.Screen name="BookingCompleted" component={BookingCompletedScreen} />
        <Stack.Screen name="StylistChat" component={StylistChatScreen} />
        <Stack.Screen name="SupportTickets" component={SupportTicketsScreen} />
        <Stack.Screen name="LiveChatSupport" component={LiveChatSupportScreen} />
        <Stack.Screen name="Invoice" component={InvoiceScreen} />
        <Stack.Screen name="RescheduleBooking" component={RescheduleBookingScreen} />
        <Stack.Screen name="BookingRescheduled" component={BookingRescheduledScreen} />

        {/* Partner Onboarding Flow (9 screens) */}
        <Stack.Screen name="OwnerOnboarding" component={PartnerOnboardTermsScreen} />
        <Stack.Screen name="PartnerOnboardTerms" component={PartnerOnboardTermsScreen} />
        <Stack.Screen name="PartnerOnboardType" component={PartnerOnboardTypeScreen} />
        <Stack.Screen name="PartnerOnboardCatalog" component={PartnerOnboardCatalogScreen} />
        <Stack.Screen name="PartnerOnboardMedia" component={PartnerOnboardMediaScreen} />
        <Stack.Screen name="PartnerOnboardEmail" component={PartnerOnboardEmailScreen} />
        <Stack.Screen name="PartnerOnboardKyc" component={PartnerOnboardKycScreen} />
        <Stack.Screen name="PartnerOnboardBank" component={PartnerOnboardBankScreen} />
        <Stack.Screen name="PartnerOnboardStatus" component={PartnerOnboardStatusScreen} />
        <Stack.Screen name="PartnerApproved" component={PartnerApprovedScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
