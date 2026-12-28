import type { ImageSourcePropType } from 'react-native';
import {
  IMG_HERO_GLOW,
  IMG_HERO_SPA,
  IMG_OFFER_FIRST_GLOW,
  IMG_OFFER_GROOM_CRAFT,
  IMG_SALON_INDIRANAGAR,
  IMG_SALON_JAYANAGAR,
  IMG_SALON_KORAMANGALA,
  IMG_SALON_MG_ROAD,
  IMG_SERVICE_FACIAL,
  IMG_SERVICE_HAIRCUT,
} from './localImages';

export interface CollageTile {
  id: string;
  width: number;
  source: ImageSourcePropType;
}

export const PARTNER_COLLAGE_ROWS: { row1: CollageTile[]; row2: CollageTile[] } = {
  row1: [
    { id: 'c1', width: 160, source: IMG_SALON_INDIRANAGAR },
    { id: 'c2', width: 176, source: IMG_SERVICE_FACIAL },
    { id: 'c3', width: 160, source: IMG_SERVICE_HAIRCUT },
    { id: 'c4', width: 176, source: IMG_SALON_KORAMANGALA },
  ],
  row2: [
    { id: 'c5', width: 176, source: IMG_SALON_JAYANAGAR },
    { id: 'c6', width: 160, source: IMG_HERO_SPA },
    { id: 'c7', width: 176, source: IMG_SALON_MG_ROAD },
    { id: 'c8', width: 160, source: IMG_HERO_GLOW },
  ],
};

export interface PartnerBooking {
  id: string;
  code: string;
  customerName: string;
  service: string;
  durationMins: number;
  stylist: string;
  price: number;
  timeSlot: string;
  chair?: string;
  status: 'in_chair' | 'waiting' | 'upcoming' | 'completed' | 'cancelled';
  paymentStatus: 'Paid' | 'Paid Online' | 'Settled' | 'Pay at Salon · Due';
  paymentMode?: 'online' | 'salon';
  rawPaymentStatus?: 'pending' | 'paid' | 'refunded';
  qrToken?: string;
  checkInOtp: string;
  avatar?: ImageSourcePropType;
}

export type ServiceCategory = 'hair' | 'grooming' | 'facial';

export interface PartnerServiceItem {
  id: string;
  name: string;
  category: ServiceCategory;
  duration: string;
  recommendedRange: string;
  price: number;
  active: boolean;
  image?: ImageSourcePropType;
  icon: 'face' | 'spa' | 'palette' | 'pan-tool' | 'auto-awesome' | 'self-improvement';
}

export interface PartnerStylist {
  id: string;
  name: string;
  role: string;
  rating: string;
  statusLabel: string;
  statusTone: 'primary' | 'tertiary' | 'muted';
  shift: string;
  onDuty: boolean;
  avatar?: ImageSourcePropType;
}

export interface PartnerSettlement {
  id: string;
  label: string;
  utr: string;
  amount: number;
  status: string;
}

export interface StudioDaySchedule {
  day: string;
  short: string;
  open: boolean;
  startTime: string;
  endTime: string;
}

export interface StudioPromo {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  live: boolean;
  featured?: boolean;
}

export interface GalleryPhotoItem {
  id: string;
  label: string;
  source: ImageSourcePropType;
}

export interface PartnerReview {
  id: string;
  customerName: string;
  meta: string;
  rating: number;
  comment: string;
  reply?: string;
}

export interface PartnerTicket {
  id: string;
  code: string;
  subject: string;
  category: string;
  updatedLabel: string;
  status: 'In Review' | 'Resolved' | 'Open';
}

export interface ChatMessageItem {
  id: string;
  from: 'studio' | 'customer';
  text: string;
  time: string;
}

export interface PartnerChatThread {
  id: string;
  customerName: string;
  initials: string;
  bookingCode: string;
  serviceSummary: string;
  lastMessage: string;
  timeLabel: string;
  unreadCount: number;
  online: boolean;
  phone: string;
  avatar?: ImageSourcePropType;
  messages: ChatMessageItem[];
}

