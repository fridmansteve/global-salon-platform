import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Image,
  Linking,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { useAppState } from '../context/AppStateContext';
import { getSalonDetails } from '@deaol/backend/catalog';
import {
  ATELIER_GALLERY,
  BOOKING_SERVICES,
  NEAREST_TRANSIT,
  SALON_AMENITIES,
  SALON_OFFERS,
  SALON_REVIEWS,
  SIMILAR_SALONS,
  formatINR,
} from '../data/bookingData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'SalonDetails'>;

const WINDOW_WIDTH = Dimensions.get('window').width;
const GALLERY_WIDTH = WINDOW_WIDTH - spacing.pageMargin * 2;
const GALLERY_HEIGHT = Math.round(GALLERY_WIDTH * 0.8);

const WHY_CHOOSE = [
  {
    icon: 'verified' as const,
    title: 'Trained & Certified Stylists',
    body: 'Senior professionals vetted with 5+ years of salon experience.',
  },
  {
    icon: 'sanitizer' as const,
    title: 'Hospital-Grade Hygiene',
    body: 'Sealed single-use kits and UV-sterilised tools before every slot.',
  },
  {
    icon: 'schedule' as const,
    title: 'Zero Wait & Upfront Pricing',
    body: 'Walk straight into your reserved chair with transparent GST billing.',
  },
];

