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
  source: ImageSourcePropType;
  width: number;
}

export const COLLAGE_IMAGES: Record<'row1' | 'row2' | 'row3' | 'row4', readonly CollageTile[]> = {
  row1: [
    { id: 'r1-1', source: IMG_SALON_INDIRANAGAR, width: 160 },
    { id: 'r1-2', source: IMG_HERO_SPA, width: 176 },
    { id: 'r1-3', source: IMG_SERVICE_FACIAL, width: 160 },
    { id: 'r1-4', source: IMG_SALON_KORAMANGALA, width: 176 },
  ],
  row2: [
    { id: 'r2-1', source: IMG_SERVICE_HAIRCUT, width: 176 },
    { id: 'r2-2', source: IMG_SALON_JAYANAGAR, width: 160 },
    { id: 'r2-3', source: IMG_HERO_GLOW, width: 176 },
    { id: 'r2-4', source: IMG_SALON_MG_ROAD, width: 160 },
  ],
  row3: [
    { id: 'r3-1', source: IMG_SALON_MG_ROAD, width: 160 },
    { id: 'r3-2', source: IMG_SERVICE_FACIAL, width: 176 },
    { id: 'r3-3', source: IMG_SALON_INDIRANAGAR, width: 160 },
    { id: 'r3-4', source: IMG_HERO_SPA, width: 176 },
  ],
  row4: [
    { id: 'r4-1', source: IMG_SALON_KORAMANGALA, width: 176 },
    { id: 'r4-2', source: IMG_SERVICE_HAIRCUT, width: 160 },
    { id: 'r4-3', source: IMG_SALON_JAYANAGAR, width: 176 },
    { id: 'r4-4', source: IMG_HERO_GLOW, width: 160 },
  ],
};

export const TAKEN_USERNAMES = ['admin', 'kora', 'arjun', 'salon'];
export const USERNAME_SUGGESTIONS = ['steve_frid', 'steve_blr', 'frid_styles'];

export interface BengaluruArea {
  id: string;
  name: string;
  subtitle: string;
  shortLabel: string;
  isDefault?: boolean;
}

export const BENGALURU_AREAS: BengaluruArea[] = [
  {
    id: 'indiranagar',
    name: 'Indiranagar',
    subtitle: '100 Feet Road, Bengaluru, Karnataka',
    shortLabel: 'Indiranagar, Bengaluru',
    isDefault: true,
  },
  {
    id: 'koramangala',
    name: 'Koramangala 4th Block',
    subtitle: 'Bengaluru, Karnataka',
    shortLabel: 'Koramangala, Bengaluru',
  },
  {
    id: 'jayanagar',
    name: 'Jayanagar 3rd Block',
    subtitle: 'Bengaluru, Karnataka',
    shortLabel: 'Jayanagar, Bengaluru',
  },
  {
    id: 'mg-road',
    name: 'MG Road & Lavelle Road',
    subtitle: 'Bengaluru, Karnataka',
    shortLabel: 'MG Road, Bengaluru',
  },
  {
    id: 'hsr-layout',
    name: 'HSR Layout Sector 2',
    subtitle: 'Bengaluru, Karnataka',
    shortLabel: 'HSR Layout, Bengaluru',
  },
];

export const USER_AVATAR_URI: ImageSourcePropType = IMG_SERVICE_HAIRCUT;

export const STYLIST_AVATAR_URI: ImageSourcePropType = IMG_SERVICE_FACIAL;

export interface PromoBanner {
  id: string;
  source: ImageSourcePropType;
  leftTag: string;
  leftLine1: string;
  leftLine2: string;
  leftHandle: string;
  rightTag: string;
  rightLine1: string;
  rightLine2: string;
  rightSite: string;
}

export const PROMO_BANNERS: PromoBanner[] = [
  {
    id: 'first-glow',
    source: IMG_OFFER_FIRST_GLOW,
    leftTag: 'SPECIAL OFFER',
    leftLine1: 'FIRST',
    leftLine2: 'GLOW',
    leftHandle: '@kora.salon',
    rightTag: 'UP TO 30% OFF',
    rightLine1: 'SALON',
    rightLine2: 'STYLE',
    rightSite: 'korasalon.in',
  },
  {
    id: 'groom-craft',
    source: IMG_OFFER_GROOM_CRAFT,
    leftTag: 'WEEKEND DEAL',
    leftLine1: 'GROOM',
    leftLine2: 'CRAFT',
    leftHandle: '@kora.salon',
    rightTag: 'SAVE ₹400',
    rightLine1: 'SPA &',
    rightLine2: 'FACIAL',
    rightSite: 'korasalon.in',
  },
];

export interface ServiceItem {
  id: string;
  label: string;
  icon:
    | 'content-cut'
    | 'palette'
    | 'spa'
    | 'face-retouching-natural'
    | 'face'
    | 'water-drop'
    | 'back-hand'
    | 'brush'
    | 'diamond'
    | 'self-improvement';
}

