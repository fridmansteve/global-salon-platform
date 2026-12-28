import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { SheenSweep } from '../components/SheenSweep';
import { useAppState } from '../context/AppStateContext';
import { BOOKING_SERVICES, formatINR } from '../data/bookingData';
import { listActiveServices } from '@deaol/backend/catalog';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'SelectServices'>;

const GROUPS: Array<'Haircut & Styling' | 'Hair Spa & Skin Care'> = [
  'Haircut & Styling',
  'Hair Spa & Skin Care',
];

export function SelectServicesScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const {
    booking,
    toggleBookingService,
    bookingSubtotal,
    bookingMinutes,
  } = useAppState();

  const [liveServices, setLiveServices] = useState<Array<{id:string;name:string;description:string|null;duration_minutes:number;price_minor:number;currency:string;category_id:string|null}>>([]);
  const [loadingLive, setLoadingLive] = useState(Boolean(route.params?.salonId));
  const [loadError, setLoadError] = useState<string | null>(null);
  useEffect(() => {
    const salonId = route.params?.salonId;
    if (!salonId) return;
    let active = true;
    setLoadingLive(true);
    listActiveServices(salonId).then((rows) => { if (active) setLiveServices(rows); })
      .catch((error: unknown) => { if (active) setLoadError(error instanceof Error ? error.message : 'Could not load services.'); })
      .finally(() => { if (active) setLoadingLive(false); });
    return () => { active = false; };
  }, [route.params?.salonId]);
  const selectedLiveServices = useMemo(() => liveServices.filter((service) => booking.selectedServiceIds.includes(service.id)), [liveServices, booking.selectedServiceIds]);
  const liveSubtotal = selectedLiveServices.reduce((sum, service) => sum + Number(service.price_minor) / 100, 0);
  const liveMinutes = selectedLiveServices.reduce((sum, service) => sum + service.duration_minutes, 0);
  const selectedCount = route.params?.salonId ? selectedLiveServices.length : booking.selectedServiceIds.length;
  const serviceGroups = route.params?.salonId
    ? [{ title: 'Available Services', items: liveServices }]
    : GROUPS.map((group) => ({ title: group, items: BOOKING_SERVICES.filter((service) => service.group === group) }));
  const canContinue = selectedCount > 0;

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
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityLabel="Back"
              style={styles.backBtn}
            >
              <MaterialIcons name="arrow-back" size={20} color={colors.darkOnSurface} />
            </Pressable>

            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle}>Select Services</Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                {booking.salonName} · Step 1 of 2
              </Text>
            </View>

            <View style={styles.stepPill}>
              <Text style={styles.stepPillText}>1 / 2</Text>
            </View>
          </View>

          {/* 2-segment progress bar */}
          <View style={styles.progressTrack}>
            <View style={[styles.progressSeg, styles.progressSegActive]} />
            <View style={styles.progressSeg} />
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 116 + Math.max(0, insets.bottom) },
          ]}
        >
          {/* Sheen Offer Banner */}
          <View style={styles.offerBanner}>
            <SheenSweep width={360} />
            <View style={styles.offerIconBox}>
              <MaterialIcons name="local-offer" size={18} color={colors.darkPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.offerTitle}>
                Use <Text style={styles.offerCode}>GLOW20</Text> at checkout
              </Text>
              <Text style={styles.offerSub}>20% off up to ₹300 on your booking</Text>
            </View>
            <View style={styles.autoTag}>
              <Text style={styles.autoTagText}>AUTO</Text>
            </View>
          </View>

          {/* Grouped Service Cards */}
          {loadingLive ? <Text style={styles.serviceMeta}>Loading services…</Text> : null}
          {loadError ? <Text style={styles.serviceMeta}>{loadError}</Text> : null}
          {!loadingLive && !loadError && route.params?.salonId && liveServices.length === 0 ? <Text style={styles.serviceMeta}>This salon has no services available yet.</Text> : null}
          {serviceGroups.map((group) => {
            const items = group.items;
            return (
              <View key={group.title} style={styles.groupCard}>
                <View style={styles.groupHeader}>
                  <Text style={styles.groupTitle}>{group.title}</Text>
                  <Text style={styles.groupCount}>{items.length} services</Text>
                </View>

                {items.map((svc, idx) => {
                  const selected = booking.selectedServiceIds.includes(svc.id);
                  return (
                    <Pressable
                      key={svc.id}
                      onPress={() => toggleBookingService(svc.id)}
                      style={[
                        styles.serviceRow,
                        idx > 0 && styles.serviceDivider,
                        selected && styles.serviceRowSelected,
                      ]}
                    >
                      <View style={styles.serviceInfo}>
                        <Text style={styles.serviceName}>{svc.name}</Text>
                        <Text style={styles.serviceMeta}>{'duration_minutes' in svc ? `${svc.duration_minutes} mins${svc.description ? ` · ${svc.description}` : ''}` : svc.meta}</Text>
                        <Text style={styles.servicePrice}>{'price_minor' in svc ? formatINR(Number(svc.price_minor) / 100) : formatINR(svc.price)}</Text>
                      </View>

                      <View style={[styles.toggleBtn, selected && styles.toggleBtnActive]}>
                        <Text
                          style={[
                            styles.toggleBtnText,
                            selected && styles.toggleBtnTextActive,
                          ]}
                        >
                          {selected ? 'Added ✓' : 'Add +'}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            );
          })}
        </ScrollView>

        {/* Sticky Bottom Footer */}
        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(14, insets.bottom + 8) },
          ]}
        >
          <View>
            <Text style={styles.footerMeta}>
              {selectedCount} {selectedCount === 1 ? 'service' : 'services'} · {route.params?.salonId ? liveMinutes : bookingMinutes} mins
            </Text>
            <Text style={styles.footerTotal}>{formatINR(route.params?.salonId ? liveSubtotal : bookingSubtotal)}</Text>
          </View>

          <Pressable
            disabled={!canContinue}
            onPress={() => navigation.navigate('SelectDateTime')}
            style={[styles.ctaBtn, !canContinue && styles.ctaBtnDisabled]}
          >
            <Text style={styles.ctaText}>Pick Stylist & Time</Text>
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
  header: {
    backgroundColor: 'rgba(18, 15, 14, 0.94)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.65)',
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: 12,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1 },
  headerTitle: {
    ...typography.titleLg,
    color: colors.darkOnSurface,
  },
  headerSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  stepPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  stepPillText: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkPrimary,
  },
  progressTrack: {
    flexDirection: 'row',
    gap: 6,
  },
  progressSeg: {
    flex: 1,
    height: 3,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainerHighest,
  },
  progressSegActive: {
    backgroundColor: colors.darkPrimary,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
    gap: 14,
  },
  offerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: '#241C18',
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.45)',
  },
  offerIconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.default,
    backgroundColor: 'rgba(228, 153, 125, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  offerTitle: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  offerCode: {
    fontFamily: fonts.monoMedium,
    color: colors.darkPrimary,
  },
  offerSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 1,
  },
  autoTag: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.darkTertiaryContainer,
  },
  autoTagText: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    color: colors.darkOnTertiaryContainer,
  },
  groupCard: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.darkOutlineVariant,
    backgroundColor: 'rgba(38, 33, 30, 0.5)',
  },
  groupTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  groupCount: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOutline,
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  serviceDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.darkOutlineVariant,
  },
  serviceRowSelected: {
    backgroundColor: 'rgba(228, 153, 125, 0.05)',
  },
  serviceInfo: {
    flex: 1,
    paddingRight: 12,
    gap: 2,
  },
  serviceName: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  serviceMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  servicePrice: {
    fontFamily: fonts.monoMedium,
    fontSize: 13,
    color: colors.darkOnSurface,
    marginTop: 4,
  },
  toggleBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.default,
    borderWidth: 1,
    borderColor: colors.darkOutline,
    backgroundColor: colors.darkSurfaceContainer,
  },
  toggleBtnActive: {
    backgroundColor: colors.darkTertiaryContainer,
    borderColor: colors.darkTertiary,
  },
  toggleBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.semiBold,
    color: colors.darkOnSurface,
  },
  toggleBtnTextActive: {
    color: colors.darkOnTertiaryContainer,
  },
  footer: {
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
  },
  footerMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  footerTotal: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.darkOnSurface,
  },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  ctaBtnDisabled: {
    opacity: 0.4,
  },
  ctaText: {
    ...typography.labelLg,
    color: colors.darkSurfaceContainerLowest,
  },
});