export const INITIAL_BOOKINGS: PartnerBooking[] = [
  {
    id: 'bk-9012',
    code: '#KORA-9012',
    customerName: 'Arjun Kapoor',
    service: 'Haircut & Beard',
    durationMins: 45,
    stylist: 'Meera',
    price: 748,
    timeSlot: '11:00',
    chair: 'Chair 01',
    status: 'in_chair',
    paymentStatus: 'Paid',
    checkInOtp: '8314',
    avatar: IMG_HERO_GLOW,
  },
  {
    id: 'bk-9015',
    code: '#KORA-9015',
    customerName: 'Rohan Verma',
    service: 'Hydra Facial',
    durationMins: 50,
    stylist: 'Ananya',
    price: 1299,
    timeSlot: '11:30',
    status: 'waiting',
    paymentStatus: 'Paid Online',
    checkInOtp: '4921',
    avatar: IMG_SERVICE_FACIAL,
  },
  {
    id: 'bk-9019',
    code: '#KORA-9019',
    customerName: 'Priya Nair',
    service: 'Keratin Hair Spa',
    durationMins: 60,
    stylist: 'Rohan',
    price: 1499,
    timeSlot: '12:15 PM',
    status: 'upcoming',
    paymentStatus: 'Paid',
    checkInOtp: '6420',
  },
  {
    id: 'bk-9022',
    code: '#KORA-9022',
    customerName: 'Kavya Menon',
    service: 'Manicure & Pedicure',
    durationMins: 45,
    stylist: 'Ananya',
    price: 899,
    timeSlot: '01:30 PM',
    status: 'upcoming',
    paymentStatus: 'Paid',
    checkInOtp: '3107',
  },
  {
    id: 'bk-8994',
    code: '#KORA-8994',
    customerName: 'Vikram Sethi',
    service: 'Haircut & Style',
    durationMins: 40,
    stylist: 'Meera',
    price: 499,
    timeSlot: '10:00 AM',
    status: 'completed',
    paymentStatus: 'Settled',
    checkInOtp: '1152',
  },
];

export const INITIAL_SERVICES: PartnerServiceItem[] = [
  {
    id: 'svc-1',
    name: 'Signature Haircut',
    category: 'hair',
    duration: '45 mins',
    recommendedRange: '₹399 – ₹799',
    price: 499,
    active: true,
    image: IMG_SERVICE_HAIRCUT,
    icon: 'spa',
  },
  {
    id: 'svc-2',
    name: 'Beard Sculpt & Towel',
    category: 'grooming',
    duration: '30 mins',
    recommendedRange: '₹199 – ₹449',
    price: 249,
    active: true,
    icon: 'face',
  },
  {
    id: 'svc-3',
    name: 'Hydra Glow Facial',
    category: 'facial',
    duration: '50 mins',
    recommendedRange: '₹999 – ₹1,899',
    price: 1299,
    active: true,
    image: IMG_SERVICE_FACIAL,
    icon: 'spa',
  },
  {
    id: 'svc-4',
    name: 'Keratin Hair Spa',
    category: 'hair',
    duration: '60 mins',
    recommendedRange: '₹1,199 – ₹2,199',
    price: 1499,
    active: true,
    icon: 'spa',
  },
  {
    id: 'svc-5',
    name: 'Global Hair Colour',
    category: 'hair',
    duration: '90 mins',
    recommendedRange: '₹1,999 – ₹3,499',
    price: 2499,
    active: false,
    icon: 'palette',
  },
  {
    id: 'svc-6',
    name: 'Manicure & Pedi',
    category: 'grooming',
    duration: '45 mins',
    recommendedRange: '₹699 – ₹1,299',
    price: 899,
    active: false,
    icon: 'pan-tool',
  },
  {
    id: 'svc-7',
    name: 'Bridal Makeup',
    category: 'facial',
    duration: '120 mins',
    recommendedRange: '₹3,999 – ₹8,999',
    price: 4999,
    active: false,
    icon: 'auto-awesome',
  },
  {
    id: 'svc-8',
    name: 'Relaxing Head Massage',
    category: 'facial',
    duration: '35 mins',
    recommendedRange: '₹499 – ₹999',
    price: 699,
    active: false,
    icon: 'self-improvement',
  },
];

