import type { ImageSourcePropType } from 'react-native';
import {
  IMG_HERO_GLOW,
  IMG_OFFER_FIRST_GLOW,
  IMG_OFFER_GROOM_CRAFT,
  IMG_SALON_INDIRANAGAR,
  IMG_SALON_JAYANAGAR,
  IMG_SALON_KORAMANGALA,
  IMG_SALON_MG_ROAD,
  IMG_SERVICE_FACIAL,
  IMG_SERVICE_HAIRCUT,
} from './localImages';

export const PROFILE_AVATAR_URI: ImageSourcePropType = IMG_SERVICE_HAIRCUT;

export const REFERRAL_GIFT_URI: ImageSourcePropType = IMG_OFFER_GROOM_CRAFT;

export const REFERRAL_HERO_URI: ImageSourcePropType = IMG_OFFER_FIRST_GLOW;

export const ATELIER_IMG_URI: ImageSourcePropType = IMG_SALON_INDIRANAGAR;

export const TATTVA_IMG_URI: ImageSourcePropType = IMG_SALON_JAYANAGAR;

export const BESPOKE_IMG_URI: ImageSourcePropType = IMG_SALON_KORAMANGALA;

export const VEDA_IMG_URI: ImageSourcePropType = IMG_SALON_MG_ROAD;

export const ANANYA_AVATAR_URI: ImageSourcePropType = IMG_SERVICE_FACIAL;

export const MEERA_AVATAR_URI: ImageSourcePropType = IMG_HERO_GLOW;

export interface NotificationItem {
  id: string;
  cat: 'booking' | 'offer' | 'payment';
  icon: 'check-circle' | 'timer' | 'local-offer' | 'account-balance-wallet';
  iconAccent: 'primary' | 'tertiary' | 'surface';
  title: string;
  body: string;
  time: string;
  unread: boolean;
  target: 'BookingDetails' | 'Offers' | 'Bookings';
}

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    cat: 'booking',
    icon: 'check-circle',
    iconAccent: 'primary',
    title: 'Booking Confirmed',
    body: 'Atelier Hair Studio · Today 04:30 PM · OTP 4829',
    time: '2 mins ago',
    unread: true,
    target: 'BookingDetails',
  },
  {
    id: 'n-2',
    cat: 'booking',
    icon: 'timer',
    iconAccent: 'tertiary',
    title: 'Service Started',
    body: 'Tattva Skin & Spa verified your OTP. Live timer is now active.',
    time: '18 mins ago',
    unread: true,
    target: 'BookingDetails',
  },
  {
    id: 'n-3',
    cat: 'offer',
    icon: 'local-offer',
    iconAccent: 'surface',
    title: 'FLAT 30% OFF Weekend Special',
    body: 'Unlock up to ₹400 off on Hair Spa & Facial combos in Bengaluru.',
    time: '3 hours ago',
    unread: false,
    target: 'Offers',
  },
  {
    id: 'n-4',
    cat: 'payment',
    icon: 'account-balance-wallet',
    iconAccent: 'tertiary',
    title: 'Refund Credited (₹499)',
    body: 'Refund for Bespoke Grooming Co. has been credited to your UPI ID.',
    time: '18 Dec 2026',
    unread: false,
    target: 'Bookings',
  },
];

export const OFFERS_LIST = [
  {
    id: 'glow20',
    code: 'GLOW20',
    title: '20% OFF on your first Kora booking',
    desc: 'Save up to ₹300 on orders above ₹799. Valid till 31 Dec 2026.',
    featured: true,
  },
  {
    id: 'atelier250',
    code: 'ATELIER250',
    title: 'FLAT ₹250 OFF at Atelier Hair Studio',
    desc: 'Salon-specific offer on Haircut & Spa combos above ₹1,199.',
    featured: false,
  },
  {
    id: 'wknd30',
    code: 'WKND30',
    title: 'Weekend Special — 30% OFF',
    desc: 'Valid Friday to Sunday on Facials & Skin Care. Max ₹400 off.',
    featured: false,
  },
];

export const FAVOURITE_SALONS = [
  {
    id: 'atelier',
    name: 'Atelier Hair Studio',
    tier: 'Signature',
    badge: '25% OFF',
    badgeAccent: 'primary' as const,
    meta: '100 Feet Rd, Indiranagar · 0.6 km',
    rating: '4.9',
    priceLabel: 'Haircut from',
    price: '₹499',
    imageUri: ATELIER_IMG_URI,
  },
  {
    id: 'bespoke',
    name: 'Bespoke Grooming Co.',
    tier: 'Classic',
    badge: 'FLAT ₹200 OFF',
    badgeAccent: 'primary' as const,
    meta: '4th Block, Koramangala · 2.4 km',
    rating: '4.8',
    priceLabel: 'Beard & Cut from',
    price: '₹399',
    imageUri: BESPOKE_IMG_URI,
  },
  {
    id: 'tattva',
    name: 'Tattva Skin & Spa',
    tier: 'Luxe',
    badge: 'OPEN NOW',
    badgeAccent: 'tertiary' as const,
    meta: '4th Block, Jayanagar · 4.1 km',
    rating: '4.9',
    priceLabel: 'Facials from',
    price: '₹699',
    imageUri: TATTVA_IMG_URI,
  },
];

