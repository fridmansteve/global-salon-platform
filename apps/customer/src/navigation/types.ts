export type RootStackParamList = {
  // Batch 1 — Exact Uploaded Sequence
  Splash: undefined;
  LoginOtp: undefined;
  UsernameSetup: undefined;
  LocationPermission: undefined;
  Home: undefined;

  // Batch 2 — Exact Uploaded Sequence
  Discover: undefined;
  DiscoverMap: undefined;
  SalonDetails: { salonId?: string; salonName?: string } | undefined;
  SelectServices: { salonId?: string } | undefined;
  SelectDateTime: undefined;
  ReviewBooking: undefined;
  Payment: undefined;
  BookingConfirmation: undefined;

  // Batch 3 — Exact Uploaded Sequence
  Bookings: undefined;
  Profile: undefined;
  Notifications: undefined;
  Offers: undefined;
  Favorites: undefined;
  PaymentMethods: undefined;
  SavedAddresses: undefined;
  HelpSupport: { bookingId?: string } | undefined;
  Legal: { initialTab?: 'terms' | 'privacy' } | undefined;
  EditProfile: undefined;
  KoraWallet: undefined;
  ReferEarn: undefined;

  // Batch 4 — Final Uploaded Sequence
  BookingDetails: undefined;
  BookingCancelled: { bookingId?: string } | undefined;
  BookingCompleted: { bookingId?: string } | undefined;
  StylistChat: { stylistName?: string; bookingId?: string; salonName?: string } | undefined;
  SupportTickets: undefined;
  LiveChatSupport: { bookingId?: string } | undefined;
  Invoice: { bookingId?: string } | undefined;
  RescheduleBooking: undefined;
  BookingRescheduled: undefined;

  // Partner Onboarding Flow (9 screens)
  OwnerOnboarding: undefined;
  PartnerOnboardTerms: undefined;
  PartnerOnboardType: undefined;
  PartnerOnboardCatalog: undefined;
  PartnerOnboardMedia: undefined;
  PartnerOnboardEmail: undefined;
  PartnerOnboardKyc: undefined;
  PartnerOnboardBank: undefined;
  PartnerOnboardStatus: undefined;
  PartnerApproved: undefined;
};