export function SalonDetailsScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { booking, toggleBookingService, setBookingSalon, bookingSubtotal } = useAppState();
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [salonDetails, setSalonDetails] = useState<Awaited<ReturnType<typeof getSalonDetails>>>(null);
  const [detailsLoading, setDetailsLoading] = useState(Boolean(route.params?.salonId));
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const salonName = salonDetails?.salon.display_name || route.params?.salonName || booking.salonName || 'Salon';

  useEffect(() => {
    const salonId = route.params?.salonId;
    if (!salonId) return;
    let active = true;
    setDetailsLoading(true);
    setDetailsError(null);
    getSalonDetails(salonId)
      .then((result) => {
        if (!active) return;
        if (!result) setDetailsError('This salon is not currently available.');
        setSalonDetails(result);
        if (result) setBookingSalon(result.salon.display_name, result.branches[0]?.locality || result.branches[0]?.city || '', result.salon.id);
      })
      .catch((error: unknown) => {
        if (active) setDetailsError(error instanceof Error ? error.message : 'Could not load salon details.');
      })
      .finally(() => { if (active) setDetailsLoading(false); });
    return () => { active = false; };
  }, [route.params?.salonId, setBookingSalon]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleGalleryScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / GALLERY_WIDTH);
    setGalleryIndex(Math.max(0, Math.min(ATELIER_GALLERY.length - 1, idx)));
  };

  const handleCopyCode = (id: string) => {
    setCopiedId(id);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedId(null), 1800);
  };

  const openMaps = () => {
    const query = encodeURIComponent(`${salonName} Indiranagar Bengaluru`);
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`).catch(() => {});
  };

  const selectedCount = booking.selectedServiceIds.length;
  const popularServices = salonDetails?.services.slice(0, 3) ?? (route.params?.salonId ? [] : BOOKING_SERVICES.slice(0, 3));

  return (
    <GlowBackground variant="home">
      <View style={styles.root}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: Math.max(spacing.gutterSm, insets.top + 6),
              paddingBottom: 112 + Math.max(0, insets.bottom),
            },
          ]}
        >
          {/* Top Hero Box */}
          <View style={styles.heroBox}>
            <View style={{ width: GALLERY_WIDTH, height: GALLERY_HEIGHT }}>
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={handleGalleryScroll}
              >
                {ATELIER_GALLERY.map((uri, i) => (
                  <Image
                    key={`gal-${i}`}
                    source={uri}
                    style={{ width: GALLERY_WIDTH, height: GALLERY_HEIGHT }}
                  />
                ))}
              </ScrollView>

              <LinearGradient
                colors={['rgba(18,15,14,0.52)', 'transparent', 'rgba(18,15,14,0.68)']}
                pointerEvents="none"
                style={StyleSheet.absoluteFill}
              />

              {/* Floating Top Bar */}
              <View style={styles.galleryTopBar}>
                <Pressable
                  onPress={() => navigation.goBack()}
                  accessibilityLabel="Back"
                  style={styles.floatCircleBtn}
                >
                  <MaterialIcons name="arrow-back" size={20} color={colors.darkOnSurface} />
                </Pressable>

                <Pressable onPress={openMaps} style={styles.mapsPill}>
                  <MaterialIcons name="map" size={14} color={colors.darkOnSurface} />
                  <Text style={styles.mapsPillText}>Maps</Text>
                </Pressable>
              </View>

              {/* Dynamic Counter */}
              <View style={styles.counterPill}>
                <Text style={styles.counterText}>
                  {galleryIndex + 1} / {ATELIER_GALLERY.length}
                </Text>
              </View>
            </View>

            {/* Info Block inside top box */}
            <View style={styles.heroInfo}>
              <View style={styles.badgeMetaRow}>
                <View style={styles.sigBadge}>
                  <MaterialIcons
                    name="auto-awesome"
                    size={11}
                    color={colors.darkOnPrimaryContainer}
                  />
                  <Text style={styles.sigBadgeText}>Kora Signature</Text>
                </View>
                <Text style={styles.companyMeta}>Company-Serviced · Unisex</Text>
              </View>

              <LinearGradient
                colors={['rgba(228,153,125,0.16)', 'rgba(140,211,204,0.08)', 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.nameBanner}
              >
                <Text style={styles.salonTitle} numberOfLines={1}>
                  {salonName}
                </Text>
                <View style={styles.ratingPill}>
                  <MaterialIcons name="star" size={13} color={colors.darkPrimary} />
                  <Text style={styles.ratingPillText}>4.9</Text>
                </View>
              </LinearGradient>

              <Text style={styles.addressText}>
                {salonDetails?.branches[0] ? [salonDetails.branches[0].address_line_1, salonDetails.branches[0].address_line_2, salonDetails.branches[0].locality, salonDetails.branches[0].city, salonDetails.branches[0].postal_code].filter(Boolean).join(', ') : route.params?.salonId ? 'Address details unavailable' : 'Indiranagar, Bengaluru' }
              </Text>

              <View style={styles.quickStatStrip}>
                <Pressable onPress={openMaps} style={styles.quickStatItem}>
                  <MaterialIcons name="directions" size={15} color={colors.darkTertiary} />
                  <Text style={styles.quickStatText}>Locate</Text>
                </Pressable>
                <View style={styles.statSep} />
                <View style={styles.quickStatItem}>
                  <MaterialIcons name="groups" size={15} color={colors.darkPrimary} />
                  <Text style={styles.quickStatText}>{salonDetails ? `${salonDetails.staff.length} Stylists` : '— Stylists'}</Text>
                </View>
                <View style={styles.statSep} />
                <View style={styles.quickStatItem}>
                  <MaterialIcons name="spa" size={15} color={colors.darkOnSurfaceVariant} />
                  <Text style={styles.quickStatText}>{salonDetails ? `${salonDetails.services.length} Services` : '— Services'}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Offers for You */}
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>Offers for You</Text>
              <Pressable onPress={() => navigation.navigate('Offers')}>
                <Text style={styles.sectionLink}>All Offers</Text>
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.offersRow}
            >
              {SALON_OFFERS.map((offer) => {
                const isCopied = copiedId === offer.id;
                return (
                  <View
                    key={offer.id}
                    style={[styles.offerCard, offer.featured && styles.offerCardFeatured]}
                  >
                    <View style={styles.offerTop}>
                      <Text style={styles.offerTag}>{offer.tag}</Text>
                      <Text style={styles.offerHeadline}>{offer.headline}</Text>
                    </View>
                    <Text style={styles.offerDesc}>{offer.desc}</Text>
                    <View style={styles.offerBottom}>
                      <View style={styles.codeBox}>
                        <Text style={styles.codeText}>{offer.code}</Text>
                      </View>
                      <Pressable
                        onPress={() => handleCopyCode(offer.id)}
                        style={[styles.copyBtn, isCopied && styles.copyBtnDone]}
                      >
                        <Text style={[styles.copyBtnText, isCopied && styles.copyBtnTextDone]}>
                          {isCopied ? 'Copied ✓' : 'Copy Code'}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          </View>

          {/* Nearest Transit */}
          <View style={styles.card}>
            <View style={styles.sectionHeadCompact}>
              <Text style={styles.sectionTitle}>Nearest Transit</Text>
              <Pressable onPress={openMaps}>
                <Text style={styles.sectionLink}>Directions</Text>
              </Pressable>
            </View>

            {NEAREST_TRANSIT.map((t, idx) => {
              const iconColor =
                t.accent === 'tertiary'
                  ? colors.darkTertiary
                  : t.accent === 'primary'
                  ? colors.darkPrimary
                  : colors.darkOnSurfaceVariant;
              return (
                <View
                  key={t.id}
                  style={[styles.transitRow, idx > 0 && styles.transitDivider]}
                >
                  <View style={styles.transitIconBox}>
                    <MaterialIcons name={t.icon} size={18} color={iconColor} />
                  </View>
                  <View style={styles.transitInfo}>
                    <Text style={styles.transitName}>{t.name}</Text>
                    <Text style={styles.transitSub}>{t.sub}</Text>
                  </View>
                  <Text style={styles.transitDist}>{t.distance}</Text>
                </View>
              );
            })}
          </View>

          {/* About This Salon */}
          <View style={styles.card}>
            <View style={styles.sectionHeadCompact}>
              <Text style={styles.sectionTitle}>About This Salon</Text>
              <View style={styles.hoursBadge}>
                <Text style={styles.hoursText}>10 AM – 9:30 PM</Text>
              </View>
            </View>
            <Text style={styles.aboutBody}>
              A calm, architectural studio in the heart of Indiranagar offering precision cuts,
              botanical scalp rituals, and tailored grooming with zero wait times.
            </Text>
            <View style={styles.amenitiesWrap}>
              {SALON_AMENITIES.map((item) => (
                <View key={item} style={styles.amenityChip}>
                  <MaterialIcons name="check" size={12} color={colors.darkTertiary} />
                  <Text style={styles.amenityText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 60 min resolution banner */}
          <View style={styles.guaranteeCard}>
            <View style={styles.guaranteeCircle}>
              <Text style={styles.guaranteeNum}>60</Text>
              <Text style={styles.guaranteeUnit}>MIN</Text>
            </View>
            <View style={styles.guaranteeCopy}>
              <Text style={styles.guaranteeTitle}>
                60 min resolution assured or full refund*
              </Text>
              <Text style={styles.guaranteeSub}>
                If your chair isn’t ready or you’re unhappy with the session, Kora resolves it fast.
              </Text>
            </View>
          </View>

          {/* Why Choose Company-Serviced */}
          <View style={styles.card}>
            <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>
              Why Choose Company-Serviced?
            </Text>
            <View style={{ gap: 12 }}>
              {WHY_CHOOSE.map((row) => (
                <View key={row.title} style={styles.whyRow}>
                  <View style={styles.whyIconBox}>
                    <MaterialIcons name={row.icon} size={18} color={colors.darkPrimary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.whyTitle}>{row.title}</Text>
                    <Text style={styles.whyBody}>{row.body}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Popular Services */}
          <View style={styles.card}>
            <View style={styles.sectionHeadCompact}>
              <Text style={styles.sectionTitle}>Popular Services</Text>
              <Pressable onPress={() => navigation.navigate('SelectServices', { salonId: salonDetails?.salon.id || route.params?.salonId })}>
                <Text style={styles.sectionLink}>Full Menu</Text>
              </Pressable>
            </View>

            {detailsLoading ? <Text style={styles.serviceMeta}>Loading live services…</Text> : null}
            {detailsError ? <Text style={styles.serviceMeta}>{detailsError}</Text> : null}
            {popularServices.map((svc, idx) => {
              const added = booking.selectedServiceIds.includes(svc.id);
              return (
                <View
                  key={svc.id}
                  style={[styles.serviceRow, idx > 0 && styles.transitDivider]}
                >
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={styles.serviceName}>{svc.name}</Text>
                    <Text style={styles.serviceMeta}>{'duration_minutes' in svc ? `${svc.duration_minutes} mins` : svc.meta}</Text>
                    <Text style={styles.servicePrice}>{'price_minor' in svc ? formatINR(Number(svc.price_minor) / 100) : formatINR(svc.price)}</Text>
                  </View>
                  <Pressable
                    onPress={() => toggleBookingService(svc.id)}
                    style={[styles.addBtn, added && styles.addBtnActive]}
                  >
                    <Text style={[styles.addBtnText, added && styles.addBtnTextActive]}>
                      {added ? 'Added ✓' : 'Add +'}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>

          {/* Reviews */}
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <View style={styles.reviewsTitleRow}>
                <Text style={styles.sectionTitle}>Reviews</Text>
                <View style={styles.reviewCountPill}>
                  <Text style={styles.reviewCountText}>318</Text>
                </View>
              </View>
              <Text style={styles.reviewOverall}>4.9 ★</Text>
            </View>

            <View style={{ gap: 10 }}>
              {SALON_REVIEWS.map((rev) => (
                <View key={rev.id} style={styles.reviewCard}>
                  <View style={styles.reviewTop}>
                    <View
                      style={[
                        styles.revBadge,
                        rev.badgeAccent && styles.revBadgeAccent,
                      ]}
                    >
                      <Text
                        style={[
                          styles.revBadgeText,
                          rev.badgeAccent && styles.revBadgeTextAccent,
                        ]}
                      >
                        {rev.badge}
                      </Text>
                    </View>
                    <Text style={styles.revRating}>{rev.rating}</Text>
                  </View>
                  <Text style={styles.revTitle}>{rev.title}</Text>
                  <Text style={styles.revBody}>{rev.body}</Text>
                  <View style={styles.revAuthorRow}>
                    <Image source={rev.avatar} style={styles.revAvatar} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.revAuthor}>{rev.author}</Text>
                      <Text style={styles.revMeta}>
                        {rev.service} · {rev.date}
                      </Text>
                    </View>
                    <View style={styles.revStats}>
                      <MaterialIcons name="thumb-up" size={12} color={colors.darkOutline} />
                      <Text style={styles.revStatText}>{rev.likes}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* You Might Also Like */}
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>You Might Also Like</Text>
              <Pressable onPress={() => navigation.navigate('Discover')}>
                <Text style={styles.sectionLink}>See All</Text>
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.similarRow}
            >
              {SIMILAR_SALONS.map((s) => (
                <Pressable
                  key={s.id}
                  onPress={() => {
                    const areaPart = s.meta.split('·')[0].trim();
                    setBookingSalon(s.name, areaPart);
                    navigation.push('SalonDetails', { salonId: s.id, salonName: s.name });
                  }}
                  style={styles.similarCard}
                >
                  <Image source={s.imageUri} style={styles.similarImg} />
                  <View style={styles.similarBody}>
                    <Text style={styles.similarName} numberOfLines={1}>
                      {s.name}
                    </Text>
                    <Text style={styles.similarMeta} numberOfLines={1}>
                      {s.meta}
                    </Text>
                    <View style={styles.similarFooter}>
                      <Text style={styles.similarPrice}>{s.price}</Text>
                      <Text style={styles.similarRating}>{s.rating}</Text>
                    </View>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </ScrollView>

        {/* Sticky Bottom Bar */}
        <View
          style={[
            styles.stickyBar,
            { paddingBottom: Math.max(12, insets.bottom + 8) },
          ]}
        >
          <View>
            <Text style={styles.stickyMeta}>
              {selectedCount} {selectedCount === 1 ? 'service' : 'services'} selected
            </Text>
            <Text style={styles.stickyTotal}>{formatINR(bookingSubtotal)}</Text>
          </View>
          <Pressable
            onPress={() => navigation.navigate('SelectServices', { salonId: salonDetails?.salon.id || route.params?.salonId })}
            style={styles.stickyBtn}
          >
            <Text style={styles.stickyBtnText}>Book Now</Text>
            <MaterialIcons
              name="arrow-forward"
              size={16}
              color={colors.darkSurfaceContainerLowest}
            />
          </Pressable>
        </View>
      </View>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    gap: 16,
  },
  heroBox: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  galleryTopBar: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  floatCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: radii.full,
    backgroundColor: 'rgba(18, 15, 14, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(245, 241, 236, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.full,
    backgroundColor: 'rgba(18, 15, 14, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(245, 241, 236, 0.16)',
  },
  mapsPillText: {
    ...typography.labelMd,
    color: colors.darkOnSurface,
  },
  counterPill: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: 'rgba(18, 15, 14, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(245, 241, 236, 0.16)',
  },
  counterText: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOnSurface,
  },
  heroInfo: {
    padding: 14,
    gap: 10,
  },
  badgeMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sigBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.darkPrimaryContainer,
  },
  sigBadgeText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: colors.darkOnPrimaryContainer,
  },
  companyMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  nameBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: radii.default,
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.25)',
    gap: 10,
  },
  salonTitle: {
    flex: 1,
    ...typography.headlineMd,
    color: colors.darkOnSurface,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  ratingPillText: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurface,
  },
  addressText: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    lineHeight: 18,
  },
  quickStatStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.darkOutlineVariant,
  },
  quickStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  quickStatText: {
    ...typography.labelMd,
    color: colors.darkOnSurface,
  },
  statSep: {
    width: 1,
    height: 16,
    backgroundColor: colors.darkOutlineVariant,
  },
  section: { gap: 10 },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeadCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  sectionLink: {
    ...typography.labelMd,
    color: colors.darkPrimary,
  },
  offersRow: { gap: 10 },
  offerCard: {
    width: 264,
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 8,
  },
  offerCardFeatured: {
    borderColor: 'rgba(228, 153, 125, 0.55)',
    backgroundColor: '#241C18',
  },
  offerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  offerTag: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 0.7,
    color: colors.darkPrimary,
    textTransform: 'uppercase',
  },
  offerHeadline: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.darkTertiary,
  },
  offerDesc: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  offerBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  codeBox: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.darkOutline,
    backgroundColor: colors.darkSurfaceContainerLowest,
  },
  codeText: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 0.8,
    color: colors.darkOnSurface,
  },
  copyBtn: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radii.default,
    backgroundColor: colors.darkOnSurface,
  },
  copyBtnDone: {
    backgroundColor: colors.darkTertiaryContainer,
  },
  copyBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.semiBold,
    color: colors.darkSurfaceContainerLowest,
  },
  copyBtnTextDone: {
    color: colors.darkOnTertiaryContainer,
  },
  card: {
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  transitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  transitDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.darkOutlineVariant,
  },
  transitIconBox: {
    width: 34,
    height: 34,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transitInfo: { flex: 1 },
  transitName: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  transitSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  transitDist: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
  },
  hoursBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  hoursText: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    color: colors.darkTertiary,
  },
  aboutBody: {
    ...typography.bodyMd,
    color: colors.darkOnSurfaceVariant,
    marginBottom: 12,
  },
  amenitiesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amenityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  amenityText: {
    ...typography.bodySm,
    color: colors.darkOnSurface,
  },
  guaranteeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: '#172322',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.35)',
  },
  guaranteeCircle: {
    width: 52,
    height: 52,
    borderRadius: radii.full,
    backgroundColor: colors.darkTertiaryContainer,
    borderWidth: 1,
    borderColor: colors.darkTertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guaranteeNum: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 18,
    color: colors.darkOnTertiaryContainer,
  },
  guaranteeUnit: {
    fontFamily: fonts.monoMedium,
    fontSize: 9,
    color: colors.darkTertiary,
  },
  guaranteeCopy: { flex: 1 },
  guaranteeTitle: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  guaranteeSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 2,
  },
  whyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  whyIconBox: {
    width: 34,
    height: 34,
    borderRadius: radii.default,
    backgroundColor: 'rgba(228, 153, 125, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  whyTitle: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  whyBody: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 1,
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  serviceName: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  serviceMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 2,
  },
  servicePrice: {
    fontFamily: fonts.monoMedium,
    fontSize: 13,
    color: colors.darkOnSurface,
    marginTop: 4,
  },
  addBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.default,
    borderWidth: 1,
    borderColor: colors.darkOutline,
    backgroundColor: colors.darkSurfaceContainer,
  },
  addBtnActive: {
    backgroundColor: colors.darkTertiaryContainer,
    borderColor: colors.darkTertiary,
  },
  addBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.semiBold,
    color: colors.darkOnSurface,
  },
  addBtnTextActive: {
    color: colors.darkOnTertiaryContainer,
  },
  reviewsTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reviewCountPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  reviewCountText: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
  },
  reviewOverall: {
    fontFamily: fonts.monoMedium,
    fontSize: 13,
    color: colors.darkPrimary,
  },
  reviewCard: {
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 6,
  },
  reviewTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  revBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
  },
  revBadgeAccent: {
    backgroundColor: colors.darkTertiaryContainer,
  },
  revBadgeText: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.darkOnSurfaceVariant,
  },
  revBadgeTextAccent: {
    color: colors.darkOnTertiaryContainer,
  },
  revRating: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkPrimary,
  },
  revTitle: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  revBody: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    lineHeight: 18,
  },
  revAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  revAvatar: {
    width: 30,
    height: 30,
    borderRadius: radii.full,
  },
  revAuthor: {
    ...typography.labelMd,
    color: colors.darkOnSurface,
  },
  revMeta: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.darkOutline,
  },
  revStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  revStatText: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOutline,
  },
  similarRow: { gap: 10 },
  similarCard: {
    width: 196,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  similarImg: {
    width: '100%',
    height: 112,
  },
  similarBody: {
    padding: 10,
    gap: 2,
  },
  similarName: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  similarMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  similarFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  similarPrice: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurface,
  },
  similarRating: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkPrimary,
  },
  stickyBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 12,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderTopWidth: 1,
    borderTopColor: colors.darkOutlineVariant,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 16,
  },
  stickyMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  stickyTotal: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.darkOnSurface,
  },
  stickyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  stickyBtnText: {
    ...typography.labelLg,
    color: colors.darkSurfaceContainerLowest,
  },
});