export interface SavedUpiItem {
  id: string;
  label: string;
  handle: string;
  isDefault: boolean;
}

export const INITIAL_UPI_IDS: SavedUpiItem[] = [
  { id: 'gpay', label: 'Google Pay', handle: 'steve@okhdfcbank', isDefault: true },
  { id: 'phonepe', label: 'PhonePe UPI', handle: 'steve@ybl', isDefault: false },
];

export interface SavedCardItem {
  id: string;
  label: string;
  meta: string;
  isDefault: boolean;
}

export const INITIAL_CARDS: SavedCardItem[] = [
  { id: 'hdfc', label: 'HDFC Millennia', meta: '•••• 4821 · Exp 09/28', isDefault: false },
  { id: 'icici', label: 'ICICI Coral', meta: '•••• 9014 · Exp 03/27', isDefault: false },
];

export interface SavedAddressItem {
  id: string;
  label: string;
  address: string;
  icon: 'home' | 'work' | 'location-on';
  isDefault: boolean;
}

export const INITIAL_ADDRESSES: SavedAddressItem[] = [
  {
    id: 'home',
    label: 'Home',
    address: '42, 12th Main Rd, HAL 2nd Stage, Indiranagar, Bengaluru 560038',
    icon: 'home',
    isDefault: true,
  },
  {
    id: 'work',
    label: 'Work',
    address: 'WeWork Galaxy, 80 Feet Rd, 4th Block, Koramangala, Bengaluru 560034',
    icon: 'work',
    isDefault: false,
  },
  {
    id: 'weekend',
    label: 'Weekend Studio',
    address: '18, 11th Main Rd, 4th Block, Jayanagar, Bengaluru 560011',
    icon: 'location-on',
    isDefault: false,
  },
];

export interface HelpBookingMeta {
  id: string;
  status: string;
  datetime: string;
  salon: string;
  service: string;
  amount: string;
  target: 'BookingConfirmation' | 'BookingCompleted' | 'BookingCancelled';
}

export const HELP_BOOKINGS_META: HelpBookingMeta[] = [
  {
    id: '849201',
    status: 'CONFIRMED',
    datetime: 'Wed, 23 Dec · 04:30 PM',
    salon: 'Atelier Hair Studio',
    service: 'Haircut + Beard Sculpt · Ananya Sharma',
    amount: '₹934',
    target: 'BookingConfirmation',
  },
  {
    id: '849188',
    status: 'STARTED',
    datetime: 'Today · 05:00 PM',
    salon: 'Tattva Skin & Spa',
    service: 'Hydra Glow Facial · Meera Krishnan',
    amount: '₹1,299',
    target: 'BookingConfirmation',
  },
  {
    id: '836412',
    status: 'COMPLETED',
    datetime: 'Thu, 10 Dec · 05:00 PM',
    salon: 'Atelier Hair Studio',
    service: 'Haircut & Spa · Ananya Sharma',
    amount: '₹1,199',
    target: 'BookingCompleted',
  },
  {
    id: '829705',
    status: 'COMPLETED',
    datetime: 'Mon, 02 Dec · 02:00 PM',
    salon: 'Tattva Skin & Spa',
    service: 'Hydra Glow Facial · Meera Krishnan',
    amount: '₹1,299',
    target: 'BookingCompleted',
  },
  {
    id: '842109',
    status: 'CANCELLED',
    datetime: 'Sat, 19 Dec · 11:30 AM',
    salon: 'Bespoke Grooming Co.',
    service: 'Royal Shave & Trim · Rohan Verma',
    amount: '₹499',
    target: 'BookingCancelled',
  },
  {
    id: '838914',
    status: 'CANCELLED',
    datetime: '11 Dec · 11:30 AM',
    salon: 'Veda Express Studio',
    service: 'Express Haircut & Wash · 35 mins',
    amount: '₹349',
    target: 'BookingCancelled',
  },
];

export const HELP_TOPICS = [
  { label: 'Reschedule / Cancel', icon: 'event-repeat' as const, accent: 'primary' as const },
  { label: 'Payment & Refund', icon: 'payments' as const, accent: 'tertiary' as const },
  { label: 'OTP / Check-in', icon: 'pin' as const, accent: 'primary' as const },
  { label: 'Service Quality', icon: 'content-cut' as const, accent: 'tertiary' as const },
  { label: 'Invoice & GST', icon: 'receipt-long' as const, accent: 'primary' as const },
  { label: 'Safety & Hygiene', icon: 'verified-user' as const, accent: 'tertiary' as const },
];

export const HELP_FAQS = [
  {
    q: 'How do I reschedule or cancel?',
    a: 'Free rescheduling (up to 2 times) and cancellation are available up to 2 hours before your slot from Booking Confirmed.',
  },
  {
    q: 'How does the 4-digit check-in OTP work?',
    a: 'Share the 4-digit OTP or QR code on your Booking Confirmed screen at reception so the salon can start your service timer.',
  },
  {
    q: 'When are refunds credited?',
    a: 'Kora Wallet refunds are instant. UPI and card refunds reflect within 3–5 business days.',
  },
];

