import type { ImageSourcePropType } from 'react-native';
import {
  IMG_HERO_GLOW,
  IMG_HERO_SPA,
  IMG_SALON_INDIRANAGAR,
  IMG_SALON_JAYANAGAR,
  IMG_SALON_KORAMANGALA,
  IMG_SALON_MG_ROAD,
  IMG_SERVICE_FACIAL,
  IMG_SERVICE_HAIRCUT,
} from './localImages';

export type PartnerSalonType = 'mens' | 'womens' | 'unisex';
export type PartnerGovIdType = 'Aadhaar Card' | 'PAN Card' | 'Passport' | 'Driving Licence';
export type PartnerApprovalStatus = 'not_submitted' | 'pending_review' | 'approved' | 'rejected';

export interface PartnerServiceItem {
  id: string;
  name: string;
  duration: string;
  recommendedRange: string;
  price: number;
  selected: boolean;
}

export type PartnerPhotoPresetKey =
  | 'indiranagar'
  | 'koramangala'
  | 'jayanagar'
  | 'mg_road'
  | 'hero_spa'
  | 'hero_glow'
  | 'facial'
  | 'haircut';

export interface PartnerStylistItem {
  id: string;
  name: string;
  role: string;
  photoKey: PartnerPhotoPresetKey;
  photoOk: boolean;
}

export interface PartnerOnboardingState {
  termsAccepted: boolean;
  authorizedOwner: boolean;
  salonName: string;
  salonType: PartnerSalonType;
  address: {
    building: string;
    street: string;
    area: string;
    pin: string;
    city: string;
    gpsPinned: boolean;
  };
  hasOtherPlatform: boolean;
  otherPlatforms: string[];
  services: PartnerServiceItem[];
  stylists: PartnerStylistItem[];
  photos: {
    interiorKey: PartnerPhotoPresetKey;
    receptionKey: PartnerPhotoPresetKey;
    washKey: PartnerPhotoPresetKey;
    washAdded: boolean;
  };
  receptionPhone: string;
  whatsappAlerts: boolean;
  ownerEmail: string;
  emailLinkSent: boolean;
  emailVerified: boolean;
  govIdType: PartnerGovIdType;
  govIdNumber: string;
  idFrontUploaded: boolean;
  idBackUploaded: boolean;
  gstin: string;
  gstinExempt: boolean;
  tradeDocName: string;
  hygieneDocName: string;
  bankHolderName: string;
  bankAccountNumber: string;
  bankConfirmAccount: string;
  bankIfsc: string;
  pennyDropVerified: boolean;
  pennyDropUtr: string;
  applicationId: string;
  applicationCode: string;
  approvalStatus: PartnerApprovalStatus;
  visitDate: string;
  visitTime: string;
  visitConfirmed: boolean;
}

export const PARTNER_PHOTO_MAP: Record<PartnerPhotoPresetKey, ImageSourcePropType> = {
  indiranagar: IMG_SALON_INDIRANAGAR,
  koramangala: IMG_SALON_KORAMANGALA,
  jayanagar: IMG_SALON_JAYANAGAR,
  mg_road: IMG_SALON_MG_ROAD,
  hero_spa: IMG_HERO_SPA,
  hero_glow: IMG_HERO_GLOW,
  facial: IMG_SERVICE_FACIAL,
  haircut: IMG_SERVICE_HAIRCUT,
};

export const STUDIO_PHOTO_CHOICES: { key: PartnerPhotoPresetKey; label: string }[] = [
  { key: 'indiranagar', label: 'Bright styling chairs' },
  { key: 'koramangala', label: 'Modern grooming bay' },
  { key: 'jayanagar', label: 'Reception desk' },
  { key: 'hero_spa', label: 'Wash & spa suite' },
  { key: 'mg_road', label: 'Studio storefront' },
];

export const STYLIST_AVATAR_CHOICES: { key: PartnerPhotoPresetKey; label: string }[] = [
  { key: 'facial', label: 'Lead Stylist Portrait' },
  { key: 'haircut', label: 'Senior Barber Portrait' },
  { key: 'hero_glow', label: 'Spa Specialist Portrait' },
];

export const PARTNER_TERMS_ITEMS = [
  {
    icon: 'payments' as const,
    accent: 'tertiary' as const,
    title: 'Commission & Payout SLA',
    body: '12% flat platform fee on completed Kora bookings. Net earnings settle automatically to your verified bank account within T+1 business day.',
  },
  {
    icon: 'health-and-safety' as const,
    accent: 'primary' as const,
    title: 'Hygiene & Quality Standards',
    body: 'Salons must maintain clean chairs, sterilized tools, accurate service pricing, and genuine studio photos verified during the field visit.',
  },
  {
    icon: 'event-available' as const,
    accent: 'surface' as const,
    title: 'Bookings & Cancellations',
    body: 'Honour confirmed customer appointments. Repeated partner-initiated cancellations or walk-in overcharging may pause your listing.',
  },
  {
    icon: 'gavel' as const,
    accent: 'surface' as const,
    title: 'KYC, GSTIN & Tax Compliance',
    body: 'All owner government IDs, GSTIN, and business licences submitted must be authentic and belong to the registered salon entity.',
  },
];

