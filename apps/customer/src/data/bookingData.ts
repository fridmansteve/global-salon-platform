import type { ImageSourcePropType } from 'react-native';
import type { SalonTier } from './koraData';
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

export interface DiscoverSalon {
  id: string;
  name: string;
  tier: SalonTier;
  tierLabel?: string;
  isSignature?: boolean;
  offerBadge?: string;
  address: string;
  categoryMeta: string;
  rating: string;
  priceFrom: string;
  specialty: string;
  imageUri: ImageSourcePropType;
  initialFavorite?: boolean;
  eta: string;
  nextChairMeta: string;
  mapsQuery: string;
  pinPos: {
    top?: number;
    bottom?: number;
    left?: number;
    right?: number;
    vx: number;
    vy: number;
  };
}

export const DISCOVER_SALONS: DiscoverSalon[] = [
  {
    id: 'atelier',
    name: 'Atelier Hair Studio',
    tier: 'Signature',
    tierLabel: 'Kora Signature',
    isSignature: true,
    offerBadge: '20% OFF',
    address: '100ft Rd, Indiranagar',
    categoryMeta: '100ft Rd, Indiranagar · Unisex',
    rating: '4.9',
    priceFrom: '₹499',
    specialty: 'Hair & Spa',
    imageUri: IMG_SALON_INDIRANAGAR,
    initialFavorite: false,
    eta: '1.2 km · 4 min',
    nextChairMeta: '100ft Rd, Indiranagar · Next chair in 10m',
    mapsQuery: 'Atelier+Hair+Studio+Indiranagar+Bengaluru',
    pinPos: { top: 92, left: 56, vx: 108, vy: 108 },
  },
  {
    id: 'bespoke',
    name: 'Bespoke Grooming Co.',
    tier: 'Classic',
    offerBadge: 'FLAT ₹250 OFF',
    address: '4th Block, Koramangala',
    categoryMeta: '4th Block, Koramangala · Men & Unisex',
    rating: '4.8',
    priceFrom: '₹399',
    specialty: 'Grooming',
    imageUri: IMG_SALON_KORAMANGALA,
    initialFavorite: true,
    eta: '2.4 km · 9 min',
    nextChairMeta: '4th Block, Koramangala · Next chair in 5m',
    mapsQuery: 'Bespoke+Grooming+Co+Koramangala+Bengaluru',
    pinPos: { top: 112, right: 40, vx: 272, vy: 128 },
  },
  {
    id: 'tattva',
    name: 'Tattva Skin & Spa',
    tier: 'Luxe',
    address: '3rd Block, Jayanagar',
    categoryMeta: '3rd Block, Jayanagar · Women & Spa',
    rating: '4.9',
    priceFrom: '₹699',
    specialty: 'Skin & Rituals',
    imageUri: IMG_SALON_JAYANAGAR,
    initialFavorite: false,
    eta: '3.1 km · 12 min',
    nextChairMeta: '3rd Block, Jayanagar · Next chair in 15m',
    mapsQuery: 'Tattva+Skin+and+Spa+Jayanagar+Bengaluru',
    pinPos: { bottom: 88, left: 44, vx: 98, vy: 278 },
  },
  {
    id: 'veda',
    name: 'Veda Express Studio',
    tier: 'Essential',
    address: 'MG Road, Central',
    categoryMeta: 'MG Road, Central · Walk-in open now',
    rating: '4.7',
    priceFrom: '₹249',
    specialty: 'Quick Cuts',
    imageUri: IMG_SALON_MG_ROAD,
    initialFavorite: false,
    eta: '1.8 km · 7 min',
    nextChairMeta: 'MG Road, Central · Walk-in open now',
    mapsQuery: 'Veda+Express+Studio+MG+Road+Bengaluru',
    pinPos: { bottom: 72, right: 44, vx: 265, vy: 292 },
  },
];

export const ATELIER_GALLERY: ImageSourcePropType[] = [
  IMG_SALON_INDIRANAGAR,
  IMG_HERO_SPA,
  IMG_HERO_GLOW,
];

