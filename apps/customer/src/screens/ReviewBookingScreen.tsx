import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { SheenSweep } from '../components/SheenSweep';
import { useAppState } from '../context/AppStateContext';
import { BOOKING_SERVICES, STYLIST_OPTIONS, formatINR } from '../data/bookingData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'ReviewBooking'>;

export function ReviewBookingScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    booking,
    setCouponApplied,
    bookingSubtotal,
    bookingDiscount,
    bookingGst,
    bookingTotalPayable,
    activeSlotHold,
    holdSecondsLeft,
    slotHoldExpiredNotice,
  } = useAppState();

  const holdActive = Boolean(activeSlotHold) && holdSecondsLeft > 0;
  const formatCountdown = (totalSec: number) => {
    const s = Math.max(0, Math.floor(totalSec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };

  const selectedServices = BOOKING_SERVICES.filter((s) =>
    booking.selectedServiceIds.includes(s.id)
  );
  const stylistObj =
    STYLIST_OPTIONS.find((s) => s.fullName === booking.stylistName) ?? STYLIST_OPTIONS[0];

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
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityLabel="Back"
            style={styles.backBtn}
          >
            <MaterialIcons name="arrow-back" size={20} color={colors.darkOnSurface} />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Review Booking</Text>
            <Text style={styles.headerSub}>Step 4 of 5</Text>
          </View>

          <View style={styles.spacer} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 116 + Math.max(0, insets.bottom) },
          ]}
        >
          {/* 2-Minute Hold Countdown */}
          {holdActive ? (
            <View style={styles.holdPillBanner}>
              <MaterialIcons name="lock-clock" size={16} color={colors.darkTertiary} />
              <Text style={styles.holdPillText}>
                Slot held for{' '}
                <Text style={styles.holdPillTimer}>{formatCountdown(holdSecondsLeft)}</Text> ·
                complete payment to keep it
              </Text>
            </View>
          ) : slotHoldExpiredNotice ? (
            <View style={styles.expiredBanner}>
              <MaterialIcons name="schedule" size={16} color={colors.darkError} />
              <Text style={styles.expiredText}>{slotHoldExpiredNotice}</Text>
            </View>
          ) : null}

          {/* Salon & Appointment Card */}
          <View style={styles.card}>
            <View style={styles.salonTopRow}>
              <Text style={styles.salonName} numberOfLines={1}>
                {booking.salonName}
              </Text>
              <View style={styles.areaPill}>
                <Text style={styles.areaPillText}>{booking.salonArea}</Text>
              </View>
            </View>

            <View style={styles.slotRow}>
              <MaterialIcons name="calendar-today" size={14} color={colors.darkPrimary} />
              <Text style={styles.slotText}>
                {booking.dateLabel} · {booking.timeSlot}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.stylistRow}>
              {stylistObj.avatarUri ? (
                <Image source={stylistObj.avatarUri} style={styles.avatar} />
              ) : (
                <View style={styles.avatarFallback}>
                  <MaterialIcons name="auto-awesome" size={16} color={colors.darkPrimary} />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.stylistLabel}>Stylist: {booking.stylistName}</Text>
                <Text style={styles.stylistMeta}>{stylistObj.meta}</Text>
              </View>
              <Pressable onPress={() => navigation.navigate('SelectDateTime')}>
                <Text style={styles.changeLink}>Change</Text>
              </Pressable>
            </View>
          </View>

          {/* Services Card */}
          <View style={styles.card}>
            <View style={styles.cardHead}>
              <Text style={styles.cardTitle}>Services ({selectedServices.length})</Text>
              <Pressable onPress={() => navigation.navigate('SelectServices')}>
                <Text style={styles.changeLink}>Edit</Text>
              </Pressable>
            </View>

            {selectedServices.map((svc, idx) => (
              <View
                key={svc.id}
                style={[styles.lineRow, idx > 0 && styles.lineDivider]}
              >
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={styles.svcName}>{svc.name}</Text>
                  <Text style={styles.svcMeta}>{svc.meta}</Text>
                </View>
                <Text style={styles.svcPrice}>{formatINR(svc.price)}</Text>
              </View>
            ))}
          </View>

          {/* Offers & Coupons */}
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>Offers & Coupons</Text>
              <Pressable onPress={() => navigation.navigate('Offers')}>
                <Text style={styles.changeLink}>Browse all</Text>
              </Pressable>
            </View>

            <View style={styles.couponCard}>
              <SheenSweep width={360} />
              <View style={styles.couponIconBox}>
                <MaterialIcons name="local-offer" size={18} color={colors.darkPrimary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.couponTitle}>
                  {booking.couponApplied
                    ? `${booking.couponCode} applied (-${formatINR(bookingDiscount)})`
                    : `Save up to ₹300 with ${booking.couponCode}`}
                </Text>
                <Text style={styles.couponSub}>
                  {booking.couponApplied
                    ? '20% instant discount unlocked on subtotal'
                    : 'Tap apply to activate your first-visit coupon'}
                </Text>
              </View>
              <Pressable
                onPress={() => setCouponApplied(!booking.couponApplied)}
                style={[
                  styles.couponBtn,
                  !booking.couponApplied && styles.couponBtnApply,
                ]}
              >
                <Text
                  style={[
                    styles.couponBtnText,
                    !booking.couponApplied && styles.couponBtnTextApply,
                  ]}
                >
                  {booking.couponApplied ? 'Remove' : `Apply ${booking.couponCode}`}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Price Details */}
          <View style={styles.card}>
            <Text style={[styles.cardTitle, { marginBottom: 12 }]}>Price Details</Text>

            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Service subtotal</Text>
              <Text style={styles.priceValue}>{formatINR(bookingSubtotal)}</Text>
            </View>

            {booking.couponApplied && bookingDiscount > 0 && (
              <View style={styles.priceRow}>
                <Text style={[styles.priceLabel, { color: colors.darkTertiary }]}>
                  Coupon discount ({booking.couponCode})
                </Text>
                <Text style={[styles.priceValue, { color: colors.darkTertiary }]}>
                  -{formatINR(bookingDiscount)}
                </Text>
              </View>
            )}

            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>GST (18% · CGST 9% + SGST 9%)</Text>
              <Text style={styles.priceValue}>{formatINR(bookingGst)}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total payable</Text>
              <Text style={styles.totalValue}>{formatINR(bookingTotalPayable)}</Text>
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
            <Text style={styles.footerMeta}>Total payable</Text>
            <Text style={styles.footerTotal}>{formatINR(bookingTotalPayable)}</Text>
          </View>

          <Pressable
            onPress={() =>
              holdActive || !slotHoldExpiredNotice
                ? navigation.navigate('Payment')
                : navigation.navigate('SelectDateTime')
            }
            style={styles.ctaBtn}
          >
            <Text style={styles.ctaText}>
              {!holdActive && slotHoldExpiredNotice ? 'Re-select Slot' : 'Proceed to Pay'}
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(18, 15, 14, 0.94)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.65)',
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: 12,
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
  spacer: { width: 38 },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
    gap: 16,
  },
  card: {
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  salonTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  salonName: {
    flex: 1,
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  areaPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  areaPillText: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    color: colors.darkOnSurfaceVariant,
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 8,
  },
  slotText: {
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  divider: {
    height: 1,
    backgroundColor: colors.darkOutlineVariant,
    marginVertical: 12,
  },
  stylistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
  },
  avatarFallback: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: 'rgba(228, 153, 125, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stylistLabel: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  stylistMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  changeLink: {
    ...typography.labelMd,
    color: colors.darkPrimary,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  cardTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  lineDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.darkOutlineVariant,
  },
  svcName: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  svcMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  svcPrice: {
    fontFamily: fonts.monoMedium,
    fontSize: 13,
    color: colors.darkOnSurface,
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
  couponCard: {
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
  couponIconBox: {
    width: 34,
    height: 34,
    borderRadius: radii.default,
    backgroundColor: 'rgba(228, 153, 125, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  couponTitle: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  couponSub: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
    marginTop: 1,
  },
  couponBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  couponBtnApply: {
    backgroundColor: colors.darkOnSurface,
    borderColor: colors.darkOnSurface,
  },
  couponBtnText: {
    ...typography.labelMd,
    color: colors.darkError,
  },
  couponBtnTextApply: {
    color: colors.darkSurfaceContainerLowest,
    fontFamily: fonts.semiBold,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  priceLabel: {
    ...typography.bodyMd,
    color: colors.darkOnSurfaceVariant,
    flex: 1,
    paddingRight: 8,
  },
  priceValue: {
    fontFamily: fonts.monoMedium,
    fontSize: 13,
    color: colors.darkOnSurface,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  totalValue: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.darkOnSurface,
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
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  holdPillBanner: {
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
  holdPillText: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkOnSurface,
  },
  holdPillTimer: {
    fontFamily: fonts.monoMedium,
    color: colors.darkTertiary,
  },
  expiredBanner: {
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
  expiredText: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkError,
  },
  ctaText: {
    ...typography.labelLg,
    color: colors.darkSurfaceContainerLowest,
  },
});