export const OTHER_BOOKING_PLATFORMS = [
  'Fresha',
  'Urban Company',
  'Booksy',
  'Vagaro',
  'Zoylee',
  'Other',
];

export const GOV_ID_TYPES: PartnerGovIdType[] = [
  'Aadhaar Card',
  'PAN Card',
  'Passport',
  'Driving Licence',
];

export const VISIT_DATE_OPTIONS = [
  'Sat, 27 Dec',
  'Sun, 28 Dec',
  'Mon, 29 Dec',
  'Tue, 30 Dec',
];

export const VISIT_TIME_SLOTS = [
  { id: '10:00 AM - 12:00 PM', short: '10:00 - 12:00' },
  { id: '12:00 PM - 02:00 PM', short: '12:00 - 02:00' },
  { id: '03:00 PM - 05:00 PM', short: '03:00 - 05:00' },
  { id: '05:00 PM - 07:00 PM', short: '05:00 - 07:00' },
];

export function isValidGstinFormat(value: string): boolean {
  const clean = value.trim().toUpperCase();
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(clean);
}

export const INITIAL_PARTNER_ONBOARDING: PartnerOnboardingState = {
  termsAccepted: false,
  authorizedOwner: false,
  salonName: 'Atelier Hair Studio',
  salonType: 'unisex',
  address: {
    building: 'Shop 42, 2nd Floor, Kora Arcade',
    street: '100 Feet Road, near Indiranagar Metro',
    area: 'Indiranagar',
    pin: '560038',
    city: 'Bengaluru, Karnataka',
    gpsPinned: false,
  },
  hasOtherPlatform: true,
  otherPlatforms: ['Fresha'],
  services: [
    {
      id: 'svc-haircut',
      name: 'Haircut & Style',
      duration: '45 mins',
      recommendedRange: '₹399 – ₹799',
      price: 499,
      selected: true,
    },
    {
      id: 'svc-beard',
      name: 'Beard Grooming',
      duration: '30 mins',
      recommendedRange: '₹199 – ₹449',
      price: 249,
      selected: true,
    },
    {
      id: 'svc-keratin',
      name: 'Keratin Hair Spa',
      duration: '60 mins',
      recommendedRange: '₹1,199 – ₹2,199',
      price: 1499,
      selected: true,
    },
    {
      id: 'svc-facial',
      name: 'Hydra Facial',
      duration: '50 mins',
      recommendedRange: '₹999 – ₹1,899',
      price: 1299,
      selected: true,
    },
    {
      id: 'svc-colour',
      name: 'Hair Colour',
      duration: '90 mins',
      recommendedRange: '₹1,999 – ₹3,499',
      price: 2499,
      selected: false,
    },
    {
      id: 'svc-manipedi',
      name: 'Manicure & Pedi',
      duration: '45 mins',
      recommendedRange: '₹699 – ₹1,299',
      price: 899,
      selected: false,
    },
    {
      id: 'svc-bridal',
      name: 'Bridal Makeup',
      duration: '120 mins',
      recommendedRange: '₹3,999 – ₹8,999',
      price: 4999,
      selected: false,
    },
    {
      id: 'svc-massage',
      name: 'Relax Massage',
      duration: '35 mins',
      recommendedRange: '₹499 – ₹999',
      price: 699,
      selected: false,
    },
  ],
  stylists: [
    {
      id: 'sty-1',
      name: 'Ananya Sharma',
      role: 'Senior Stylist · Hair & Colour',
      photoKey: 'facial',
      photoOk: true,
    },
    {
      id: 'sty-2',
      name: 'Rohan Verma',
      role: 'Master Barber · Beard & Cuts',
      photoKey: 'haircut',
      photoOk: true,
    },
    {
      id: 'sty-3',
      name: 'Meera Nair',
      role: 'Skin & Spa Specialist',
      photoKey: 'hero_glow',
      photoOk: true,
    },
  ],
  photos: {
    interiorKey: 'indiranagar',
    receptionKey: 'jayanagar',
    washKey: 'hero_spa',
    washAdded: false,
  },
  receptionPhone: '8041238900',
  whatsappAlerts: true,
  ownerEmail: 'steve@ateliersalon.in',
  emailLinkSent: false,
  emailVerified: false,
  govIdType: 'Aadhaar Card',
  govIdNumber: 'XXXX-XXXX-4821',
  idFrontUploaded: true,
  idBackUploaded: false,
  gstin: '29ABCDE1234F1Z5',
  gstinExempt: false,
  tradeDocName: 'trade_licence_2026.pdf · Ready',
  hygieneDocName: 'Optional · PDF or JPG',
  bankHolderName: 'Atelier Hair Studio Pvt Ltd',
  bankAccountNumber: '50200048192841',
  bankConfirmAccount: '50200048192841',
  bankIfsc: 'HDFC0000240',
  pennyDropVerified: false,
  pennyDropUtr: 'KORA202612269918',
  applicationId: 'kyc_2049',
  applicationCode: '#KORA-PTR-8492',
  approvalStatus: 'not_submitted',
  visitDate: 'Sat, 27 Dec',
  visitTime: '12:00 PM - 02:00 PM',
  visitConfirmed: false,
};
