import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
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
import Svg, { Line } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomNavDock, type DockTab } from '../components/BottomNavDock';
import { GlowBackground } from '../components/GlowBackground';
import { useAppState } from '../context/AppStateContext';
import {
  CURATED_COLLECTIONS,
  PROMO_BANNERS,
  SALON_TIERS,
  SERVICE_CATEGORIES,
  STYLIST_AVATAR_URI,
  USER_AVATAR_URI,
  type SalonTier,
} from '../data/koraData';
import type { RootStackParamList } from '../navigation/types';
import { listSalonDiscovery, listActiveBranches, listActiveServices, listCustomerFavoriteSalonIds, setCustomerFavorite } from '@deaol/backend/catalog';
import type { PopularSalon } from '../data/koraData';
import {
  IMG_SALON_INDIRANAGAR,
  IMG_SALON_KORAMANGALA,
  IMG_SALON_JAYANAGAR,
  IMG_SALON_MG_ROAD,
} from '../data/localImages';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const BANNER_WIDTH = 334;
const BANNER_GAP = 8;

function StarburstEdge({ side }: { side: 'left' | 'right' }) {
  const color =
    side === 'left' ? 'rgba(255,255,255,0.35)' : 'rgba(28,25,23,0.25)';
  return (
    <Svg
      width={24}
      height={48}
      viewBox="0 0 60 120"
      pointerEvents="none"
      style={[
        styles.starburst,
        side === 'left' ? { left: 0 } : { right: 0 },
      ]}
    >
      {side === 'left' ? (
        <>
          <Line x1="0" y1="60" x2="36" y2="20" stroke={color} strokeWidth="1.5" />
          <Line x1="0" y1="60" x2="46" y2="42" stroke={color} strokeWidth="1.5" />
          <Line x1="0" y1="60" x2="48" y2="60" stroke={color} strokeWidth="1.5" />
          <Line x1="0" y1="60" x2="46" y2="78" stroke={color} strokeWidth="1.5" />
          <Line x1="0" y1="60" x2="36" y2="100" stroke={color} strokeWidth="1.5" />
        </>
      ) : (
        <>
          <Line x1="60" y1="60" x2="24" y2="20" stroke={color} strokeWidth="1.5" />
          <Line x1="60" y1="60" x2="14" y2="42" stroke={color} strokeWidth="1.5" />
          <Line x1="60" y1="60" x2="12" y2="60" stroke={color} strokeWidth="1.5" />
          <Line x1="60" y1="60" x2="14" y2="78" stroke={color} strokeWidth="1.5" />
          <Line x1="60" y1="60" x2="24" y2="100" stroke={color} strokeWidth="1.5" />
        </>
      )}
    </Svg>
  );
}