export const SALON_OFFERS = [
  {
    id: 'glow20',
    tag: 'First Visit',
    headline: '20% OFF',
    desc: '20% off your first booking · Up to ₹300',
    code: 'GLOW20',
    featured: true,
  },
  {
    id: 'kora250',
    tag: 'Combo Deal',
    headline: '₹250 OFF',
    desc: 'Save ₹250 when you book Haircut + Hair Spa together',
    code: 'KORA250',
    featured: false,
  },
];

export const NEAREST_TRANSIT = [
  {
    id: 'metro-indiranagar',
    icon: 'directions-subway' as const,
    name: 'Indiranagar Metro (Purple)',
    sub: 'Exit Gate B · 100ft Rd',
    distance: '350 m · 4m',
    accent: 'tertiary' as const,
  },
  {
    id: 'bus-cmh',
    icon: 'directions-bus' as const,
    name: 'CMH Road Bus Stop',
    sub: 'BMTC 201, 333E, KIA-7A',
    distance: '180 m · 2m',
    accent: 'primary' as const,
  },
  {
    id: 'metro-sv',
    icon: 'train' as const,
    name: 'Swami Vivekananda Metro',
    sub: 'Purple Line · Quick auto',
    distance: '1.1 km · 6m',
    accent: 'muted' as const,
  },
];

export const SALON_AMENITIES = [
  'Free Wi-Fi',
  'Valet Parking',
  'Air Conditioned',
  'Sanitised Tools',
];

export interface BookingServiceItem {
  id: string;
  group: 'Haircut & Styling' | 'Hair Spa & Skin Care';
  name: string;
  shortName: string;
  meta: string;
  price: number;
  mins: number;
  defaultSelected?: boolean;
}

export const BOOKING_SERVICES: BookingServiceItem[] = [
  {
    id: 'signature-haircut',
    group: 'Haircut & Styling',
    name: 'Signature Haircut & Blow Dry',
    shortName: 'Haircut',
    meta: '45 mins · Wash & precision cut',
    price: 799,
    mins: 45,
    defaultSelected: true,
  },
  {
    id: 'beard-sculpt',
    group: 'Haircut & Styling',
    name: 'Express Beard Sculpt & Towel',
    shortName: 'Beard Sculpt',
    meta: '30 mins · Beard shaping & balm',
    price: 499,
    mins: 30,
    defaultSelected: true,
  },
  {
    id: 'hair-spa',
    group: 'Hair Spa & Skin Care',
    name: 'Botanical Hair Spa Ritual',
    shortName: 'Hair Spa',
    meta: '60 mins · Conditioning & massage',
    price: 1299,
    mins: 60,
  },
  {
    id: 'vitc-facial',
    group: 'Hair Spa & Skin Care',
    name: 'Brightening Vitamin-C Facial',
    shortName: 'Vitamin-C Facial',
    meta: '50 mins · Exfoliation & mask',
    price: 1499,
    mins: 50,
  },
];

export const SALON_REVIEWS = [
  {
    id: 'rev-1',
    badge: 'Verified Visit',
    badgeAccent: true,
    rating: '5.0 ★',
    title: 'Calmest studio in Indiranagar',
    body: 'Ananya listened carefully to what I wanted and the QR check-in took two seconds.',
    author: 'Kavya Nair',
    service: 'Haircut & Blow Dry',
    date: '22 Dec',
    likes: 14,
    comments: 2,
    avatar: IMG_SERVICE_FACIAL,
  },
  {
    id: 'rev-2',
    badge: 'Returning',
    badgeAccent: false,
    rating: '4.9 ★',
    title: 'Zero wait & crisp beard sculpt',
    body: 'Booked a 45-minute slot on Kora, walked right into the chair on time, and tools were spotless.',
    author: 'Arjun Mehta',
    service: 'Express Beard Sculpt',
    date: '19 Dec',
    likes: 9,
    comments: 1,
    avatar: IMG_SERVICE_HAIRCUT,
  },
];

