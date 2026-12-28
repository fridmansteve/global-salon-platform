import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { PartnerStackParamList } from './types';
import { PartnerLoginScreen } from '../screens/PartnerLoginScreen';
import { PartnerEmailOtpScreen } from '../screens/PartnerEmailOtpScreen';
import { PartnerHomeScreen } from '../screens/PartnerHomeScreen';
import { PartnerBookingsScreen } from '../screens/PartnerBookingsScreen';
import { PartnerCheckinScreen } from '../screens/PartnerCheckinScreen';
import { PartnerServicesScreen } from '../screens/PartnerServicesScreen';
import { PartnerStylistsScreen } from '../screens/PartnerStylistsScreen';
import { PartnerPayoutsScreen } from '../screens/PartnerPayoutsScreen';
import { PartnerStudioScreen } from '../screens/PartnerStudioScreen';
import { PartnerHoursScreen } from '../screens/PartnerHoursScreen';
import { PartnerBankKycScreen } from '../screens/PartnerBankKycScreen';
import { PartnerPromosScreen } from '../screens/PartnerPromosScreen';
import { PartnerGalleryScreen } from '../screens/PartnerGalleryScreen';
import { PartnerReviewsScreen } from '../screens/PartnerReviewsScreen';
import { PartnerSupportScreen } from '../screens/PartnerSupportScreen';
import { PartnerMessagesScreen } from '../screens/PartnerMessagesScreen';
import { PartnerChatScreen } from '../screens/PartnerChatScreen';

const Stack = createNativeStackNavigator<PartnerStackParamList>();

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="PartnerLogin"
        screenOptions={{
          headerShown: false,
          animation: 'fade_from_bottom',
          contentStyle: { backgroundColor: '#090808' },
        }}
      >
        <Stack.Screen name="PartnerLogin" component={PartnerLoginScreen} />
        <Stack.Screen name="PartnerEmailOtp" component={PartnerEmailOtpScreen} />
        <Stack.Screen name="PartnerHome" component={PartnerHomeScreen} />
        <Stack.Screen name="PartnerBookings" component={PartnerBookingsScreen} />
        <Stack.Screen name="PartnerCheckin" component={PartnerCheckinScreen} />
        <Stack.Screen name="PartnerServices" component={PartnerServicesScreen} />
        <Stack.Screen name="PartnerStylists" component={PartnerStylistsScreen} />
        <Stack.Screen name="PartnerPayouts" component={PartnerPayoutsScreen} />
        <Stack.Screen name="PartnerStudio" component={PartnerStudioScreen} />
        <Stack.Screen name="PartnerHours" component={PartnerHoursScreen} />
        <Stack.Screen name="PartnerBankKyc" component={PartnerBankKycScreen} />
        <Stack.Screen name="PartnerPromos" component={PartnerPromosScreen} />
        <Stack.Screen name="PartnerGallery" component={PartnerGalleryScreen} />
        <Stack.Screen name="PartnerReviews" component={PartnerReviewsScreen} />
        <Stack.Screen name="PartnerSupport" component={PartnerSupportScreen} />
        <Stack.Screen name="PartnerMessages" component={PartnerMessagesScreen} />
        <Stack.Screen name="PartnerChat" component={PartnerChatScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