export const INITIAL_STYLISTS: PartnerStylist[] = [
  {
    id: 'sty-1',
    name: 'Meera Nair',
    role: 'Senior Hair Stylist · 4.9★',
    rating: '4.9',
    statusLabel: 'On Chair 01',
    statusTone: 'primary',
    shift: 'Shift: 10:00 – 20:00',
    onDuty: true,
    avatar: IMG_HERO_GLOW,
  },
  {
    id: 'sty-2',
    name: 'Ananya Sharma',
    role: 'Skin & Hydra Specialist · 4.8★',
    rating: '4.8',
    statusLabel: 'Available',
    statusTone: 'tertiary',
    shift: 'Shift: 10:00 – 20:00',
    onDuty: true,
    avatar: IMG_SERVICE_FACIAL,
  },
  {
    id: 'sty-3',
    name: 'Rohan Verma',
    role: 'Master Barber & Spa · 4.9★',
    rating: '4.9',
    statusLabel: 'On Break',
    statusTone: 'muted',
    shift: 'Shift: 11:00 – 21:00',
    onDuty: true,
    avatar: IMG_OFFER_GROOM_CRAFT,
  },
];

export const INITIAL_SETTLEMENTS: PartnerSettlement[] = [
  {
    id: 'set-1',
    label: '24 Dec Settlement',
    utr: 'UTR #HDFC9281741',
    amount: 11420,
    status: 'Credited',
  },
  {
    id: 'set-2',
    label: '23 Dec Settlement',
    utr: 'UTR #HDFC9280318',
    amount: 9860,
    status: 'Credited',
  },
];

export const INITIAL_SCHEDULE: StudioDaySchedule[] = [
  { day: 'Monday', short: 'Mon', open: true, startTime: '10:00 AM', endTime: '09:00 PM' },
  { day: 'Tuesday', short: 'Tue', open: true, startTime: '10:00 AM', endTime: '09:00 PM' },
  { day: 'Wednesday', short: 'Wed', open: true, startTime: '10:00 AM', endTime: '09:00 PM' },
  { day: 'Thursday', short: 'Thu', open: true, startTime: '10:00 AM', endTime: '09:00 PM' },
  { day: 'Friday', short: 'Fri', open: true, startTime: '10:00 AM', endTime: '09:00 PM' },
  { day: 'Saturday', short: 'Sat', open: true, startTime: '09:00 AM', endTime: '10:00 PM' },
  { day: 'Sunday', short: 'Sun', open: true, startTime: '09:00 AM', endTime: '10:00 PM' },
];

export const INITIAL_PROMOS: StudioPromo[] = [
  {
    id: 'pr-1',
    code: 'ATELIER20',
    title: '20% Off Weekday Mornings',
    subtitle: 'Valid Mon–Thu, 10:00 AM – 01:00 PM · 34 redemptions this month.',
    live: true,
    featured: true,
  },
  {
    id: 'pr-2',
    code: 'GLOW150',
    title: 'Flat ₹150 Off Facial Combos',
    subtitle: 'Min bill ₹999 · 19 redemptions this month.',
    live: true,
    featured: false,
  },
];

export const INITIAL_GALLERY_PHOTOS: GalleryPhotoItem[] = [
  { id: 'gal-1', label: 'Reception Area', source: IMG_SALON_INDIRANAGAR },
  { id: 'gal-2', label: 'Styling Floor', source: IMG_SALON_KORAMANGALA },
  { id: 'gal-3', label: 'Wash Lounge', source: IMG_SALON_MG_ROAD },
  { id: 'gal-4', label: 'Spa Suite', source: IMG_SALON_JAYANAGAR },
  { id: 'gal-5', label: 'Signature Lounge', source: IMG_OFFER_FIRST_GLOW },
];

