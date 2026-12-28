import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { SheenSweep } from '../components/SheenSweep';
import { useAppState } from '../context/AppStateContext';
import {
  BOOKING_SERVICES,
  DATE_OPTIONS,
  STYLIST_OPTIONS,
  TIME_SLOT_GROUPS,
  formatINR,
} from '../data/bookingData';
import {
  makeSlotLockId,
  subscribeSalonSlotLocks,
  type SlotLockItem,
} from '../lib/koraApi';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

function formatCountdown(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

type Props = NativeStackScreenProps<RootStackParamList, 'SelectDateTime'>;

export function SelectDateTimeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    booking,
    setBookingStylist,
    setBookingDate,
    bookingSubtotal,
    bookingDiscount,
    bookingMinutes,
    slotHolderId,
    activeSlotHold,
    holdSecondsLeft,
    slotHoldExpiredNotice,
    clearSlotHoldExpiredNotice,
    holdBookingSlot,
    releaseCurrentSlotHold,
  } = useAppState();

  const [salonDetails, setSalonDetails] = useState<Awaited<ReturnType<typeof getSalonDetails>>>(null);
  const [selectedStaffId, setSelectedStaffId] = useState<string | undefined>();
  const [availability, setAvailability] = useState<Awaited<ReturnType<typeof getBranchAvailability>>>([]);
  const [loading, setLoading] = useState(true);
  const [slotError, setSlotError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10);
  });
  const dates = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const d = new Date(); d.setDate(d.getDate() + index + 1);
    return { iso: d.toISOString().slice(0, 10), day: d.toLocaleDateString('en-IN', { weekday: 'short' }), num: d.toLocaleDateString('en-IN', { day: '2-digit' }) };
  }), []);

  useEffect(() => {
    let active = true;
    getSalonDetails(booking.salonId)
      .then((result) => {
        if (!active) return;
        setSalonDetails(result);
        const firstStaff = result?.staff[0];
        setSelectedStaffId(firstStaff?.id);
        if (firstStaff) setBookingStylist(firstStaff.display_name);
      })
      .catch((error: unknown) => { if (active) setSlotError(error instanceof Error ? error.message : 'Could not load salon.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [booking.salonId, setBookingStylist]);

  const branch = salonDetails?.branches[0];
  useEffect(() => {
    if (!branch?.id || booking.selectedServiceIds.length === 0 || !selectedStaffId) { setAvailability([]); return; }
    let active = true;
    setLoading(true);
    setSlotError(null);
    getBranchAvailability({ branchId: branch.id, serviceIds: booking.selectedServiceIds, localDate: selectedDate, staffId: selectedStaffId })
      .then((rows) => { if (active) setAvailability(rows); })
      .catch((error: unknown) => { if (active) setSlotError(error instanceof Error ? error.message : 'Could not load availability.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [branch?.id, booking.selectedServiceIds, selectedDate, selectedStaffId]);

  const formatSlot = (iso: string) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: branch?.timezone || 'Asia/Kolkata' });
  const selectedServices = salonDetails?.services.filter((service) => booking.selectedServiceIds.includes(service.id)) ?? [];
  const discountedAmount = Math.max(0, bookingSubtotal - bookingDiscount);
  const handleContinueToReview = () => {
    if (!booking.timeSlot || !selectedStaffId || !branch?.id) {
      setSlotError('Choose a stylist and an available time first.');
      return;
    }
    navigation.navigate('ReviewBooking');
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
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityLabel="Back"
              style={styles.backBtn}
            >
              <MaterialIcons name="arrow-back" size={20} color={colors.darkOnSurface} />
            </Pressable>

            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle}>Stylist & Time</Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                With {booking.stylistName} · Step 2 of 2
              </Text>
            </View>

            <View style={styles.stepPill}>
              <Text style={styles.stepPillText}>2 / 2</Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View style={[styles.progressSeg, styles.progressSegActive]} />
            <View style={[styles.progressSeg, styles.progressSegActive]} />
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 116 + Math.max(0, insets.bottom) },
          ]}
        >
          {/* Selected Services Recap */}
          <View style={styles.recapCard}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.recapTitle}>
                {selectedServices.map((s) => s.shortName).join(' + ') || 'No services selected'}
              </Text>
              <Text style={styles.recapMeta}>
                {selectedServices.length} {selectedServices.length === 1 ? 'service' : 'services'} ·{' '}
                {bookingMinutes} mins · {formatINR(bookingSubtotal)}
              </Text>
            </View>
            <Pressable
              onPress={() => navigation.navigate('SelectServices', { salonId: booking.salonId })}
              style={styles.editBtn}
            >
              <Text style={styles.editBtnText}>Edit</Text>
            </Pressable>
          </View>

          {/* Choose real bookable stylist */}
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>Choose Stylist</Text>
              <Text style={styles.sectionMeta}>{salonDetails?.staff.length ?? 0} bookable</Text>
            </View>
            <View style={styles.stylistGrid}>
              {(salonDetails?.staff ?? []).map((stylist) => {
                const active = selectedStaffId === stylist.id;
                return (
                  <Pressable key={stylist.id} onPress={() => {
                    setSelectedStaffId(stylist.id);
                    setBookingStylist(stylist.display_name);
                    setBookingTime('');
                    setSlotError(null);
                  }} style={[styles.stylistCard, active && styles.stylistCardActive]}>
                    <View style={styles.anyAvatar}>
                      <MaterialIcons name="person" size={20} color={colors.darkPrimary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.stylistName} numberOfLines={1}>{stylist.display_name}</Text>
                      <Text style={styles.stylistMeta} numberOfLines={1}>{active ? 'Selected stylist' : 'Available stylist'}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
            {!loading && salonDetails?.staff.length === 0 ? <Text style={styles.serviceMeta}>No bookable stylists are listed for this salon yet.</Text> : null}
          </View>

          {/* Live date selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Choose Date</Text>
            <View style={styles.dateRow}>
              {dates.map((d) => (
                <Pressable key={d.iso} onPress={() => {
                  setSelectedDate(d.iso);
                  setBookingDate(d.iso);
                  setBookingTime('');
                  setSlotError(null);
                }} style={[styles.dateChip, selectedDate === d.iso && styles.dateChipActive]}>
                  <Text style={[styles.dateDay, selectedDate === d.iso && styles.dateTextActive]}>{d.day}</Text>
                  <Text style={[styles.dateNum, selectedDate === d.iso && styles.dateTextActive]}>{d.num}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {slotError ? (
            <View style={styles.errorBanner}>
              <MaterialIcons name="error-outline" size={16} color={colors.darkError} />
              <Text style={styles.errorBannerText}>{slotError}</Text>
            </View>
          ) : null}

          {/* Supabase availability snapshot */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Available Times</Text>
            {loading ? <Text style={styles.serviceMeta}>Checking live availability…</Text> : null}
            {!loading && availability.length === 0 ? <Text style={styles.serviceMeta}>No available times for this date and stylist. Try another date or stylist.</Text> : null}
            <View style={styles.slotGrid}>
              {availability.map((slot) => {
                const time = formatSlot(slot.starts_at);
                const active = booking.timeSlot === time;
                return (
                  <Pressable key={slot.staff_id + slot.starts_at} disabled={loading} onPress={() => {
                    setBookingTime(time);
                    setSlotError(null);
                  }} style={[styles.slotBtn, active && styles.slotBtnActive]}>
                    <Text style={[styles.slotText, active && styles.slotTextActive]}>{time}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Applied Offer Card */}
          <View style={styles.offerCard}>
            <SheenSweep width={360} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.offerTitle}>
                {booking.couponApplied
                  ? `GLOW20 applied (-${formatINR(bookingDiscount)})`
                  : 'GLOW20 available at review'}
              </Text>
              <Text style={styles.offerSub}>
                Pay Now (extra 10% off) or at Salon
              </Text>
            </View>
            <View style={styles.offerPriceCol}>
              <Text style={styles.offerFinal}>{formatINR(discountedAmount)}</Text>
              {booking.couponApplied && (
                <Text style={styles.offerStrike}>{formatINR(bookingSubtotal)}</Text>
              )}
            </View>
          </View>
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
              {loading ? 'Checking availability…' : 'Live availability · confirmed at booking'}
            </Text>
            <Text style={styles.footerSlot}>
              {selectedDate} · {booking.timeSlot || 'Choose a time'}
            </Text>
          </View>

          <Pressable
            disabled={loading || !booking.timeSlot || !selectedStaffId}
            onPress={() => {
              void handleContinueToReview();
            }}
            style={[styles.ctaBtn, Boolean(holdingSlot) && { opacity: 0.7 }]}
          >
            <Text style={styles.ctaText}>
              {loading ? 'Checking…' : 'Review Booking'}
            </Text>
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
    gap: 18,
  },
  recapCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  recapTitle: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  recapMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 2,
  },
  editBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  editBtnText: {
    ...typography.labelMd,
    color: colors.darkPrimary,
  },
  section: { gap: 10 },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  sectionMeta: {
    ...typography.bodySm,
    color: colors.darkTertiary,
  },
  stylistGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  stylistCard: {
    width: '48.4%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    padding: 11,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1.5,
    borderColor: colors.darkOutlineVariant,
  },
  stylistCardActive: {
    borderWidth: 2,
    borderColor: colors.darkPrimary,
    backgroundColor: '#241C18',
  },
  stylistAvatar: {
    width: 38,
    height: 38,
    borderRadius: radii.full,
  },
  anyAvatar: {
    width: 38,
    height: 38,
    borderRadius: radii.full,
    backgroundColor: 'rgba(228, 153, 125, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stylistName: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  stylistMeta: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dateChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 3,
  },
  dateChipActive: {
    backgroundColor: colors.darkOnSurface,
    borderColor: colors.darkOnSurface,
  },
  dateDay: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  dateNum: {
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.darkOnSurface,
  },
  dateTextActive: {
    color: colors.darkSurfaceContainerLowest,
  },
  slotGroup: { gap: 8 },
  slotGroupLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 1.1,
    color: colors.darkOutline,
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  slotBtn: {
    width: '31.5%',
    paddingVertical: 11,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
  },
  slotBtnDisabled: {
    opacity: 0.35,
    backgroundColor: colors.darkSurfaceContainerLowest,
  },
  slotBtnActive: {
    backgroundColor: colors.darkOnSurface,
    borderColor: colors.darkOnSurface,
  },
  slotText: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurface,
  },
  slotTextDisabled: {
    textDecorationLine: 'line-through',
    color: colors.darkOutline,
  },
  holdBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: 'rgba(140, 211, 204, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.35)',
  },
  holdBannerText: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkOnSurface,
  },
  holdBannerStrong: {
    fontFamily: fonts.monoMedium,
    color: colors.darkTertiary,
  },
  holdReleaseLink: {
    ...typography.labelMd,
    color: colors.darkPrimary,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255, 107, 107, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 107, 0.35)',
  },
  errorBannerText: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkError,
  },
  slotBtnHeldOther: {
    backgroundColor: 'rgba(228, 153, 125, 0.08)',
    borderColor: 'rgba(228, 153, 125, 0.45)',
  },
  slotTextHeldOther: {
    color: colors.darkPrimary,
  },
  slotSubHeld: {
    fontFamily: fonts.monoMedium,
    fontSize: 9,
    color: colors.darkPrimary,
    marginTop: 2,
  },
  slotSubBooked: {
    fontFamily: fonts.monoMedium,
    fontSize: 9,
    color: colors.darkOutline,
    marginTop: 2,
  },
  slotSubMine: {
    fontFamily: fonts.monoMedium,
    fontSize: 9,
    color: colors.darkSurfaceContainerLowest,
    marginTop: 2,
  },
  slotTextActive: {
    color: colors.darkSurfaceContainerLowest,
  },
  offerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: '#241C18',
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.45)',
    gap: 10,
  },
  offerTitle: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  offerSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  offerPriceCol: {
    alignItems: 'flex-end',
  },
  offerFinal: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.darkTertiary,
  },
  offerStrike: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOutline,
    textDecorationLine: 'line-through',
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
  footerSlot: {
    ...typography.labelLg,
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
  ctaText: {
    ...typography.labelLg,
    color: colors.darkSurfaceContainerLowest,
  },
});
