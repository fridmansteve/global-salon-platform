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

  const [slotLocks, setSlotLocks] = useState<Record<string, SlotLockItem>>({});
  const [holdingSlot, setHoldingSlot] = useState<string | null>(null);
  const [slotError, setSlotError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const unsub = subscribeSalonSlotLocks(booking.salonId, booking.dateLabel, setSlotLocks);
    return () => unsub();
  }, [booking.salonId, booking.dateLabel]);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const isMyCurrentHold =
    Boolean(activeSlotHold) &&
    activeSlotHold?.salonId === booking.salonId &&
    activeSlotHold?.dateLabel === booking.dateLabel &&
    activeSlotHold?.stylistName === booking.stylistName &&
    activeSlotHold?.timeSlot === booking.timeSlot &&
    holdSecondsLeft > 0;

  const getSlotStatus = (time: string) => {
    const lockId = makeSlotLockId(booking.salonId, booking.dateLabel, time, booking.stylistName);
    const lock = slotLocks[lockId];
    if (!lock) return { state: 'free' as const, secondsLeft: 0 };
    if (lock.status === 'booked') return { state: 'booked' as const, secondsLeft: 0 };
    const leftSec = Math.max(0, Math.ceil((lock.expiresAtMs - nowMs) / 1000));
    if (leftSec <= 0) return { state: 'free' as const, secondsLeft: 0 };
    if (lock.holderId === slotHolderId) return { state: 'mine' as const, secondsLeft: leftSec };
    return { state: 'held_other' as const, secondsLeft: leftSec };
  };

  const handleSelectSlot = async (time: string) => {
    if (holdingSlot) return;
    setSlotError(null);
    clearSlotHoldExpiredNotice();
    setHoldingSlot(time);
    try {
      const res = await holdBookingSlot({ timeSlot: time });
      if (!res.ok) {
        setSlotError(res.error || 'This slot is currently unavailable. Please choose another time.');
      }
    } finally {
      setHoldingSlot(null);
    }
  };

  const handleContinueToReview = async () => {
    if (holdingSlot) return;
    setSlotError(null);
    if (!isMyCurrentHold) {
      setHoldingSlot(booking.timeSlot);
      try {
        const res = await holdBookingSlot({ timeSlot: booking.timeSlot });
        if (!res.ok) {
          setSlotError(res.error || 'Please pick an available slot before continuing.');
          return;
        }
      } finally {
        setHoldingSlot(null);
      }
    }
    navigation.navigate('ReviewBooking');
  };

  const selectedServices = BOOKING_SERVICES.filter((s) =>
    booking.selectedServiceIds.includes(s.id)
  );
  const discountedAmount = Math.max(0, bookingSubtotal - bookingDiscount);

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
              onPress={() => navigation.navigate('SelectServices')}
              style={styles.editBtn}
            >
              <Text style={styles.editBtnText}>Edit</Text>
            </Pressable>
          </View>

          {/* Choose Stylist 2x2 Grid */}
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>Choose Stylist</Text>
              <Text style={styles.sectionMeta}>Available today</Text>
            </View>

            <View style={styles.stylistGrid}>
              {STYLIST_OPTIONS.map((stylist) => {
                const active = booking.stylistName === stylist.fullName;
                return (
                  <Pressable
                    key={stylist.id}
                    onPress={() => {
                      setSlotError(null);
                      if (booking.stylistName !== stylist.fullName) {
                        void releaseCurrentSlotHold();
                        setBookingStylist(stylist.fullName);
                      }
                    }}
                    style={[
                      styles.stylistCard,
                      active && styles.stylistCardActive,
                    ]}
                  >
                    {stylist.avatarUri ? (
                      <Image source={stylist.avatarUri} style={styles.stylistAvatar} />
                    ) : (
                      <View style={styles.anyAvatar}>
                        <MaterialIcons name="auto-awesome" size={20} color={colors.darkPrimary} />
                      </View>
                    )}
                    <View style={{ flex: 1 }}>
                      <Text style={styles.stylistName} numberOfLines={1}>
                        {stylist.shortName}
                      </Text>
                      <Text
                        style={[
                          styles.stylistMeta,
                          stylist.highlight && { color: colors.darkPrimary },
                        ]}
                        numberOfLines={1}
                      >
                        {stylist.meta}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Date Strip */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>December 2026</Text>
            <View style={styles.dateRow}>
              {DATE_OPTIONS.map((d) => {
                const active = booking.dateLabel === d.label;
                return (
                  <Pressable
                    key={d.id}
                    onPress={() => {
                      setSlotError(null);
                      if (booking.dateLabel !== d.label) {
                        void releaseCurrentSlotHold();
                        setBookingDate(d.label);
                      }
                    }}
                    style={[styles.dateChip, active && styles.dateChipActive]}
                  >
                    <Text style={[styles.dateDay, active && styles.dateTextActive]}>{d.day}</Text>
                    <Text style={[styles.dateNum, active && styles.dateTextActive]}>{d.num}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* 2-Minute Hold Status / Conflict Banner */}
          {isMyCurrentHold ? (
            <View style={styles.holdBanner}>
              <MaterialIcons name="lock-clock" size={16} color={colors.darkTertiary} />
              <Text style={styles.holdBannerText}>
                {booking.timeSlot} locked for you ·{' '}
                <Text style={styles.holdBannerStrong}>{formatCountdown(holdSecondsLeft)}</Text> left to pay
              </Text>
              <Pressable onPress={() => void releaseCurrentSlotHold()} hitSlop={8}>
                <Text style={styles.holdReleaseLink}>Release</Text>
              </Pressable>
            </View>
          ) : null}

          {slotError || slotHoldExpiredNotice ? (
            <View style={styles.errorBanner}>
              <MaterialIcons name="error-outline" size={16} color={colors.darkError} />
              <Text style={styles.errorBannerText}>{slotError || slotHoldExpiredNotice}</Text>
            </View>
          ) : null}

          {/* Time Slot Groups */}
          <View style={{ gap: 14 }}>
            {TIME_SLOT_GROUPS.map((group) => (
              <View key={group.label} style={styles.slotGroup}>
                <Text style={styles.slotGroupLabel}>{group.label}</Text>
                <View style={styles.slotGrid}>
                  {group.slots.map((slot) => {
                    const status = getSlotStatus(slot.time);
                    const lockedByOther = status.state === 'held_other';
                    const bookedByOther = status.state === 'booked';
                    const disabled = slot.disabled || lockedByOther || bookedByOther;
                    const active =
                      !disabled &&
                      (status.state === 'mine' ||
                        (isMyCurrentHold && booking.timeSlot === slot.time));
                    const isBusy = holdingSlot === slot.time;

                    return (
                      <Pressable
                        key={slot.time}
                        disabled={disabled || Boolean(holdingSlot)}
                        onPress={() => {
                          void handleSelectSlot(slot.time);
                        }}
                        style={[
                          styles.slotBtn,
                          slot.disabled && styles.slotBtnDisabled,
                          bookedByOther && styles.slotBtnDisabled,
                          lockedByOther && styles.slotBtnHeldOther,
                          active && styles.slotBtnActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.slotText,
                            (slot.disabled || bookedByOther) && styles.slotTextDisabled,
                            lockedByOther && styles.slotTextHeldOther,
                            active && styles.slotTextActive,
                          ]}
                        >
                          {isBusy ? 'Locking...' : slot.time}
                        </Text>
                        {lockedByOther ? (
                          <Text style={styles.slotSubHeld}>
                            Held · {formatCountdown(status.secondsLeft)}
                          </Text>
                        ) : bookedByOther ? (
                          <Text style={styles.slotSubBooked}>Booked</Text>
                        ) : active && isMyCurrentHold ? (
                          <Text style={styles.slotSubMine}>
                            Held · {formatCountdown(holdSecondsLeft)}
                          </Text>
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}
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
              {isMyCurrentHold
                ? `Held for you · ${formatCountdown(holdSecondsLeft)}`
                : 'Tap a slot to hold (2m)'}
            </Text>
            <Text style={styles.footerSlot}>
              {booking.dateLabel} · {booking.timeSlot}
            </Text>
          </View>

          <Pressable
            disabled={Boolean(holdingSlot)}
            onPress={() => {
              void handleContinueToReview();
            }}
            style={[styles.ctaBtn, Boolean(holdingSlot) && { opacity: 0.7 }]}
          >
            <Text style={styles.ctaText}>
              {holdingSlot ? 'Locking...' : 'Review Booking'}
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