export const SIMILAR_SALONS = [
  {
    id: 'lume-spa',
    name: 'Lumé Spa & Hair',
    meta: 'Koramangala · 2.4 km',
    price: 'From ₹699',
    rating: '4.8 ★',
    signature: true,
    imageUri: IMG_SALON_KORAMANGALA,
  },
  {
    id: 'noir-grooming',
    name: 'Noir Grooming Lounge',
    meta: 'MG Road · 3.0 km',
    price: 'From ₹849',
    rating: '4.9 ★',
    signature: true,
    imageUri: IMG_SALON_MG_ROAD,
  },
  {
    id: 'maison-velvet',
    name: 'Maison Velvet Studio',
    meta: 'Jayanagar · 4.1 km',
    price: 'From ₹599',
    rating: '4.7 ★',
    signature: false,
    imageUri: IMG_SALON_JAYANAGAR,
  },
];

export interface StylistOption {
  id: string;
  fullName: string;
  shortName: string;
  meta: string;
  highlight?: boolean;
  avatarUri?: ImageSourcePropType;
}

export const STYLIST_OPTIONS: StylistOption[] = [
  {
    id: 'ananya',
    fullName: 'Ananya Sharma',
    shortName: 'Ananya S.',
    meta: '★ 4.9 · Top Pick',
    highlight: true,
    avatarUri: IMG_SERVICE_FACIAL,
  },
  {
    id: 'any',
    fullName: 'Any available stylist',
    shortName: 'Any Stylist',
    meta: 'Fastest slot',
  },
  {
    id: 'rohan',
    fullName: 'Rohan Verma',
    shortName: 'Rohan V.',
    meta: '★ 4.8 · Grooming',
    avatarUri: IMG_SERVICE_HAIRCUT,
  },
  {
    id: 'meera',
    fullName: 'Meera Krishnan',
    shortName: 'Meera K.',
    meta: '★ 4.9 · Spa',
    avatarUri: IMG_HERO_GLOW,
  },
];

export const DATE_OPTIONS = [
  { id: '2026-12-23', day: 'Wed', num: '23', label: 'Wed, 23 Dec' },
  { id: '2026-12-24', day: 'Thu', num: '24', label: 'Thu, 24 Dec' },
  { id: '2026-12-25', day: 'Fri', num: '25', label: 'Fri, 25 Dec' },
  { id: '2026-12-26', day: 'Sat', num: '26', label: 'Sat, 26 Dec' },
  { id: '2026-12-27', day: 'Sun', num: '27', label: 'Sun, 27 Dec' },
];

export const TIME_SLOT_GROUPS = [
  {
    label: 'MORNING',
    slots: [
      { time: '10:00 AM', disabled: true },
      { time: '10:30 AM', disabled: false },
      { time: '11:15 AM', disabled: false },
    ],
  },
  {
    label: 'AFTERNOON',
    slots: [
      { time: '12:30 PM', disabled: false },
      { time: '02:00 PM', disabled: true },
      { time: '03:15 PM', disabled: false },
      { time: '04:30 PM', disabled: false },
    ],
  },
  {
    label: 'EVENING',
    slots: [
      { time: '06:00 PM', disabled: false },
      { time: '07:15 PM', disabled: false },
      { time: '08:30 PM', disabled: true },
    ],
  },
];

export const PAYMENT_GROUPS = [
  {
    title: 'UPI (INSTANT)',
    options: [
      {
        id: 'gpay',
        icon: 'account-balance-wallet' as const,
        title: 'Google Pay',
        subtitle: 'steve.frid@okhdfcbank',
      },
      {
        id: 'upi-other',
        icon: 'qr-code-2' as const,
        title: 'PhonePe / Paytm / BHIM',
        subtitle: 'Pay via any UPI app',
      },
    ],
  },
  {
    title: 'CARDS',
    options: [
      {
        id: 'hdfc-card',
        icon: 'credit-card' as const,
        title: 'HDFC Millennia ···· 4821',
        subtitle: 'Credit / Debit Card',
      },
    ],
  },
  {
    title: 'NET BANKING & WALLETS',
    options: [
      {
        id: 'netbanking',
        icon: 'account-balance' as const,
        title: 'Net Banking',
        subtitle: 'HDFC, ICICI, SBI & 40+ banks',
      },
      {
        id: 'wallets',
        icon: 'wallet' as const,
        title: 'Wallets',
        subtitle: 'Amazon Pay, Mobikwik',
      },
    ],
  },
];

export const HEAD_MASSAGE_ADDON_URI: ImageSourcePropType = IMG_HERO_SPA;

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