export const SERVICE_CATEGORIES: ServiceItem[] = [
  { id: 'haircut', label: 'Haircut', icon: 'content-cut' },
  { id: 'colour', label: 'Colour', icon: 'palette' },
  { id: 'hair-spa', label: 'Hair Spa', icon: 'spa' },
  { id: 'beard', label: 'Beard', icon: 'face-retouching-natural' },
  { id: 'facial', label: 'Facial', icon: 'face' },
  { id: 'skin-care', label: 'Skin Care', icon: 'water-drop' },
  { id: 'manicure', label: 'Manicure', icon: 'back-hand' },
  { id: 'makeup', label: 'Makeup', icon: 'brush' },
  { id: 'bridal', label: 'Bridal', icon: 'diamond' },
  { id: 'massage', label: 'Massage', icon: 'self-improvement' },
];

export type SalonTier = 'Essential' | 'Classic' | 'Luxe' | 'Signature';

export interface TrendingSalon {
  id: string;
  name: string;
  tier: SalonTier;
  location: string;
  rating: string;
  priceFrom: string;
  imageUri: ImageSourcePropType;
}

export const TRENDING_SALONS: TrendingSalon[] = [
  {
    id: 'tattva-trending',
    name: 'Tattva Skin & Spa',
    tier: 'Luxe',
    location: 'Jayanagar',
    rating: '4.9',
    priceFrom: '₹699',
    imageUri: IMG_SALON_JAYANAGAR,
  },
  {
    id: 'veda-bridal-trending',
    name: 'Veda Bridal Lounge',
    tier: 'Essential',
    location: 'Lavelle Rd',
    rating: '4.8',
    priceFrom: '₹1,199',
    imageUri: IMG_SALON_MG_ROAD,
  },
];

export interface PopularSalon {
  id: string;
  name: string;
  tier: SalonTier;
  offerBadge: string;
  address: string;
  distance: string;
  rating: string;
  priceFrom: string;
  specialty: string;
  imageUri: ImageSourcePropType;
  initialFavorite?: boolean;
}

export const SALON_TIERS: Array<'all' | SalonTier> = [
  'all',
  'Essential',
  'Classic',
  'Luxe',
  'Signature',
];

export const POPULAR_SALONS: PopularSalon[] = [
  {
    id: 'atelier-hair-studio',
    name: 'Atelier Hair Studio',
    tier: 'Signature',
    offerBadge: '20% OFF',
    address: '100 Feet Rd, Indiranagar',
    distance: '1.2 km',
    rating: '4.9',
    priceFrom: '₹499',
    specialty: 'Hair & Spa',
    imageUri: IMG_SALON_INDIRANAGAR,
    initialFavorite: false,
  },
  {
    id: 'bespoke-grooming-co',
    name: 'Bespoke Grooming Co.',
    tier: 'Classic',
    offerBadge: '₹250 OFF',
    address: '4th Block, Koramangala',
    distance: '2.4 km',
    rating: '4.8',
    priceFrom: '₹399',
    specialty: 'Grooming',
    imageUri: IMG_SALON_KORAMANGALA,
    initialFavorite: true,
  },
  {
    id: 'tattva-skin-spa',
    name: 'Tattva Skin & Spa',
    tier: 'Luxe',
    offerBadge: '15% OFF',
    address: '4th Block, Jayanagar',
    distance: '3.1 km',
    rating: '4.9',
    priceFrom: '₹699',
    specialty: 'Skin & Rituals',
    imageUri: IMG_SALON_JAYANAGAR,
    initialFavorite: false,
  },
  {
    id: 'veda-express-studio',
    name: 'Veda Express Studio',
    tier: 'Essential',
    offerBadge: 'FLAT ₹150',
    address: 'MG Road, Central',
    distance: '1.8 km',
    rating: '4.7',
    priceFrom: '₹249',
    specialty: 'Quick Cuts',
    imageUri: IMG_SALON_MG_ROAD,
    initialFavorite: false,
  },
];

export interface CuratedItem {
  id: string;
  title: string;
  subtitle: string;
  icon: 'workspace-premium' | 'local-offer' | 'auto-awesome' | 'history';
  target: 'Discover' | 'Offers' | 'SalonDetails';
}

export const CURATED_COLLECTIONS: CuratedItem[] = [
  {
    id: 'top-rated',
    title: 'Top-Rated Salons',
    subtitle: '4.8★ & above',
    icon: 'workspace-premium',
    target: 'Discover',
  },
  {
    id: 'best-offers',
    title: 'Best Offers',
    subtitle: 'Up to 30% off',
    icon: 'local-offer',
    target: 'Offers',
  },
  {
    id: 'premium-studios',
    title: 'Premium Studios',
    subtitle: 'Luxury rituals',
    icon: 'auto-awesome',
    target: 'Discover',
  },
  {
    id: 'recently-viewed',
    title: 'Recently Viewed',
    subtitle: 'Atelier Hair Studio',
    icon: 'history',
    target: 'SalonDetails',
  },
];
