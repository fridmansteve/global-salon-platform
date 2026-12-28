import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomNavDock, type DockTab } from '../components/BottomNavDock';
import { GlowBackground } from '../components/GlowBackground';
import { useAppState } from '../context/AppStateContext';
import { DISCOVER_SALONS, type DiscoverSalon } from '../data/bookingData';
import type { SalonTier } from '../data/koraData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'DiscoverMap'>;

type TierFilter = 'All' | SalonTier;
const TIER_CHIPS: Array<{ key: TierFilter; label: string }> = [
  { key: 'All', label: `All (${DISCOVER_SALONS.length})` },
  { key: 'Essential', label: 'Essential' },
  { key: 'Classic', label: 'Classic' },
  { key: 'Luxe', label: 'Luxe' },
  { key: 'Signature', label: 'Signature' },
];

const MAP_WIDTH = 360;
const MAP_HEIGHT = 380;
const CENTER_X = 180;
const CENTER_Y = 190;

export function DiscoverMapScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { selectedArea, setBookingSalon } = useAppState();
  const [tierFilter, setTierFilter] = useState<TierFilter>('All');
  const [selectedId, setSelectedId] = useState<string>(DISCOVER_SALONS[0].id);

  const radarScale = useRef(new Animated.Value(0.8)).current;
  const radarOpacity = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.parallel([
        Animated.timing(radarScale, {
          toValue: 2.35,
          duration: 1900,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(radarOpacity, {
          toValue: 0,
          duration: 1900,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [radarOpacity, radarScale]);

  const visibleSalons = useMemo(() => {
    if (tierFilter === 'All') return DISCOVER_SALONS;
    return DISCOVER_SALONS.filter((s) => s.tier === tierFilter);
  }, [tierFilter]);

  useEffect(() => {
    if (visibleSalons.length > 0 && !visibleSalons.some((s) => s.id === selectedId)) {
      setSelectedId(visibleSalons[0].id);
    }
  }, [selectedId, visibleSalons]);

  const activeSalon: DiscoverSalon | undefined =
    visibleSalons.find((s) => s.id === selectedId) ?? visibleSalons[0];

  const handleTab = (tab: DockTab) => {
    if (tab === 'Discover') return;
    navigation.navigate(tab);
  };

  const handleOpenSalon = (salon: DiscoverSalon) => {
    const areaPart = salon.address.includes(',')
      ? salon.address.split(',')[1].trim()
      : salon.address;
    setBookingSalon(salon.name, areaPart);
    navigation.navigate('SalonDetails', { salonId: salon.id, salonName: salon.name });
  };

  const handleOpenRoute = (salon: DiscoverSalon) => {
    Linking.openURL(
      `https://www.google.com/maps/search/?api=1&query=${salon.mapsQuery}`
    ).catch(() => {});
  };

  return (
    <GlowBackground variant="home">
      <View style={styles.root}>
        {/* Sticky Header */}
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(spacing.gutterMd, insets.top + 8) },
          ]}
        >
          <View style={styles.headerTop}>
            <View style={styles.headerLeft}>
              <Text style={styles.title}>Discover</Text>
              <View style={styles.locationRow}>
                <MaterialIcons name="location-on" size={14} color={colors.darkPrimary} />
                <Text style={styles.locationText}>{selectedArea.shortLabel}</Text>
              </View>
            </View>

            <View style={styles.segmented}>
              <Pressable
                onPress={() => navigation.navigate('Discover')}
                style={styles.segmentBtn}
                accessibilityRole="button"
                accessibilityState={{ selected: false }}
              >
                <MaterialIcons
                  name="view-agenda"
                  size={15}
                  color={colors.darkOnSurfaceVariant}
                />
                <Text style={styles.segmentText}>List</Text>
              </Pressable>
              <Pressable
                style={[styles.segmentBtn, styles.segmentBtnActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: true }}
              >
                <MaterialIcons
                  name="map"
                  size={15}
                  color={colors.darkSurfaceContainerLowest}
                />
                <Text style={[styles.segmentText, styles.segmentTextActive]}>Map</Text>
              </Pressable>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScroll}
          >
            {TIER_CHIPS.map((chip) => {
              const active = tierFilter === chip.key;
              return (
                <Pressable
                  key={chip.key}
                  onPress={() => setTierFilter(chip.key)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {chip.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 112 + Math.max(0, insets.bottom) },
          ]}
        >
          {/* Spatial Radar Map Canvas */}
          <View style={styles.mapCanvas}>
            <Svg
              width="100%"
              height="100%"
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              preserveAspectRatio="xMidYMid slice"
              style={StyleSheet.absoluteFill}
            >
              <Rect width={MAP_WIDTH} height={MAP_HEIGHT} fill={colors.darkSurfaceContainerLow} />

              {/* Grid lines */}
              {[45, 90, 135, 180, 225, 270, 315].map((x) => (
                <Line
                  key={`vx-${x}`}
                  x1={x}
                  y1={0}
                  x2={x}
                  y2={MAP_HEIGHT}
                  stroke="#2B2522"
                  strokeWidth={1}
                />
              ))}
              {[48, 96, 144, 192, 240, 288, 336].map((y) => (
                <Line
                  key={`hy-${y}`}
                  x1={0}
                  y1={y}
                  x2={MAP_WIDTH}
                  y2={y}
                  stroke="#2B2522"
                  strokeWidth={1}
                />
              ))}

              {/* Arterial roads */}
              <Path
                d="M -10 156 Q 140 164 370 120"
                stroke="#3B3430"
                strokeWidth={7}
                fill="none"
              />
              <Path
                d="M 118 -10 Q 152 180 202 390"
                stroke="#3B3430"
                strokeWidth={6}
                fill="none"
              />
              <Path
                d="M -10 296 Q 180 264 370 280"
                stroke="#3B3430"
                strokeWidth={4}
                fill="none"
              />
              <Path
                d="M 278 -10 L 246 390"
                stroke="#3B3430"
                strokeWidth={3.5}
                fill="none"
              />

              {/* Concentric dashed terracotta radar rings */}
              <Circle
                cx={CENTER_X}
                cy={CENTER_Y}
                r={58}
                fill="rgba(228, 153, 125, 0.03)"
                stroke="rgba(228, 153, 125, 0.25)"
                strokeWidth={1}
                strokeDasharray="4 4"
              />
              <Circle
                cx={CENTER_X}
                cy={CENTER_Y}
                r={112}
                fill="none"
                stroke="rgba(228, 153, 125, 0.18)"
                strokeWidth={1}
                strokeDasharray="5 5"
              />
              <Circle
                cx={CENTER_X}
                cy={CENTER_Y}
                r={164}
                fill="none"
                stroke="rgba(228, 153, 125, 0.12)"
                strokeWidth={1}
                strokeDasharray="6 6"
              />

              {/* Active route vector */}
              {activeSalon && (
                <Line
                  x1={CENTER_X}
                  y1={CENTER_Y}
                  x2={activeSalon.pinPos.vx}
                  y2={activeSalon.pinPos.vy}
                  stroke={colors.darkPrimary}
                  strokeWidth={2}
                  strokeDasharray="5 4"
                />
              )}
            </Svg>

            {/* Map Micro Labels */}
            <Text style={[styles.mapMicro, { top: 148, left: 14 }]}>100 FT RD</Text>
            <Text style={[styles.mapMicro, { top: 266, right: 16 }]}>4TH BLOCK</Text>
            <Text style={[styles.mapRingLabel, { top: 126, left: '51%' }]}>1 KM</Text>
            <Text style={[styles.mapRingLabel, { top: 72, left: '51%' }]}>2.5 KM</Text>

            {/* Top HUD Bar */}
            <View style={styles.hudRow}>
              <View style={styles.liveHud}>
                <View style={styles.liveDot} />
                <Text style={styles.liveHudText}>
                  {visibleSalons.length} {visibleSalons.length === 1 ? 'STUDIO' : 'STUDIOS'} · LIVE
                </Text>
              </View>

              <Pressable
                onPress={() => {
                  if (visibleSalons[0]) setSelectedId(visibleSalons[0].id);
                }}
                accessibilityLabel="Recenter map"
                style={styles.recenterBtn}
              >
                <MaterialIcons name="my-location" size={18} color={colors.darkOnSurface} />
              </Pressable>
            </View>

            {/* Pulsing User Beacon */}
            <View pointerEvents="none" style={styles.beaconWrap}>
              <Animated.View
                style={[
                  styles.beaconRing,
                  {
                    opacity: radarOpacity,
                    transform: [{ scale: radarScale }],
                  },
                ]}
              />
              <View style={styles.beaconCore} />
            </View>

            {/* Interactive Salon Pin Pills */}
            {visibleSalons.map((salon) => {
              const isSelected = activeSalon?.id === salon.id;
              return (
                <Pressable
                  key={salon.id}
                  onPress={() => setSelectedId(salon.id)}
                  style={[
                    styles.pinPill,
                    {
                      top: salon.pinPos.top,
                      bottom: salon.pinPos.bottom,
                      left: salon.pinPos.left,
                      right: salon.pinPos.right,
                    },
                    isSelected && styles.pinPillActive,
                  ]}
                >
                  <View
                    style={[
                      styles.pinDot,
                      isSelected && { backgroundColor: colors.darkPrimary },
                    ]}
                  />
                  <Text style={[styles.pinPrice, isSelected && styles.pinTextActive]}>
                    {salon.priceFrom}
                  </Text>
                  <Text style={[styles.pinRating, isSelected && styles.pinRatingActive]}>
                    ★ {salon.rating}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Selected Salon Preview Card */}
          {activeSalon && (
            <View style={styles.previewCard}>
              <Pressable
                onPress={() => handleOpenSalon(activeSalon)}
                style={styles.previewImageWrap}
              >
                <Image source={activeSalon.imageUri} style={styles.previewImage} />
                <LinearGradient
                  colors={['transparent', 'rgba(18,15,14,0.78)']}
                  style={StyleSheet.absoluteFill}
                />

                <View style={styles.previewOverlayRow}>
                  <View style={styles.etaBadge}>
                    <MaterialIcons name="near-me" size={12} color={colors.darkTertiary} />
                    <Text style={styles.etaBadgeText}>{activeSalon.eta}</Text>
                  </View>

                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      handleOpenRoute(activeSalon);
                    }}
                    style={styles.routeBtn}
                  >
                    <MaterialIcons name="directions" size={14} color={colors.darkOnSurface} />
                    <Text style={styles.routeBtnText}>Route</Text>
                  </Pressable>
                </View>
              </Pressable>

              <View style={styles.previewBody}>
                <View style={styles.previewTopRow}>
                  <View style={styles.previewInfo}>
                    <View style={styles.nameTierRow}>
                      <Text style={styles.previewName} numberOfLines={1}>
                        {activeSalon.name}
                      </Text>
                      <View
                        style={[
                          styles.tierTag,
                          activeSalon.isSignature && styles.tierTagSig,
                        ]}
                      >
                        <Text
                          style={[
                            styles.tierTagText,
                            activeSalon.isSignature && styles.tierTagTextSig,
                          ]}
                        >
                          {activeSalon.tier}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.nextChairText} numberOfLines={1}>
                      {activeSalon.nextChairMeta}
                    </Text>
                  </View>

                  <View style={styles.ratingBox}>
                    <MaterialIcons name="star" size={13} color={colors.darkPrimary} />
                    <Text style={styles.ratingText}>{activeSalon.rating}</Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.previewFooter}>
                  <View>
                    <Text style={styles.startsLabel}>
                      Starts at <Text style={styles.startsValue}>{activeSalon.priceFrom}</Text>
                    </Text>
                    <Text style={styles.specialtyText}>{activeSalon.specialty}</Text>
                  </View>

                  <Pressable
                    onPress={() => handleOpenSalon(activeSalon)}
                    style={styles.bookBtn}
                  >
                    <Text style={styles.bookBtnText}>Book Now</Text>
                    <MaterialIcons
                      name="arrow-forward"
                      size={15}
                      color={colors.darkSurfaceContainerLowest}
                    />
                  </Pressable>
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        <BottomNavDock activeTab="Discover" onSelect={handleTab} />
      </View>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    backgroundColor: 'rgba(18, 15, 14, 0.92)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.6)',
    paddingBottom: 12,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.pageMargin,
    marginBottom: 12,
  },
  headerLeft: { flex: 1, paddingRight: 12 },
  title: {
    ...typography.headlineLg,
    color: colors.darkOnSurface,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locationText: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.darkSurfaceContainerLow,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    padding: 3,
    gap: 2,
  },
  segmentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radii.default,
  },
  segmentBtnActive: {
    backgroundColor: colors.darkOnSurface,
  },
  segmentText: {
    ...typography.labelMd,
    color: colors.darkOnSurfaceVariant,
  },
  segmentTextActive: {
    color: colors.darkSurfaceContainerLowest,
    fontFamily: fonts.semiBold,
  },
  chipsScroll: {
    paddingHorizontal: spacing.pageMargin,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  chipActive: {
    backgroundColor: colors.darkOnSurface,
    borderColor: colors.darkOnSurface,
  },
  chipText: {
    ...typography.labelMd,
    color: colors.darkOnSurfaceVariant,
  },
  chipTextActive: {
    color: colors.darkSurfaceContainerLowest,
    fontFamily: fonts.semiBold,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  mapCanvas: {
    height: MAP_HEIGHT,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    position: 'relative',
  },
  mapMicro: {
    position: 'absolute',
    fontFamily: fonts.monoMedium,
    fontSize: 9,
    letterSpacing: 1,
    color: 'rgba(199, 189, 183, 0.35)',
  },
  mapRingLabel: {
    position: 'absolute',
    fontFamily: fonts.monoMedium,
    fontSize: 9,
    letterSpacing: 0.6,
    color: 'rgba(228, 153, 125, 0.45)',
  },
  hudRow: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  liveHud: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: 'rgba(18, 15, 14, 0.88)',
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: radii.full,
    backgroundColor: colors.darkTertiary,
  },
  liveHudText: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 0.9,
    color: colors.darkOnSurface,
  },
  recenterBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.default,
    backgroundColor: 'rgba(18, 15, 14, 0.88)',
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  beaconWrap: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 24,
    height: 24,
    marginTop: -12,
    marginLeft: -12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  beaconRing: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: radii.full,
    backgroundColor: 'rgba(140, 211, 204, 0.35)',
    borderWidth: 1,
    borderColor: colors.darkTertiary,
  },
  beaconCore: {
    width: 11,
    height: 11,
    borderRadius: radii.full,
    backgroundColor: colors.darkTertiary,
    borderWidth: 2,
    borderColor: colors.darkSurfaceContainerLowest,
  },
  pinPill: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: 'rgba(18, 15, 14, 0.92)',
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 6,
  },
  pinPillActive: {
    backgroundColor: colors.darkOnSurface,
    borderColor: colors.darkOnSurface,
    transform: [{ scale: 1.07 }],
  },
  pinDot: {
    width: 6,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.darkTertiary,
  },
  pinPrice: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOnSurface,
  },
  pinTextActive: {
    color: colors.darkSurfaceContainerLowest,
  },
  pinRating: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.darkPrimary,
  },
  pinRatingActive: {
    color: colors.lightPrimary,
  },
  previewCard: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  previewImageWrap: {
    width: '100%',
    aspectRatio: 16 / 9,
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewOverlayRow: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  etaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radii.full,
    backgroundColor: 'rgba(18, 15, 14, 0.86)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.35)',
  },
  etaBadgeText: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOnSurface,
  },
  routeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.default,
    backgroundColor: 'rgba(18, 15, 14, 0.86)',
    borderWidth: 1,
    borderColor: 'rgba(245, 241, 236, 0.2)',
  },
  routeBtnText: {
    ...typography.labelMd,
    color: colors.darkOnSurface,
  },
  previewBody: {
    padding: 14,
  },
  previewTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  previewInfo: { flex: 1 },
  nameTierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  previewName: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
    flexShrink: 1,
  },
  tierTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  tierTagSig: {
    backgroundColor: 'rgba(154, 91, 67, 0.35)',
    borderColor: colors.darkPrimary,
  },
  tierTagText: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.darkOnSurfaceVariant,
  },
  tierTagTextSig: {
    color: colors.darkOnPrimaryContainer,
  },
  nextChairText: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 3,
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  ratingText: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurface,
  },
  divider: {
    height: 1,
    backgroundColor: colors.darkOutlineVariant,
    marginVertical: 12,
  },
  previewFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  startsLabel: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  startsValue: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.darkOnSurface,
  },
  specialtyText: {
    ...typography.bodySm,
    color: colors.darkPrimary,
    marginTop: 1,
  },
  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radii.default,
    backgroundColor: colors.darkOnSurface,
  },
  bookBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.semiBold,
    color: colors.darkSurfaceContainerLowest,
  },
});