function SheenSweep({ width = 334 }: { width?: number }) {
  const translateX = useRef(new Animated.Value(-width * 0.6)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(translateX, {
          toValue: width * 1.4,
          duration: 2100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.delay(2600),
        Animated.timing(translateX, {
          toValue: -width * 0.6,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [translateX, width]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.sheen,
        {
          width: width * 0.45,
          transform: [{ translateX }, { skewX: '-18deg' }],
        },
      ]}
    >
      <LinearGradient
        colors={['transparent', 'rgba(255,255,255,0.14)', 'transparent']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
}

export function HomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    selectedArea,
    remainingSeconds,
    totalSessionSeconds,
    setBookingSalon,
  } = useAppState();
  const [activeTier, setActiveTier] = useState<'all' | SalonTier>('all');
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);
  const [timelineWidth, setTimelineWidth] = useState(120);
  const [homeSalons, setHomeSalons] = useState<PopularSalon[]>([]);
  const [remoteFavoriteIds, setRemoteFavoriteIds] = useState<string[]>([]);
  const [homeLoading, setHomeLoading] = useState(true);
  const [homeError, setHomeError] = useState<string | null>(null);
  const homeSalonImages = [
    IMG_SALON_INDIRANAGAR,
    IMG_SALON_KORAMANGALA,
    IMG_SALON_JAYANAGAR,
    IMG_SALON_MG_ROAD,
  ];
  const homeSalonFilters: Array<'all' | SalonTier> = ['all'];

  useEffect(() => {
    let active = true;
    (async () => {
      setHomeLoading(true);
      setHomeError(null);
      try {
        const result = await listSalonDiscovery({ city: 'Bengaluru', page: 1, pageSize: 50 });
        const ids = result.items.map((item: any) => item.id);
        const [branches, favorites] = await Promise.all([
          listActiveBranches(ids, 'Bengaluru'),
          listCustomerFavoriteSalonIds().catch(() => [] as string[]),
        ]);
        const services = await Promise.all(ids.map((id: string) => listActiveServices(id)));
        const mapped = result.items.map((salon: any, index: number) => {
          const branch = branches.find((item: any) => item.salon_id === salon.id);
          const salonServices = services[index] ?? [];
          const priceMinor = salonServices.length
            ? Math.min(...salonServices.map((item: any) => Number(item.price_minor)))
            : null;
          const area = [branch?.locality, branch?.city].filter(Boolean).join(', ') || 'Bengaluru';
          return {
            id: salon.id,
            name: salon.display_name,
            tier: 'Essential' as const,
            offerBadge: '',
            address: area,
            distance: '',
            rating: 'New',
            priceFrom: priceMinor == null
              ? 'Price on request'
              : `₹${Math.round(priceMinor / 100).toLocaleString('en-IN')}`,
            specialty: salonServices.slice(0, 2).map((item: any) => item.name).join(' · ') || 'Salon services',
            imageUri: homeSalonImages[index % homeSalonImages.length],
          } satisfies PopularSalon;
        });
        if (active) {
          setHomeSalons(mapped);
          setRemoteFavoriteIds(favorites);
        }
      } catch (error) {
        if (active) setHomeError(error instanceof Error ? error.message : 'Could not load salons.');
      } finally {
        if (active) setHomeLoading(false);
      }
    })();
    return () => { active = false; };
  }, [selectedArea.id]);

  const openSalon = (salon: Pick<PopularSalon, 'id' | 'name' | 'address'>) => {
    const area = salon.address.split(',')[0]?.trim() || 'Bengaluru';
    setBookingSalon(salon.name, area, salon.id);
    navigation.navigate('SalonDetails', { salonId: salon.id, salonName: salon.name });
  };

  const handleToggleFavorite = async (salonId: string) => {
    const isFavorite = remoteFavoriteIds.includes(salonId);
    setRemoteFavoriteIds((previous) => isFavorite
      ? previous.filter((id) => id !== salonId)
      : [...previous, salonId]);
    try {
      await setCustomerFavorite({ salonId, isFavorite: !isFavorite });
    } catch (error) {
      setRemoteFavoriteIds((previous) => isFavorite
        ? [...previous, salonId]
        : previous.filter((id) => id !== salonId));
      setHomeError(error instanceof Error ? error.message : 'Could not update your saved salons.');
    }
  };

  // Live pulse dot animation
  const pulseOpacity = useRef(new Animated.Value(1)).current;
  const pulseScale = useRef(new Animated.Value(1)).current;
  // Traveling dot animation along booking timeline
  const travelProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(pulseOpacity, {
            toValue: 0.4,
            duration: 700,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseScale, {
            toValue: 0.8,
            duration: 700,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(pulseOpacity, {
            toValue: 1,
            duration: 700,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseScale, {
            toValue: 1,
            duration: 700,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ])
    );

    const travel = Animated.loop(
      Animated.timing(travelProgress, {
        toValue: 1,
        duration: 2600,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      })
    );

    pulse.start();
    travel.start();
    return () => {
      pulse.stop();
      travel.stop();
    };
  }, [pulseOpacity, pulseScale, travelProgress]);

  const filteredSalons = useMemo(() => {
    if (activeTier === 'all') return homeSalons;
    return homeSalons.filter((salon) => salon.tier === activeTier);
  }, [activeTier, homeSalons]);

  const formattedTimer = useMemo(() => {
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [remainingSeconds]);

  const progressPct = Math.min(
    100,
    Math.max(8, ((totalSessionSeconds - remainingSeconds) / totalSessionSeconds) * 100)
  );

  const handleBannerScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const idx = Math.round(x / (BANNER_WIDTH + BANNER_GAP));
    if (idx !== activeBannerIdx && idx >= 0 && idx < PROMO_BANNERS.length) {
      setActiveBannerIdx(idx);
    }
  };

  const handleDockSelect = (tab: DockTab) => {
    if (tab === 'Home') return;
    navigation.navigate(tab);
  };

  const travelingDotX = travelProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, Math.max(0, timelineWidth - 14)],
  });
  const travelingDotOpacity = travelProgress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.4, 1, 0.4],
  });

  const popularAreaLabel = selectedArea.name.includes('Indiranagar')
    ? 'Indiranagar'
    : selectedArea.name.split(' ')[0];

  return (
    <GlowBackground variant="home">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: Math.max(spacing.gutterLg, insets.top + 8),
          paddingBottom: 112 + insets.bottom,
          gap: spacing.gutterLg,
        }}
      >
        {/* Top Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Pressable onPress={() => navigation.navigate('Profile')}>
              <Image source={USER_AVATAR_URI} style={styles.avatar} />
            </Pressable>
            <View style={styles.greetingWrap}>
              <Text style={styles.greetingTitle} numberOfLines={1}>
                Hi, Steve
              </Text>
              <Pressable
                onPress={() => navigation.navigate('LocationPermission')}
                style={styles.locationRow}
              >
                <MaterialIcons name="location-on" size={14} color={colors.darkOnSurface} />
                <Text style={styles.locationText} numberOfLines={1}>
                  {selectedArea.shortLabel}
                </Text>
                <MaterialIcons
                  name="keyboard-arrow-down"
                  size={14}
                  color={colors.darkOnSurfaceVariant}
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              onPress={() => navigation.navigate('LocationPermission')}
              accessibilityLabel="Detect current location"
              style={styles.headerIconBtn}
            >
              <MaterialIcons name="my-location" size={18} color={colors.darkOnSurface} />
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate('Notifications')}
              accessibilityLabel="Notifications"
              style={styles.headerIconBtn}
            >
              <MaterialIcons name="notifications" size={20} color={colors.darkOnSurface} />
              <View style={styles.unreadDot} />
            </Pressable>
          </View>
        </View>

        {/* Quick Search Bar + Filter Button */}
        <View style={styles.searchRow}>
          <Pressable
            onPress={() => navigation.navigate('Discover')}
            style={styles.searchBar}
          >
            <MaterialIcons name="search" size={20} color={colors.darkOnSurface} />
            <Text style={styles.searchPlaceholder} numberOfLines={1}>
              Search services, salons or stylists...
            </Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Discover')}
            accessibilityLabel="Filter salons"
            style={styles.filterBtn}
          >
            <MaterialIcons name="tune" size={20} color={colors.darkOnSurface} />
          </Pressable>
        </View>

        {/* Promotional Banner Carousel */}
        <View style={styles.sectionTight}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={BANNER_WIDTH + BANNER_GAP}
            decelerationRate="fast"
            contentContainerStyle={styles.bannerTrack}
            onScroll={handleBannerScroll}
            scrollEventThrottle={16}
          >
            {PROMO_BANNERS.map((banner) => (
              <Pressable
                key={banner.id}
                onPress={() => navigation.navigate('Offers')}
                style={styles.bannerCard}
              >
                <Image
                  source={banner.source}
                  style={StyleSheet.absoluteFill}
                  resizeMode="cover"
                />
                <SheenSweep width={BANNER_WIDTH} />
                <StarburstEdge side="left" />
                <StarburstEdge side="right" />
                <View style={styles.bannerOverlay}>
                  <View style={styles.bannerColLeft}>
                    <Text style={styles.bannerTagLight}>{banner.leftTag}</Text>
                    <View>
                      <Text style={styles.bannerHeadlineLight}>{banner.leftLine1}</Text>
                      <Text style={styles.bannerHeadlineLight}>{banner.leftLine2}</Text>
                    </View>
                    <Text style={styles.bannerHandleLight}>{banner.leftHandle}</Text>
                  </View>
                  <View style={styles.bannerColRight}>
                    <Text style={styles.bannerTagDark}>{banner.rightTag}</Text>
                    <View>
                      <Text style={styles.bannerHeadlineDark}>{banner.rightLine1}</Text>
                      <Text style={styles.bannerHeadlineDark}>{banner.rightLine2}</Text>
                    </View>
                    <Text style={styles.bannerSiteDark}>{banner.rightSite}</Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.bannerDots}>
            {PROMO_BANNERS.map((b, idx) => (
              <View
                key={b.id}
                style={idx === activeBannerIdx ? styles.dotActive : styles.dotInactive}
              />
            ))}
          </View>
        </View>

        {/* Services 5×2 Grid */}
        <View style={[styles.sectionPadded, { gap: spacing.gutterSm }]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Services</Text>
            <Pressable
              onPress={() => navigation.navigate('Discover')}
              style={styles.sectionLinkRow}
            >
              <Text style={styles.sectionLink}>View all</Text>
              <MaterialIcons
                name="chevron-right"
                size={16}
                color={colors.darkOnSurfaceVariant}
              />
            </Pressable>
          </View>

          <View style={styles.servicesGrid}>
            {SERVICE_CATEGORIES.map((service) => (
              <Pressable
                key={service.id}
                onPress={() => navigation.navigate('Discover')}
                style={({ pressed }) => [
                  styles.serviceTile,
                  pressed && styles.tilePressed,
                ]}
              >
                <View style={styles.serviceIconBox}>
                  <MaterialIcons
                    name={service.icon}
                    size={19}
                    color={colors.darkOnSurface}
                  />
                </View>
                <Text style={styles.serviceLabel} numberOfLines={1}>
                  {service.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Recent Booking + Stylist Card */}
        <View style={[styles.sectionPadded, { gap: spacing.gutterSm }]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Booking</Text>
            <Pressable onPress={() => navigation.navigate('Bookings')}>
              <Text style={styles.sectionLink}>See All</Text>
            </Pressable>
          </View>

          <View style={{ gap: 8 }}>
            <View style={styles.bookingCard}>
              <View style={styles.bookingTopRow}>
                <Pressable
                  onPress={() => navigation.navigate('BookingDetails')}
                  style={{ flex: 1, gap: 4 }}
                >
                  <Text style={styles.bookingDate}>Today, 23 Dec</Text>
                  <Text style={styles.bookingSalon}>Atelier Hair Studio</Text>
                </Pressable>
                <View style={styles.bookingIconsRow}>
                  <Pressable
                    onPress={() =>
                      navigation.navigate('SalonDetails', {
                        salonName: 'Atelier Hair Studio',
                      })
                    }
                    accessibilityLabel="Salon services"
                    style={styles.squareActionBtn}
                  >
                    <MaterialIcons
                      name="content-cut"
                      size={18}
                      color={colors.darkOnSurface}
                    />
                  </Pressable>
                  <Pressable
                    onPress={() => navigation.navigate('BookingDetails')}
                    accessibilityLabel="Booking QR and OTP"
                    style={styles.squareActionBtn}
                  >
                    <MaterialIcons
                      name="qr-code-2"
                      size={18}
                      color={colors.darkOnSurface}
                    />
                  </Pressable>
                </View>
              </View>

              <Pressable
                onPress={() => navigation.navigate('BookingDetails')}
                style={styles.timelineBanner}
              >
                <LinearGradient
                  colors={['#1C1917', '#292524', '#443E3A', '#292524', '#1C1917']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
                <SheenSweep width={320} />
                <View style={styles.timelineEndpoint}>
                  <Text style={styles.timelineLabel}>Check-in</Text>
                  <Text style={styles.timelineTime}>03:30</Text>
                </View>

                <View style={styles.timelineCenter}>
                  <View style={styles.liveRow}>
                    <Animated.View
                      style={[
                        styles.liveDot,
                        { opacity: pulseOpacity, transform: [{ scale: pulseScale }] },
                      ]}
                    />
                    <Text style={styles.timerText}>{formattedTimer}</Text>
                  </View>
                  <View
                    style={styles.progressTrackWrap}
                    onLayout={(e) => setTimelineWidth(e.nativeEvent.layout.width)}
                  >
                    <View style={styles.dashedLine}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${progressPct.toFixed(1)}%` },
                        ]}
                      />
                    </View>
                    <Animated.View
                      style={[
                        styles.travelDot,
                        {
                          opacity: travelingDotOpacity,
                          transform: [{ translateX: travelingDotX }],
                        },
                      ]}
                    />
                    <MaterialIcons
                      name="chevron-right"
                      size={14}
                      color="rgba(245, 241, 236, 0.85)"
                      style={{ marginLeft: -4 }}
                    />
                  </View>
                </View>

                <View style={[styles.timelineEndpoint, { alignItems: 'flex-end' }]}>
                  <Text style={styles.timelineLabel}>Finish</Text>
                  <Text style={styles.timelineTime}>04:15</Text>
                </View>
              </Pressable>
            </View>

            {/* Stylist Card */}
            <View style={styles.stylistCard}>
              <Pressable
                onPress={() =>
                  navigation.navigate('SalonDetails', {
                    salonName: 'Atelier Hair Studio',
                  })
                }
                style={styles.stylistLeft}
              >
                <Image
                  source={STYLIST_AVATAR_URI}
                  style={styles.stylistAvatar}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.stylistName} numberOfLines={1}>
                    Ananya Sharma
                  </Text>
                  <Text style={styles.stylistRole} numberOfLines={1}>
                    Senior Stylist
                  </Text>
                </View>
              </Pressable>

              <View style={styles.stylistActions}>
                <Pressable
                  onPress={() => navigation.navigate('StylistChat')}
                  accessibilityLabel="Message stylist"
                  style={styles.chatBtn}
                >
                  <MaterialIcons
                    name="chat-bubble"
                    size={16}
                    color={colors.darkSurfaceContainerLowest}
                  />
                </Pressable>
                <Pressable
                  onPress={() => navigation.navigate('BookingDetails')}
                  accessibilityLabel="Call salon"
                  style={styles.callBtn}
                >
                  <MaterialIcons name="call" size={17} color={colors.darkOnSurface} />
                </Pressable>
              </View>
            </View>
          </View>
        </View>

        {/* Trending Near You */}
        <View style={styles.sectionTight}>
          <View style={[styles.sectionHeader, { paddingHorizontal: spacing.gutterMd }]}>
            <Text style={styles.sectionTitle}>Trending near you</Text>
            <Pressable onPress={() => navigation.navigate('Discover')}>
              <Text style={styles.sectionLink}>Explore</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.trendingTrack}
          >
            {homeSalons.slice(0, 2).map((salon) => (
              <View key={salon.id} style={styles.trendingCard}>
                <Pressable
                  onPress={() =>
                    openSalon(salon)
                  }
                  style={styles.trendingImgWrap}
                >
                  <Image
                    source={salon.imageUri}
                    style={styles.fullImage}
                    resizeMode="cover"
                  />
                </Pressable>
                <View style={styles.trendingBody}>
                  <Pressable
                    onPress={() =>
                      navigation.navigate('SalonDetails', { salonName: salon.name })
                    }
                    style={{ gap: 2 }}
                  >
                    <View style={styles.trendingTitleRow}>
                      <Text style={styles.trendingName} numberOfLines={1}>
                        {salon.name}
                      </Text>
                      <View style={styles.ratingMiniPill}>
                        <Text style={styles.ratingMiniText}>★ {salon.rating}</Text>
                      </View>
                    </View>
                    <Text style={styles.trendingMeta} numberOfLines={1}>
                      On Deaol · {salon.address}
                    </Text>
                  </Pressable>
                  <View style={styles.trendingFooter}>
                    <Text style={styles.priceFromText}>
                      From <Text style={styles.priceStrong}>{salon.priceFrom}</Text>
                    </Text>
                    <Pressable
                      onPress={() =>
                        navigation.navigate('SalonDetails', { salonName: salon.name })
                      }
                      style={styles.bookNowSmall}
                    >
                      <Text style={styles.bookNowSmallText}>Book Now</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Popular Salons */}
        <View style={styles.sectionTight}>
          <View style={[styles.sectionHeader, { paddingHorizontal: spacing.gutterMd }]}>
            <Text style={styles.sectionTitle}>Popular in {popularAreaLabel}</Text>
            <Pressable onPress={() => navigation.navigate('Discover')}>
              <Text style={styles.sectionLink}>See all</Text>
            </Pressable>
          </View>

          {homeLoading ? (
            <Text style={[styles.trendingMeta, { paddingHorizontal: spacing.gutterMd }]}>Loading salons…</Text>
          ) : homeError ? (
            <Text style={[styles.trendingMeta, { paddingHorizontal: spacing.gutterMd }]}>{homeError}</Text>
          ) : homeSalons.length === 0 ? (
            <Text style={[styles.trendingMeta, { paddingHorizontal: spacing.gutterMd }]}>No active salons in Bengaluru yet.</Text>
          ) : null}

          {/* Tier Filter Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tierTrack}
          >
            {homeSalonFilters.map((tier) => {
              const isSelected = activeTier === tier;
              const label = tier === 'all' ? 'All' : tier;
              return (
                <Pressable
                  key={tier}
                  onPress={() => setActiveTier(tier)}
                  style={[
                    styles.tierPill,
                    isSelected ? styles.tierPillActive : styles.tierPillInactive,
                  ]}
                >
                  <Text
                    style={[
                      styles.tierPillText,
                      isSelected
                        ? styles.tierPillTextActive
                        : styles.tierPillTextInactive,
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={[styles.sectionPadded, { gap: spacing.gutterMd }]}>
            {filteredSalons.map((salon) => {
              const isFav = remoteFavoriteIds.includes(salon.id);
              return (
                <View key={salon.id} style={styles.popularCard}>
                  <View style={styles.popularImgWrap}>
                    <Pressable
                      onPress={() =>
                        navigation.navigate('SalonDetails', { salonName: salon.name })
                      }
                      style={StyleSheet.absoluteFill}
                    >
                      <Image
                        source={salon.imageUri}
                        style={styles.fullImage}
                        resizeMode="cover"
                      />
                    </Pressable>

                    {salon.offerBadge ? (
                      <View style={styles.offerBadge}>
                        <Text style={styles.offerBadgeText}>{salon.offerBadge}</Text>
                      </View>
                    ) : null}

                    <Pressable
                      onPress={() => { void handleToggleFavorite(salon.id); }}
                      accessibilityLabel={`Save ${salon.name}`}
                      style={styles.favBtn}
                    >
                      <MaterialIcons
                        name={isFav ? 'favorite' : 'favorite-border'}
                        size={18}
                        color={colors.lightOnSurface}
                      />
                    </Pressable>
                  </View>

                  <View style={styles.popularBody}>
                    <Pressable
                      onPress={() =>
                        navigation.navigate('SalonDetails', { salonName: salon.name })
                      }
                      style={styles.popularHeaderRow}
                    >
                      <View style={{ flex: 1, gap: 2 }}>
                        <View style={styles.popularTitleRow}>
                          <Text style={styles.popularName} numberOfLines={1}>
                            {salon.name}
                          </Text>
                          <View style={styles.tierBadge}>
                            <Text style={styles.tierBadgeText}>On Deaol</Text>
                          </View>
                        </View>
                        <Text style={styles.popularMeta} numberOfLines={1}>
                          {salon.address}
                        </Text>
                      </View>

                      <View style={styles.ratingBox}>
                        <MaterialIcons
                          name="star"
                          size={13}
                          color={colors.darkOnSurface}
                        />
                        <Text style={styles.ratingBoxText}>{salon.rating}</Text>
                      </View>
                    </Pressable>

                    <View style={styles.popularFooter}>
                      <Text style={styles.priceFromText} numberOfLines={1}>
                        From <Text style={styles.priceStrong}>{salon.priceFrom}</Text> ·{' '}
                        {salon.specialty}
                      </Text>
                      <Pressable
                        onPress={() =>
                          navigation.navigate('SalonDetails', {
                            salonName: salon.name,
                          })
                        }
                        style={styles.bookNowBtn}
                      >
                        <Text style={styles.bookNowBtnText}>Book Now</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Curated for you 2×2 Grid */}
        <View style={[styles.sectionPadded, { gap: spacing.gutterSm }]}>
          <Text style={styles.sectionTitle}>Curated for you</Text>
          <View style={styles.curatedGrid}>
            {CURATED_COLLECTIONS.map((item) => (
              <Pressable
                key={item.id}
                onPress={() =>
                  item.target === 'SalonDetails'
                    ? navigation.navigate('SalonDetails', {
                        salonName: 'Atelier Hair Studio',
                      })
                    : navigation.navigate(item.target)
                }
                style={styles.curatedCard}
              >
                <LinearGradient
                  colors={['#1C1917', '#292524', '#443E3A', '#292524', '#1C1917']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
                <MaterialIcons
                  name={item.icon}
                  size={20}
                  color={colors.darkOnSurface}
                />
                <Text style={styles.curatedTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.curatedSub} numberOfLines={1}>
                  {item.subtitle}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      <BottomNavDock activeTab="Home" onSelect={handleDockSelect} />
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.gutterMd,
    paddingBottom: spacing.gutterSm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  greetingWrap: {
    flex: 1,
    gap: 2,
  },
  greetingTitle: {
    ...typography.headlineMd,
    color: colors.darkOnSurface,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    ...typography.labelSm,
    color: colors.darkOnSurfaceVariant,
    flexShrink: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 4,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  headerIconBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 6,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.darkPrimary,
  },
  searchRow: {
    paddingHorizontal: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchBar: {
    flex: 1,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  searchPlaceholder: {
    ...typography.bodyMd,
    color: colors.darkOnSurfaceVariant,
    flex: 1,
  },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTight: {
    gap: spacing.gutterSm,
  },
  sectionPadded: {
    paddingHorizontal: spacing.gutterMd,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    ...typography.titleLg,
    color: colors.darkOnSurface,
  },
  sectionLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  sectionLink: {
    ...typography.labelMd,
    color: colors.darkOnSurfaceVariant,
  },
  bannerTrack: {
    paddingHorizontal: spacing.gutterMd,
    gap: BANNER_GAP,
  },
  bannerCard: {
    width: BANNER_WIDTH,
    aspectRatio: 16 / 9,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    position: 'relative',
  },
  sheen: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
  },
  starburst: {
    position: 'absolute',
    top: '50%',
    marginTop: -24,
  },
  bannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
  },
  bannerColLeft: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingRight: 24,
  },
  bannerColRight: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingLeft: 24,
  },
  bannerTagLight: {
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 0.6,
    color: 'rgba(255,255,255,0.9)',
  },
  bannerHeadlineLight: {
    fontFamily: fonts.bold,
    fontSize: 22,
    lineHeight: 24,
    letterSpacing: -0.3,
    color: '#FFFFFF',
  },
  bannerHandleLight: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
  },
  bannerTagDark: {
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 0.6,
    color: colors.lightOnSurface,
  },
  bannerHeadlineDark: {
    fontFamily: fonts.bold,
    fontSize: 22,
    lineHeight: 24,
    letterSpacing: -0.3,
    color: colors.lightOnSurface,
    textAlign: 'right',
  },
  bannerSiteDark: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.lightOnSurfaceVariant,
  },
  bannerDots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dotActive: {
    width: 20,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.darkOnSurface,
  },
  dotInactive: {
    width: 6,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.darkOutlineVariant,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
  serviceTile: {
    width: '18.5%',
    paddingVertical: 10,
    paddingHorizontal: 2,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    gap: 6,
  },
  tilePressed: {
    borderColor: colors.darkOnSurface,
  },
  serviceIconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceLabel: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 13,
    color: colors.darkOnSurface,
    textAlign: 'center',
  },
  bookingCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: spacing.gutterMd,
  },
  bookingTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  bookingDate: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  bookingSalon: {
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.2,
    color: colors.darkOnSurface,
  },
  bookingIconsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  squareActionBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineBanner: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  timelineEndpoint: {
    gap: 1,
  },
  timelineLabel: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 19,
    color: colors.darkOnSurface,
  },
  timelineTime: {
    ...typography.monoMd,
    color: colors.darkOnSurface,
    opacity: 0.8,
  },
  timelineCenter: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.successContainer,
  },
  timerText: {
    ...typography.monoMd,
    color: colors.darkOnSurface,
    opacity: 0.95,
  },
  progressTrackWrap: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  dashedLine: {
    flex: 1,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(245, 241, 236, 0.4)',
    position: 'relative',
    height: 2,
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: 1.5,
    backgroundColor: colors.darkOnSurface,
  },
  travelDot: {
    position: 'absolute',
    left: 0,
    width: 6,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.darkOnSurface,
  },
  stylistCard: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  stylistLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  stylistAvatar: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  stylistName: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.darkOnSurface,
  },
  stylistRole: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  stylistActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chatBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendingTrack: {
    paddingHorizontal: spacing.gutterMd,
    gap: spacing.gutterSm,
  },
  trendingCard: {
    width: 240,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  trendingImgWrap: {
    aspectRatio: 16 / 10,
    backgroundColor: colors.darkSurfaceContainer,
  },
  fullImage: {
    width: '100%',
    height: '100%',
  },
  trendingBody: {
    marginTop: -8,
    padding: 10,
    borderTopLeftRadius: radii.md,
    borderTopRightRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    gap: 8,
  },
  trendingTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  trendingName: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.darkOnSurface,
    flex: 1,
  },
  ratingMiniPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
  },
  ratingMiniText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 14,
    color: colors.darkOnSurface,
  },
  trendingMeta: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.darkOnSurfaceVariant,
  },
  trendingFooter: {
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  priceFromText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.darkOnSurfaceVariant,
    flex: 1,
  },
  priceStrong: {
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  bookNowSmall: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.lightSurfaceContainerLowest,
  },
  bookNowSmallText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 14,
    color: colors.lightOnSurface,
  },
  tierTrack: {
    paddingHorizontal: spacing.gutterMd,
    gap: 6,
  },
  tierPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  tierPillActive: {
    backgroundColor: colors.darkOnSurface,
    borderColor: colors.darkOnSurface,
  },
  tierPillInactive: {
    backgroundColor: colors.darkSurfaceContainerLow,
    borderColor: colors.darkOutlineVariant,
  },
  tierPillText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 14,
  },
  tierPillTextActive: {
    color: colors.darkSurfaceContainerLowest,
  },
  tierPillTextInactive: {
    color: colors.darkOnSurface,
  },
  popularCard: {
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  popularImgWrap: {
    aspectRatio: 16 / 10,
    backgroundColor: colors.darkSurfaceContainer,
    position: 'relative',
  },
  offerBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  offerBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 14,
    color: colors.lightOnSurface,
  },
  favBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderWidth: 1,
    borderColor: colors.lightOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  popularBody: {
    marginTop: -10,
    padding: 14,
    borderTopLeftRadius: radii.md,
    borderTopRightRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    gap: 8,
  },
  popularHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  popularTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  popularName: {
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.1,
    color: colors.darkOnSurface,
    flexShrink: 1,
  },
  tierBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
  },
  tierBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 14,
    color: colors.darkOnSurface,
  },
  popularMeta: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.darkOnSurfaceVariant,
  },
  ratingBox: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingBoxText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 14,
    color: colors.darkOnSurface,
  },
  popularFooter: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bookNowBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.sm,
    backgroundColor: colors.lightSurfaceContainerLowest,
  },
  bookNowBtnText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 14,
    color: colors.lightOnSurface,
  },
  curatedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
  curatedCard: {
    width: '48.8%',
    padding: 14,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    overflow: 'hidden',
    gap: 4,
  },
  curatedTitle: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.darkOnSurface,
  },
  curatedSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
});