export interface SupportTicketMessage {
  sender: 'user' | 'agent';
  text: string;
  time: string;
}

export interface SupportTicket {
  id: string;
  bookingId: string;
  topic: string;
  summary: string;
  status: 'OPEN' | 'RESOLVED';
  channel: string;
  updated: string;
  messages: SupportTicketMessage[];
}

export const INITIAL_SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: 'TKT-4928',
    bookingId: '849201',
    topic: 'Reschedule / Cancel',
    summary: 'Requested to shift my 04:30 PM slot at Atelier Hair Studio by 30 mins.',
    status: 'OPEN',
    channel: 'Live Chat',
    updated: '12 mins ago',
    messages: [
      {
        sender: 'user',
        text: 'Can I shift my 04:30 PM slot (#KRA-849201) to 05:00 PM today?',
        time: '12 mins ago',
      },
      {
        sender: 'agent',
        text: 'Checking Ananya Sharma’s chair availability at Atelier Hair Studio for 05:00 PM right now.',
        time: '9 mins ago',
      },
    ],
  },
  {
    id: 'TKT-4810',
    bookingId: '842109',
    topic: 'UPI Refund Confirmation',
    summary: '₹499 refund credited to your UPI account on 19 Dec.',
    status: 'RESOLVED',
    channel: 'Email',
    updated: '19 Dec · 02:15 PM',
    messages: [
      {
        sender: 'user',
        text: 'I cancelled my Royal Shave & Trim booking (#KRA-842109). When will the ₹499 UPI refund arrive?',
        time: '19 Dec · 11:40 AM',
      },
      {
        sender: 'agent',
        text: 'Your ₹499 refund has been processed and credited to your linked UPI account (UTR 435412890122).',
        time: '19 Dec · 02:15 PM',
      },
    ],
  },
];

export interface WalletTx {
  id: string;
  title: string;
  date: string;
  amount: number;
  type: 'CREDIT' | 'DEBIT';
  tag: string;
}

export const INITIAL_WALLET_TX: WalletTx[] = [
  {
    id: 'tx-1',
    title: 'Referral Bonus · Aarav Mehta',
    date: '21 Dec · 06:15 PM',
    amount: 250,
    type: 'CREDIT',
    tag: 'Referral',
  },
  {
    id: 'tx-2',
    title: 'UPI Refund · Royal Shave (#KRA-842109)',
    date: '19 Dec · 02:15 PM',
    amount: 499,
    type: 'CREDIT',
    tag: 'Refund',
  },
  {
    id: 'tx-3',
    title: 'Referral Bonus · Priya Nair',
    date: '16 Dec · 04:40 PM',
    amount: 250,
    type: 'CREDIT',
    tag: 'Referral',
  },
  {
    id: 'tx-4',
    title: 'Atelier Hair Studio (#KRA-836412)',
    date: '12 Dec · 05:30 PM',
    amount: 350,
    type: 'DEBIT',
    tag: 'Booking',
  },
  {
    id: 'tx-5',
    title: 'Goodwill Credit · Kora Support',
    date: '05 Dec · 11:10 AM',
    amount: 101,
    type: 'CREDIT',
    tag: 'Support',
  },
];

export interface ReferralItem {
  id: string;
  name: string;
  status: 'COMPLETED' | 'PENDING';
  reward: number;
  date: string;
}

export const INITIAL_REFERRALS: ReferralItem[] = [
  {
    id: 'ref-1',
    name: 'Aarav Mehta',
    status: 'COMPLETED',
    reward: 250,
    date: '21 Dec · Atelier Hair Studio',
  },
  {
    id: 'ref-2',
    name: 'Priya Nair',
    status: 'COMPLETED',
    reward: 250,
    date: '16 Dec · Glow & Grace Spa',
  },
  {
    id: 'ref-3',
    name: 'Rohan Kapoor',
    status: 'PENDING',
    reward: 250,
    date: 'Invited 2 days ago · Awaiting first visit',
  },
];

export const TERMS_SECTIONS = [
  {
    title: '1. Bookings & Slot Holds',
    body: 'Confirmed appointments hold your selected stylist and chair for up to 15 minutes past the scheduled start time.',
  },
  {
    title: '2. Cancellations & Refunds',
    body: 'Cancel or reschedule free of charge up to 2 hours before your slot. Late cancellations may incur a 20% convenience fee.',
  },
  {
    title: '3. Salon Partner Standards',
    body: 'All Kora partner salons adhere to verified hygiene, pricing transparency, and OTP check-in verification guidelines.',
  },
];

export const PRIVACY_SECTIONS = [
  {
    title: '1. Data We Collect',
    body: 'We store your name, verified phone number, saved addresses, and booking preferences to personalize salon discovery.',
  },
  {
    title: '2. Payment Security',
    body: 'Kora never stores raw card numbers or CVV codes. All transactions use RBI-compliant tokenized gateways.',
  },
  {
    title: '3. Your Controls',
    body: 'You can update saved locations, manage notification preferences, or request account deletion anytime via Help & Support.',
  },
];
