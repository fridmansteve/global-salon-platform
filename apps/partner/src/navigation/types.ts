export type PartnerStackParamList = {
  PartnerLogin: undefined;
  PartnerEmailOtp: undefined;
  PartnerHome: undefined;
  PartnerBookings: undefined;
  PartnerCheckin: { bookingId?: string } | undefined;
  PartnerServices: undefined;
  PartnerStylists: undefined;
  PartnerPayouts: undefined;
  PartnerStudio: undefined;
  PartnerHours: undefined;
  PartnerBankKyc: undefined;
  PartnerPromos: undefined;
  PartnerGallery: undefined;
  PartnerReviews: undefined;
  PartnerSupport: undefined;
  PartnerMessages: undefined;
  PartnerChat:
    | {
        threadId?: string;
        bookingId?: string;
        customerName?: string;
        bookingCode?: string;
        serviceSummary?: string;
      }
    | undefined;
};
