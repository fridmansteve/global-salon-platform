import type { ImageSourcePropType } from 'react-native';
import {
  ANANYA_AVATAR_URI,
  MEERA_AVATAR_URI,
} from './accountData';
import {
  IMG_SALON_KORAMANGALA,
  IMG_SERVICE_HAIRCUT,
} from './localImages';

export const ROHAN_AVATAR_URI: ImageSourcePropType = IMG_SERVICE_HAIRCUT;

export const BESPOKE_REBOOK_URI: ImageSourcePropType = IMG_SALON_KORAMANGALA;

export interface InvoiceLineItem {
  name: string;
  meta: string;
  price: string;
}

export interface InvoiceRecord {
  invNo: string;
  bookingId: string;
  backTarget: 'BookingCompleted' | 'Bookings' | 'BookingConfirmation';
  total: string;
  paidMeta: string;
  salonName: string;
  salonAddress: string;
  salonGstin: string;
  stylist: string;
  appt: string;
  items: InvoiceLineItem[];
  subtotal: string;
  discountLabel: string;
  discount: string;
  taxable: string;
  cgst: string;
  sgst: string;
  upiRef: string;
}

export const INVOICES_MAP: Record<string, InvoiceRecord> = {
  '836412': {
    invNo: 'INV-2026-836412',
    bookingId: '#KRA-836412',
    backTarget: 'BookingCompleted',
    total: '₹1,199.00',
    paidMeta: 'Paid via UPI · 10 Dec 2026, 04:48 PM',
    salonName: 'Atelier Hair Studio',
    salonAddress: '100 Feet Rd, Indiranagar, Bengaluru 560038',
    salonGstin: 'GSTIN: 29AABCK4829L1Z5 · SAC: 999721',
    stylist: 'Ananya Sharma',
    appt: '10 Dec · 05:00 PM',
    items: [
      { name: 'Signature Haircut & Styling', meta: '1 × 30 min · Senior Stylist', price: '₹799.00' },
      { name: 'Aromatherapy Hair Spa', meta: '1 × 30 min · Deep Conditioning', price: '₹500.00' },
    ],
    subtotal: '₹1,299.00',
    discountLabel: 'Pay Online Savings',
    discount: '-₹100.00',
    taxable: '₹1,016.10',
    cgst: '₹91.45',
    sgst: '₹91.45',
    upiRef: 'UPI-904821635',
  },
  '829705': {
    invNo: 'INV-2026-829705',
    bookingId: '#KRA-829705',
    backTarget: 'Bookings',
    total: '₹1,450.00',
    paidMeta: 'Paid via UPI · 02 Dec 2026, 02:02 PM',
    salonName: 'Tattva Skin & Spa',
    salonAddress: '3rd Block, Jayanagar, Bengaluru 560011',
    salonGstin: 'GSTIN: 29AADCT7104M1Z2 · SAC: 999721',
    stylist: 'Meera Krishnan',
    appt: '02 Dec · 02:15 PM',
    items: [
      { name: 'Hydra Glow Facial', meta: '1 × 50 min · Clinical Ritual', price: '₹1,650.00' },
    ],
    subtotal: '₹1,650.00',
    discountLabel: 'Pay Online Savings',
    discount: '-₹200.00',
    taxable: '₹1,228.82',
    cgst: '₹110.59',
    sgst: '₹110.59',
    upiRef: 'UPI-782310492',
  },
  '849201': {
    invNo: 'INV-2026-849201',
    bookingId: '#KRA-849201',
    backTarget: 'BookingConfirmation',
    total: '₹934.00',
    paidMeta: 'Pay Now (10% Off) · 23 Dec 2026, 04:18 PM',
    salonName: 'Atelier Hair Studio',
    salonAddress: '100 Feet Rd, Indiranagar, Bengaluru 560038',
    salonGstin: 'GSTIN: 29AABCK4829L1Z5 · SAC: 999721',
    stylist: 'Ananya Sharma',
    appt: '23 Dec · 04:30 PM',
    items: [
      { name: 'Signature Haircut & Styling', meta: '1 × 30 min · Senior Stylist', price: '₹799.00' },
      { name: 'Beard Sculpt & Hot Towel', meta: '1 × 15 min · Classic Ritual', price: '₹399.00' },
    ],
    subtotal: '₹1,198.00',
    discountLabel: 'GLOW20 + Pay Now (10% Off)',
    discount: '-₹264.00',
    taxable: '₹791.52',
    cgst: '₹71.24',
    sgst: '₹71.24',
    upiRef: '635819204712',
  },
};

