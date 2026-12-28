import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Svg, { Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { SheenSweep } from '../components/SheenSweep';
import { useAppState } from '../context/AppStateContext';
import { ANANYA_AVATAR_URI, ATELIER_IMG_URI } from '../data/accountData';
import { BOOKING_SERVICES } from '../data/bookingData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'BookingRescheduled'>;

function RescheduledQrSvg({ size = 160 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill={colors.darkSurfaceContainerLowest}>
      <Rect x="8" y="8" width="32" height="32" rx="4" fill="none" stroke={colors.darkSurfaceContainerLowest} strokeWidth="6" />
      <Rect x="18" y="18" width="12" height="12" rx="2" />
      <Rect x="80" y="8" width="32" height="32" rx="4" fill="none" stroke={colors.darkSurfaceContainerLowest} strokeWidth="6" />
      <Rect x="90" y="18" width="12" height="12" rx="2" />
      <Rect x="8" y="80" width="32" height="32" rx="4" fill="none" stroke={colors.darkSurfaceContainerLowest} strokeWidth="6" />
      <Rect x="18" y="90" width="12" height="12" rx="2" />
      <Rect x="50" y="10" width="8" height="8" />
      <Rect x="64" y="10" width="8" height="8" />
      <Rect x="50" y="24" width="8" height="16" />
      <Rect x="64" y="28" width="8" height="8" />
      <Rect x="10" y="50" width="16" height="8" />
      <Rect x="32" y="50" width="8" height="8" />
      <Rect x="48" y="48" width="24" height="24" rx="4" />
      <Rect x="55" y="55" width="10" height="10" fill={colors.darkOnSurface} />
      <Rect x="80" y="50" width="8" height="16" />
      <Rect x="96" y="50" width="14" height="8" />
      <Rect x="10" y="64" width="8" height="8" />
      <Rect x="26" y="64" width="14" height="8" />
      <Rect x="96" y="66" width="14" height="8" />
      <Rect x="50" y="80" width="16" height="8" />
      <Rect x="74" y="80" width="8" height="16" />
      <Rect x="90" y="80" width="20" height="8" />
      <Rect x="50" y="96" width="8" height="14" />
      <Rect x="66" y="102" width="16" height="8" />
      <Rect x="90" y="96" width="8" height="14" />
      <Rect x="104" y="96" width="6" height="14" />
    </Svg>
  );
}

export function BookingRescheduledScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { booking, profile } = useAppState();
  const [qrOpen, setQrOpen] = useState(false);

  const popScale = useRef(new Animated.Value(0.8)).current;
  const popOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(popScale, {
        toValue: 1,
        friction: 6,
        tension: 100,
        useNativeDriver: true,
      }),
      Animated.timing(popOpacity, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, [popOpacity, popScale]);

  const servicesSummary = useMemo(() => {
    const names = BOOKING_SERVICES.filter((s) =>
      booking.selectedServiceIds.includes(s.id)
    ).map((s) => s.shortName);
    return names.length > 0 ? names.join(' + ') : 'Haircut + Beard Sculpt';
  }, [booking.selectedServiceIds]);

  const previousSlotLabel = `${booking.previousDateLabel || 'Wed, 23 Dec'} · ${
    booking.previousTimeSlot || '04:30 PM'
  }`;
  const newSlotLabel = `${booking.dateLabel || 'Thu, 24 Dec'} · ${
    booking.timeSlot || '11:15 AM'
  }`;

  const openDirections = () => {
    Linking.openURL(
      'https://www.google.com/maps/search/?api=1&query=Atelier+Hair+Studio+Indiranagar+Bengaluru'
    ).catch(() => {});
  };

  return (
    <GlowBackground variant="home">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(spacing.gutterLg, insets.top + 8),
            paddingBottom: 36 + Math.max(0, insets.bottom),
          },
        ]}
      >
        {/* Top Bar */}
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.navigate('Bookings')}
            accessibilityLabel="Back to Bookings"
            style={styles.iconBtn}
          >
            <MaterialIcons name="arrow-back" size={20} color={colors.darkOnSurface} />
          </Pressable>
          <View style={styles.headerCenter}>
            <Text style={styles.statusTag}>RESCHEDULED</Text>
            <Text style={styles.bookingId}>#KRA-849201</Text>
          </View>
          <Pressable
            onPress={() => navigation.navigate('LiveChatSupport', { bookingId: '849201' })}
            accessibilityLabel="Need Help"
            style={styles.iconBtn}
          >
            <MaterialIcons name="support-agent" size={20} color={colors.darkOnSurface} />
          </Pressable>
        </View>

        {/* Hero */}
        <View style={styles.hero}>
          <Animated.View
            style={[
              styles.heroIconBox,
              { opacity: popOpacity, transform: [{ scale: popScale }] },
            ]}
          >
            <MaterialIcons name="event-available" size={26} color={colors.darkPrimary} />
          </Animated.View>
          <Text style={styles.heroTitle}>Booking Rescheduled</Text>
          <Text style={styles.heroSub}>
            {newSlotLabel} at {booking.salonName}
          </Text>
        </View>

        {/* Slot Change Summary */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Slot Updated</Text>
            <View style={styles.feeBadge}>
              <Text style={styles.feeBadgeText}>₹0 Fee</Text>
            </View>
          </View>

          <View style={styles.innerBox}>
            <View style={styles.kvRow}>
              <Text style={styles.bodyMuted}>Previous Slot</Text>
              <Text style={styles.prevSlotText}>{previousSlotLabel}</Text>
            </View>
            <View style={styles.kvRow}>
              <Text style={styles.newSlotLabel}>New Slot</Text>
              <Text style={styles.newSlotVal}>{newSlotLabel}</Text>
            </View>
          </View>

          <View style={styles.kvRow}>
            <Text style={styles.bodyMuted}>Reschedule Count</Text>
            <Text style={styles.kvVal}>1 of 2 used</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.bodyMuted}>Discounts & Payment</Text>
            <Text style={styles.carriedText}>GLOW20 + 10% Off Carried Over</Text>
          </View>
        </View>

        {/* 4-Digit Check-in OTP & QR */}
        <View style={styles.outerCard}>
          <View style={styles.otpSheenBox}>
            <SheenSweep width={340} />
            <View style={styles.rowBetween}>
              <Text style={styles.microUpper}>CHECK-IN OTP</Text>
              <View style={styles.validPill}>
                <View style={styles.primaryDot} />
                <Text style={styles.validText}>Valid for New Slot</Text>
              </View>
            </View>

            <View style={styles.otpRow}>
              <View style={styles.digitsRow}>
                {['4', '8', '2', '9'].map((d, idx) => (
                  <View key={`rs-otp-${idx}`} style={styles.digitBox}>
                    <Text style={styles.digitText}>{d}</Text>
                  </View>
                ))}
              </View>
              <Pressable onPress={() => setQrOpen(true)} style={styles.qrBtn}>
                <MaterialIcons name="qr-code-2" size={24} color={colors.darkPrimary} />
                <Text style={styles.qrBtnText}>Tap QR</Text>
              </Pressable>
            </View>

            <Text style={styles.bodyMuted}>
              Your OTP & QR remain the same for your updated slot.
            </Text>
          </View>
        </View>

        {/* Stylist Card */}
        <View style={styles.stylistCard}>
          <View style={styles.stylistLeft}>
            <Image source={ANANYA_AVATAR_URI} style={styles.avatar} />
            <View style={{ flex: 1 }}>
              <Text style={styles.microUpper}>YOUR STYLIST</Text>
              <Text style={styles.stylistName} numberOfLines={1}>
                {booking.stylistName}
              </Text>
              <Text style={styles.bodyMuted} numberOfLines={1}>
                Senior Stylist · ★ 4.9 (240+)
              </Text>
            </View>
          </View>
          <View style={styles.stylistActions}>
            <Pressable
              onPress={() =>
                navigation.navigate('StylistChat', {
                  stylistName: booking.stylistName,
                  salonName: booking.salonName,
                  bookingId: '849201',
                })
              }
              style={styles.actionSq}
            >
              <MaterialIcons name="chat" size={18} color={colors.darkPrimary} />
            </Pressable>
            <Pressable
              onPress={() => Linking.openURL('tel:+919845012345').catch(() => {})}
              style={styles.actionSq}
            >
              <MaterialIcons name="call" size={18} color={colors.darkTertiary} />
            </Pressable>
          </View>
        </View>

        {/* Salon Summary */}
        <View style={styles.card}>
          <View style={styles.salonRow}>
            <Image source={ATELIER_IMG_URI} style={styles.salonThumb} />
            <View style={{ flex: 1, gap: 2 }}>
              <View style={styles.salonNameRow}>
                <Text style={styles.salonName} numberOfLines={1}>
                  {booking.salonName}
                </Text>
                <View style={styles.sigBadge}>
                  <Text style={styles.sigBadgeText}>Signature</Text>
                </View>
              </View>
              <Text style={styles.bodyMuted} numberOfLines={1}>
                100ft Rd, Indiranagar, Bengaluru
              </Text>
            </View>
          </View>

          <View style={[styles.kvRow, styles.dividerTop]}>
            <Text style={styles.bodyMuted}>Guest Name</Text>
            <Text style={styles.kvVal}>{profile.name || 'Steve'}</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.bodyMuted}>Services</Text>
            <Text style={styles.kvVal}>{servicesSummary}</Text>
          </View>
          <View style={[styles.kvRow, styles.dividerTop]}>
            <Text style={styles.bodyMuted}>Paid Online (10% Off)</Text>
            <Text style={styles.totalTeal}>₹934</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.twoCol}>
          <Pressable onPress={openDirections} style={styles.quickBtn}>
            <MaterialIcons name="near-me" size={18} color={colors.darkPrimary} />
            <Text style={styles.quickBtnText}>Directions</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('LiveChatSupport', { bookingId: '849201' })}
            style={styles.quickBtn}
          >
            <MaterialIcons name="support-agent" size={18} color={colors.darkTertiary} />
            <Text style={styles.quickBtnText}>Need Help</Text>
          </Pressable>
        </View>

        {/* Rescheduling Terms */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={styles.policyHeader}>
              <MaterialIcons name="gavel" size={18} color={colors.darkPrimary} />
              <Text style={styles.cardTitle}>Rescheduling Terms</Text>
            </View>
            <Pressable onPress={() => navigation.navigate('Legal', { initialTab: 'terms' })}>
              <Text style={styles.termsLink}>Full T&C</Text>
            </Pressable>
          </View>

          <View style={styles.innerBox}>
            <Text style={styles.bullet}>
              • 1 free reschedule remaining for this booking up to 2 hours before your slot.
            </Text>
            <Text style={styles.bullet}>
              • Changes within 2 hours of the slot incur a ₹99 convenience fee.
            </Text>
            <Text style={styles.bullet}>
              • Free cancellation applies up to 2 hours before the updated slot.
            </Text>
          </View>
        </View>

        {/* Bottom CTAs */}
        <View style={styles.ctas}>
          <Pressable onPress={() => setQrOpen(true)} style={styles.primaryCta}>
            <Text style={styles.primaryCtaText}>Show Check-in QR</Text>
          </Pressable>
          <View style={styles.twoCol}>
            <Pressable
              onPress={() => navigation.navigate('RescheduleBooking')}
              style={styles.secondaryCta}
            >
              <Text style={styles.secondaryCtaText}>Change Again</Text>
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate('Bookings')}
              style={styles.secondaryCta}
            >
              <Text style={styles.secondaryCtaMuted}>All Bookings</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Check-in QR Modal */}
      <Modal
        visible={qrOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setQrOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.rowBetween}>
              <View>
                <Text style={styles.cardTitle}>{booking.salonName}</Text>
                <Text style={styles.bodyMuted}>#KRA-849201</Text>
              </View>
              <Pressable onPress={() => setQrOpen(false)} style={styles.closeBtn}>
                <MaterialIcons name="close" size={18} color={colors.darkOnSurface} />
              </Pressable>
            </View>

            <View style={styles.qrFrame}>
              <RescheduledQrSvg size={160} />
            </View>

            <View style={{ alignItems: 'center', gap: 4 }}>
              <Text style={styles.microUpper}>CHECK-IN OTP</Text>
              <Text style={styles.otpModalVal}>4 8 2 9</Text>
              <Text style={[styles.bodyMuted, { textAlign: 'center', marginTop: 2 }]}>
                Show this QR code to the salon reception for your rescheduled slot.
              </Text>
            </View>
          </View>
        </View>
      </Modal>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { alignItems: 'center' },
  statusTag: {
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: colors.darkPrimary,
  },
  bookingId: {
    fontFamily: fonts.monoMedium,
    fontSize: 13,
    color: colors.darkOnSurfaceVariant,
  },
  hero: {
    alignItems: 'center',
    gap: 6,
    paddingTop: 4,
  },
  heroIconBox: {
    width: 48,
    height: 48,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  heroTitle: {
    ...typography.headlineLg,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  heroSub: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
    textAlign: 'center',
  },
  card: {
    padding: 16,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 10,
  },
  outerCard: {
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  otpSheenBox: {
    overflow: 'hidden',
    padding: 14,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    width: '100%',
  },
  cardTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  feeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  feeBadgeText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkTertiary,
  },
  innerBox: {
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 8,
  },
  kvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bodyMuted: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
  },
  prevSlotText: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurfaceVariant,
    textDecorationLine: 'line-through',
  },
  newSlotLabel: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurface,
  },
  newSlotVal: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkTertiary,
  },
  kvVal: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  carriedText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkTertiary,
    flexShrink: 1,
    textAlign: 'right',
  },
  microUpper: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.darkOnSurfaceVariant,
  },
  validPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainerHigh,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  primaryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.darkPrimary,
  },
  validText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkPrimary,
  },
  otpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  digitsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  digitBox: {
    width: 44,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitText: {
    fontFamily: fonts.monoMedium,
    fontSize: 19,
    color: colors.darkOnSurface,
  },
  qrBtn: {
    width: 56,
    height: 56,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  qrBtnText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    color: colors.darkOnSurfaceVariant,
  },
  stylistCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 16,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  stylistLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  stylistName: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  stylistActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionSq: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  salonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  salonThumb: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  salonNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  salonName: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
    flexShrink: 1,
  },
  sigBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  sigBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    color: colors.darkPrimary,
  },
  dividerTop: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.darkOutlineVariant,
  },
  totalTeal: {
    fontFamily: fonts.monoMedium,
    fontSize: 15,
    color: colors.darkTertiary,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 8,
  },
  quickBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  quickBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  policyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  termsLink: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkPrimary,
  },
  bullet: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    lineHeight: 18,
  },
  ctas: {
    gap: 8,
    paddingTop: 4,
  },
  primaryCta: {
    paddingVertical: 14,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryCtaText: {
    ...typography.labelLg,
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
  secondaryCta: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryCtaText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  secondaryCtaMuted: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurfaceVariant,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 15, 14, 0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.gutterMd,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    padding: 20,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    gap: 16,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrFrame: {
    padding: 16,
    borderRadius: radii.lg,
    backgroundColor: colors.darkOnSurface,
  },
  otpModalVal: {
    fontFamily: fonts.monoMedium,
    fontSize: 24,
    letterSpacing: 4,
    color: colors.darkOnSurface,
  },
});