export const INITIAL_REVIEWS: PartnerReview[] = [
  {
    id: 'rev-1',
    customerName: 'Riya Deshmukh',
    meta: 'Hydra Glow Facial · Meera Nair · 2h ago',
    rating: 5,
    comment: '"Super hygienic studio and zero wait time. Meera explained every step of the facial clearly."',
  },
  {
    id: 'rev-2',
    customerName: 'Arjun Malhotra',
    meta: 'Signature Haircut · Rohan Verma · Yesterday',
    rating: 5,
    comment: '"Clean fade and sharp beard sculpt. QR check-in was instant."',
  },
  {
    id: 'rev-3',
    customerName: 'Neha Kapoor',
    meta: 'Keratin Hair Spa · Ananya Sharma · 3d ago',
    rating: 4,
    comment: '"Loved the hair spa results. Weekend parking took 5 mins extra."',
    reply: '"Thank you Neha! We\'ve added a dedicated valet attendant for weekends."',
  },
];

export const INITIAL_TICKETS: PartnerTicket[] = [
  {
    id: 'tkt-904',
    code: '#KORA-PTR-904',
    subject: 'Requesting QR Standee Kit',
    category: 'Field Visit · Updated 3h ago',
    updatedLabel: 'In Review',
    status: 'In Review',
  },
  {
    id: 'tkt-882',
    code: '#KORA-PTR-882',
    subject: 'GSTIN Invoice Format Query',
    category: 'Payout & Tax · 2 days ago',
    updatedLabel: 'Resolved',
    status: 'Resolved',
  },
];

export const INITIAL_CHAT_THREADS: PartnerChatThread[] = [
  {
    id: 'thr-steve',
    customerName: 'Steve Rogers',
    initials: 'SR',
    bookingCode: '#KRA-849201',
    serviceSummary: 'Haircut · Ananya · 03:30 PM',
    lastMessage: "Just parking nearby, I'll be there in 5 mins.",
    timeLabel: '03:14 PM',
    unreadCount: 1,
    online: true,
    phone: '+919845099887',
    avatar: IMG_SERVICE_HAIRCUT,
    messages: [
      {
        id: 'm1',
        from: 'studio',
        text: 'Hi Steve! Your chair at Atelier Hair Studio is ready for 03:30 PM. Let us know once you arrive.',
        time: '03:12 PM',
      },
      {
        id: 'm2',
        from: 'customer',
        text: "Thanks! Just parking nearby, I'll be there in 5 minutes.",
        time: '03:14 PM',
      },
    ],
  },
  {
    id: 'thr-rohan',
    customerName: 'Rohan Verma',
    initials: 'RV',
    bookingCode: '#KORA-9015',
    serviceSummary: 'Hydra Facial · Ananya · 11:30 AM',
    lastMessage: 'I am at the reception desk now.',
    timeLabel: '11:18 AM',
    unreadCount: 1,
    online: true,
    phone: '+919845011223',
    messages: [
      {
        id: 'm-r1',
        from: 'customer',
        text: 'I am at the reception desk now.',
        time: '11:18 AM',
      },
    ],
  },
  {
    id: 'thr-priya',
    customerName: 'Priya Nair',
    initials: 'PN',
    bookingCode: '#KORA-9019',
    serviceSummary: 'Keratin Hair Spa · Rohan · 12:15 PM',
    lastMessage: 'You: See you at 12:15 PM!',
    timeLabel: '10:42 AM',
    unreadCount: 0,
    online: false,
    phone: '+919845077441',
    messages: [
      {
        id: 'm-p1',
        from: 'studio',
        text: 'See you at 12:15 PM!',
        time: '10:42 AM',
      },
    ],
  },
  {
    id: 'thr-arjun',
    customerName: 'Arjun Kapoor',
    initials: 'AK',
    bookingCode: '#KORA-9012',
    serviceSummary: 'Haircut & Beard · Meera · Chair 01',
    lastMessage: 'Checked in · Chair 01',
    timeLabel: '09:55 AM',
    unreadCount: 0,
    online: false,
    phone: '+919845066332',
    messages: [
      {
        id: 'm-a1',
        from: 'studio',
        text: 'Checked in · Chair 01',
        time: '09:55 AM',
      },
    ],
  },
];

export const PERIOD_EARNINGS = {
  today: { gross: '₹14,850', fee: '- ₹1,782', net: '₹13,068' },
  week: { gross: '₹84,200', fee: '- ₹10,104', net: '₹74,096' },
  month: { gross: '₹3,42,500', fee: '- ₹41,100', net: '₹3,01,400' },
} as const;