export interface LiveChatBookingMeta {
  id: string;
  salon: string;
  status: string;
  target: 'BookingConfirmation' | 'BookingCompleted' | 'BookingCancelled';
}

export const LIVE_CHAT_BOOKINGS: Record<string, LiveChatBookingMeta> = {
  '849201': { id: '849201', salon: 'Atelier Hair Studio', status: 'CONFIRMED', target: 'BookingConfirmation' },
  '849188': { id: '849188', salon: 'Tattva Skin & Spa', status: 'STARTED', target: 'BookingConfirmation' },
  '836412': { id: '836412', salon: 'Atelier Hair Studio', status: 'COMPLETED', target: 'BookingCompleted' },
  '829705': { id: '829705', salon: 'Tattva Skin & Spa', status: 'COMPLETED', target: 'BookingCompleted' },
  '842109': { id: '842109', salon: 'Bespoke Grooming Co.', status: 'CANCELLED', target: 'BookingCancelled' },
  '838914': { id: '838914', salon: 'Veda Express Studio', status: 'CANCELLED', target: 'BookingCancelled' },
};

export const LIVE_CHAT_CHIP_IDS = ['849201', '849188', '836412', '842109'];

export interface RescheduleStylistOption {
  id: string;
  fullName: string;
  shortName: string;
  subtitle: string;
  avatarUri?: ImageSourcePropType;
}

export const RESCHEDULE_STYLISTS: RescheduleStylistOption[] = [
  {
    id: 'ananya',
    fullName: 'Ananya Sharma',
    shortName: 'Ananya S.',
    subtitle: '★ 4.9 · Current',
    avatarUri: ANANYA_AVATAR_URI,
  },
  {
    id: 'any',
    fullName: 'Any available stylist',
    shortName: 'Any Stylist',
    subtitle: 'Fastest slot',
  },
  {
    id: 'rohan',
    fullName: 'Rohan Verma',
    shortName: 'Rohan V.',
    subtitle: '★ 4.8 · Grooming',
    avatarUri: ROHAN_AVATAR_URI,
  },
  {
    id: 'meera',
    fullName: 'Meera Krishnan',
    shortName: 'Meera K.',
    subtitle: '★ 4.9 · Spa',
    avatarUri: MEERA_AVATAR_URI,
  },
];

export const RESCHEDULE_REASONS = [
  'Plans changed',
  'Running late',
  'Prefer another stylist',
];

export const RESCHEDULE_DATES = [
  { day: 'Wed', num: '23', label: 'Wed, 23 Dec' },
  { day: 'Thu', num: '24', label: 'Thu, 24 Dec' },
  { day: 'Fri', num: '25', label: 'Fri, 25 Dec' },
  { day: 'Sat', num: '26', label: 'Sat, 26 Dec' },
  { day: 'Sun', num: '27', label: 'Sun, 27 Dec' },
];

export interface RescheduleSlotGroup {
  title: string;
  slots: { label: string; disabled?: boolean }[];
}

export const RESCHEDULE_SLOT_GROUPS: RescheduleSlotGroup[] = [
  {
    title: 'MORNING',
    slots: [
      { label: '10:00 AM', disabled: true },
      { label: '10:30 AM' },
      { label: '11:15 AM' },
    ],
  },
  {
    title: 'AFTERNOON',
    slots: [
      { label: '12:30 PM' },
      { label: '02:00 PM', disabled: true },
      { label: '03:15 PM' },
    ],
  },
  {
    title: 'EVENING',
    slots: [
      { label: '06:00 PM' },
      { label: '07:15 PM' },
      { label: '08:30 PM', disabled: true },
    ],
  },
];
