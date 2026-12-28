import React, { useEffect, useRef, useState } from 'react';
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
  TextInput,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { RealQrCode } from '../components/RealQrCode';
import { SheenSweep } from '../components/SheenSweep';
import { useAppState } from '../context/AppStateContext';
import {
  ATELIER_GALLERY,
  BOOKING_SERVICES,
  HEAD_MASSAGE_ADDON_URI,
  STYLIST_OPTIONS,
  formatINR,
} from '../data/bookingData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'BookingConfirmation' | 'BookingDetails'>;

const RULES_BULLETS = [
  'Arrive 5 minutes before your reserved slot to retain priority seating.',
  'Present the 4-digit check-in OTP or QR code at reception.',
  'Outside chemical color treatments are not permitted for hygiene safety.',
];

const RESCHEDULE_BULLETS = [
  'Free rescheduling up to 2 hours prior to appointment start time.',
  'Late shifts (under 2 hrs) depend on stylist chair availability.',
];

export function BookingConfirmationScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    booking,
    bookingTotalPayable,
    toggleBookingAddon,
    setGuestName,
    completeBookingCheckout,
  } = useAppState();

  const [payMode, setPayMode] = useState<'now' | 'salon'>('now');
  const [paidOnline, setPaidOnline] = useState(booking.paidOnline);
  const [payingNow, setPayingNow] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState(false);
  const [guestDraft, setGuestDraft] = useState(booking.guestName);

  useEffect(() => {
    if (booking.paidOnline) {
      setPaidOnline(true);
    }
  }, [booking.paidOnline]);

  const checkScale = useRef(new Animated.Value(0.4)).current;
  const checkOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(checkScale, {
        toValue: 1,
        friction: 5,
        tension: 90,
        useNativeDriver: true,
      }),
      Animated.timing(checkOpacity, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, [checkOpacity, checkScale]);

  const addonPrice = booking.addonAdded ? 249 : 0;
  const baseTotal = bookingTotalPayable + addonPrice;
  const payNowSave = Math.round(baseTotal * 0.1);
  const payNowTotal = Math.max(0, baseTotal - payNowSave);

  const selectedServices = BOOKING_SERVICES.filter((s) =>
    booking.selectedServiceIds.includes(s.id)
  );
  const servicesLabel =
    selectedServices.map((s) => s.shortName).join(', ') +
    (booking.addonAdded ? ' + Head Massage' : '');

  const ananya = STYLIST_OPTIONS[0];

  const handleSaveGuest = () => {
    const trimmed = guestDraft.trim();
    if (trimmed) setGuestName(trimmed);
    setEditingGuest(false);
  };

  const openDirections = () => {
    const query = encodeURIComponent(`${booking.salonName} ${booking.salonArea} Bengaluru`);
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`).catch(() => {});
  };

  return (
    <GlowBackground variant="home">
      <View style={styles.root}>
        {/* Header */}
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(spacing.gutterMd, insets.top + 8) },
          ]}
        >
          <Pressable
            onPress={() => navigation.navigate('Home')}
            accessibilityLabel="Back to Home"
            style={styles.headerIconBtn}
          >
            <MaterialIcons name="arrow-back" size={20} color={colors.darkOnSurface} />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={styles.confirmedTag}>CONFIRMED</Text>
            <Text style={styles.bookingId}>#{booking.bookingCode}</Text>
          </View>

          <Pressable
            onPress={() => navigation.navigate('LiveChatSupport', { bookingId: booking.bookingCode })}
            accessibilityLabel="Support"
            style={styles.headerIconBtn}
          >
            <MaterialIcons name="support-agent" size={20} color={colors.darkOnSurface} />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 36 + Math.max(0, insets.bottom) },
          ]}
        >
          {/* Success Hero */}
          <View style={styles.hero}>
            <Animated.View
              style={[
                styles.checkCircleWrap,
                {
                  opacity: checkOpacity,
                  transform: [{ scale: checkScale }],
                },
              ]}
            >
              <MaterialIcons name="check-circle" size={62} color={colors.darkTertiary} />
            </Animated.View>
            <Text style={styles.heroTitle}>Booking Confirmed</Text>
            <Text style={styles.heroSub}>
              {booking.dateLabel} · {booking.timeSlot} at {booking.salonName}
            </Text>
          </View>

          {/* Check-in OTP Card */}
          <View style={styles.otpCard}>
            <SheenSweep width={360} />
            <View style={styles.otpTopRow}>
              <Text style={styles.otpLabel}>CHECK-IN OTP</Text>
              <View style={styles.readyPill}>
                <View style={styles.readyDot} />
                <Text style={styles.readyText}>Ready to Check-in</Text>
              </View>
            </View>

            <View style={styles.otpMainRow}>
              <View style={styles.digitsRow}>
                {booking.checkInOtp.split('').slice(0, 4).map((d, i) => (
                  <View key={`otp-${i}`} style={styles.digitBox}>
                    <Text style={styles.digitText}>{d}</Text>
                  </View>
                ))}
              </View>

              <Pressable onPress={() => setQrModalOpen(true)} style={styles.tapQrBtn}>
                <MaterialIcons name="qr-code-2" size={20} color={colors.darkOnSurface} />
                <Text style={styles.tapQrText}>Tap QR</Text>
              </Pressable>
            </View>
          </View>

          {/* Payment Option Card */}
          <View style={styles.card}>
            <View style={styles.cardHead}>
              <Text style={styles.cardTitle}>Payment Option</Text>
              <View style={[styles.badgeTeal, paidOnline && styles.badgeSuccess]}>
                <Text style={styles.badgeTealText}>
                  {paidOnline ? 'Paid Online' : '10% Instant Off'}
                </Text>
              </View>
            </View>

            <View style={styles.payOptionList}>
              {/* Pay Now Radio Card */}
              <Pressable
                onPress={() => !paidOnline && setPayMode('now')}
                style={[
                  styles.payRadioCard,
                  payMode === 'now' && styles.payRadioCardActive,
                ]}
              >
                <View style={styles.payRadioLeft}>
                  <View
                    style={[
                      styles.radioOuter,
                      payMode === 'now' && styles.radioOuterActive,
                    ]}
                  >
                    {payMode === 'now' && <View style={styles.radioInner} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.payOptionTitleRow}>
                      <Text style={styles.payOptionTitle}>Pay Now</Text>
                      <View style={styles.saveBadge}>
                        <Text style={styles.saveBadgeText}>Save {formatINR(payNowSave)}</Text>
                      </View>
                    </View>
                    <Text style={styles.payOptionDesc}>
                      Instant UPI / Card discount + priority chair
                    </Text>
                  </View>
                </View>
                <View style={styles.payRadioRight}>
                  <Text style={styles.payPrice}>{formatINR(payNowTotal)}</Text>
                  <Text style={styles.payStrike}>{formatINR(baseTotal)}</Text>
                </View>
              </Pressable>

              {/* Pay at Salon Radio Card */}
              <Pressable
                onPress={() => !paidOnline && setPayMode('salon')}
                style={[
                  styles.payRadioCard,
                  payMode === 'salon' && styles.payRadioCardActive,
                ]}
              >
                <View style={styles.payRadioLeft}>
                  <View
                    style={[
                      styles.radioOuter,
                      payMode === 'salon' && styles.radioOuterActive,
                    ]}
                  >
                    {payMode === 'salon' && <View style={styles.radioInner} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.payOptionTitle}>Pay at Salon</Text>
                    <Text style={styles.payOptionDesc}>
                      Pay via UPI, card, or cash after service
                    </Text>
                  </View>
                </View>
                <View style={styles.payRadioRight}>
                  <Text style={styles.payPrice}>{formatINR(baseTotal)}</Text>
                  <Text style={styles.payDueLater}>Due later</Text>
                </View>
              </Pressable>
            </View>

            {paidOnline ? (
              <View style={styles.paidConfirmBox}>
                <MaterialIcons name="check-circle" size={18} color={colors.darkTertiary} />
                <Text style={styles.paidConfirmText}>
                  Paid {formatINR(payNowTotal)}
                  {booking.gatewayPaymentId ? ` · ${booking.gatewayPaymentId}` : ' via UPI ✓'}
                </Text>
              </View>
            ) : payMode === 'now' ? (
              <View style={{ gap: 8 }}>
                <Pressable
                  disabled={payingNow}
                  onPress={async () => {
                    if (payingNow) return;
                    setPayError(null);
                    setPayingNow(true);
                    try {
                      const res = await completeBookingCheckout('online');
                      if (res.ok) {
                        setPaidOnline(true);
                      } else {
                        setPayError(res.error || 'Payment failed');
                      }
                    } catch (err) {
                      setPayError(err instanceof Error ? err.message : 'Payment error');
                    } finally {
                      setPayingNow(false);
                    }
                  }}
                  style={[styles.payNowCta, payingNow && { opacity: 0.7 }]}
                >
                  <MaterialIcons
                    name={payingNow ? 'sync' : 'bolt'}
                    size={18}
                    color={colors.darkSurfaceContainerLowest}
                  />
                  <Text style={styles.payNowCtaText}>
                    {payingNow
                      ? 'Verifying Payment...'
                      : `Pay ${formatINR(payNowTotal)} Now & Save ${formatINR(payNowSave)}`}
                  </Text>
                </Pressable>
                {payError ? (
                  <Text style={{ ...typography.bodySm, color: colors.darkError }}>
                    {payError}
                  </Text>
                ) : null}
              </View>
            ) : (
              <View style={styles.salonNoteBox}>
                <MaterialIcons name="verified" size={16} color={colors.darkTertiary} />
                <Text style={styles.salonNote}>
                  Chair reserved. Pay{' '}
                  <Text style={styles.salonNoteStrong}>{formatINR(baseTotal)}</Text> at reception after your service.
                </Text>
              </View>
            )}
          </View>

          {/* Your Stylist Card */}
          <View style={styles.card}>
            <Text style={styles.microLabel}>YOUR STYLIST</Text>
            <View style={styles.stylistRow}>
              <Image source={ananya.avatarUri} style={styles.stylistAvatar} />
              <View style={{ flex: 1 }}>
                <Text style={styles.stylistName}>Ananya Sharma</Text>
                <Text style={styles.stylistMeta}>Senior Stylist · ★ 4.9 (240+)</Text>
              </View>
              <Pressable
                onPress={() =>
                  navigation.navigate('StylistChat', {
                    stylistName: 'Ananya Sharma',
                    salonName: booking.salonName,
                    bookingId: '849201',
                  })
                }
                accessibilityLabel="Chat with stylist"
                style={styles.iconCircle}
              >
                <MaterialIcons name="chat-bubble-outline" size={18} color={colors.darkOnSurface} />
              </Pressable>
              <Pressable
                onPress={() => Linking.openURL('tel:+919845012345').catch(() => {})}
                accessibilityLabel="Call stylist"
                style={styles.iconCircle}
              >
                <MaterialIcons name="call" size={18} color={colors.darkTertiary} />
              </Pressable>
            </View>
          </View>

          {/* Booking Summary Card */}
          <View style={styles.card}>
            <View style={styles.summaryHead}>
              <Image source={ATELIER_GALLERY[0]} style={styles.summaryThumb} />
              <View style={{ flex: 1, gap: 2 }}>
                <View style={styles.summaryNameRow}>
                  <Text style={styles.summarySalon} numberOfLines={1}>
                    {booking.salonName}
                  </Text>
                  <View style={styles.sigMini}>
                    <Text style={styles.sigMiniText}>Signature</Text>
                  </View>
                </View>
                <Text style={styles.summaryAddr} numberOfLines={1}>
                  742, 100ft Rd, {booking.salonArea}, Bengaluru
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            {/* Inline Editable Guest Name */}
            <View style={styles.summaryRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Guest Name</Text>
                {editingGuest ? (
                  <View style={styles.editGuestRow}>
                    <TextInput
                      value={guestDraft}
                      onChangeText={setGuestDraft}
                      style={styles.guestInput}
                      autoFocus
                      returnKeyType="done"
                      onSubmitEditing={handleSaveGuest}
                    />
                    <Pressable onPress={handleSaveGuest} style={styles.saveGuestBtn}>
                      <Text style={styles.saveGuestText}>Save</Text>
                    </Pressable>
                  </View>
                ) : (
                  <Text style={styles.fieldValue}>{booking.guestName}</Text>
                )}
              </View>
              {!editingGuest && (
                <Pressable
                  onPress={() => {
                    setGuestDraft(booking.guestName);
                    setEditingGuest(true);
                  }}
                >
                  <Text style={styles.actionLink}>Modify</Text>
                </Pressable>
              )}
            </View>

            <View style={styles.summaryDivider} />

            {/* Date & Time */}
            <View style={styles.summaryRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Date & Time</Text>
                <Text style={styles.fieldValue}>
                  {booking.dateLabel} · {booking.timeSlot}
                </Text>
              </View>
              <Pressable onPress={() => navigation.navigate('RescheduleBooking')}>
                <Text style={styles.actionLink}>Reschedule</Text>
              </Pressable>
            </View>

            <View style={styles.summaryDivider} />

            {/* Services */}
            <View style={styles.summaryRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Services</Text>
                <Text style={styles.fieldValue}>{servicesLabel}</Text>
              </View>
            </View>

            <View style={styles.summaryDivider} />

            {/* Live Payable Total */}
            <View style={styles.summaryRow}>
              <Text style={styles.fieldLabel}>
                {paidOnline
                  ? 'Paid Online'
                  : payMode === 'now'
                  ? 'Payable Now (10% Off)'
                  : 'Payable at Salon'}
              </Text>
              <Text style={styles.totalBold}>
                {formatINR(paidOnline || payMode === 'now' ? payNowTotal : baseTotal)}
              </Text>
            </View>
          </View>

          {/* Quick Actions 2-col */}
          <View style={styles.quickRow}>
            <Pressable onPress={openDirections} style={styles.quickBtn}>
              <MaterialIcons name="directions" size={18} color={colors.darkTertiary} />
              <Text style={styles.quickBtnText}>Directions</Text>
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate('LiveChatSupport', { bookingId: '849201' })}
              style={styles.quickBtn}
            >
              <MaterialIcons name="help-outline" size={18} color={colors.darkPrimary} />
              <Text style={styles.quickBtnText}>Need Help</Text>
            </Pressable>
          </View>

          {/* Upsell Add-on Banner */}
          <View style={styles.upsellCard}>
            <Image source={HEAD_MASSAGE_ADDON_URI} style={styles.upsellImg} />
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={styles.upsellTitle}>Add Head Massage</Text>
              <Text style={styles.upsellSub}>15-min aromatherapy add-on · ₹249</Text>
            </View>
            <Pressable
              onPress={toggleBookingAddon}
              style={[styles.upsellBtn, booking.addonAdded && styles.upsellBtnAdded]}
            >
              <Text
                style={[styles.upsellBtnText, booking.addonAdded && styles.upsellBtnTextAdded]}
              >
                {booking.addonAdded ? 'Added ✓' : 'Add'}
              </Text>
            </Pressable>
          </View>

          {/* Cashback Banner */}
          <View style={styles.cashbackCard}>
            <SheenSweep width={360} />
            <View style={styles.cashbackIconBox}>
              <MaterialIcons name="savings" size={20} color={colors.darkPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cashbackTitle}>Earn ₹75 Kora Cashback</Text>
              <Text style={styles.cashbackSub}>
                Credited after your visit check-out on #KRA-849201
              </Text>
            </View>
          </View>

          {/* Terms & Cancellation Policy */}
          <View style={styles.card}>
            <View style={styles.cardHead}>
              <Text style={styles.cardTitle}>Terms & Cancellation Policy</Text>
              <Pressable onPress={() => navigation.navigate('Legal')}>
                <Text style={styles.actionLink}>Full T&C</Text>
              </Pressable>
            </View>

            <Text style={styles.policyHeading}>Rules & Restrictions</Text>
            {RULES_BULLETS.map((b) => (
              <Text key={b} style={styles.bullet}>
                • {b}
              </Text>
            ))}

            <Text style={[styles.policyHeading, { marginTop: 10 }]}>Rescheduling Terms</Text>
            {RESCHEDULE_BULLETS.map((b) => (
              <Text key={b} style={styles.bullet}>
                • {b}
              </Text>
            ))}

            <Pressable
              onPress={() => navigation.navigate('RescheduleBooking')}
              style={styles.rescheduleBtn}
            >
              <MaterialIcons name="update" size={16} color={colors.darkOnSurface} />
              <Text style={styles.rescheduleBtnText}>Reschedule Slot</Text>
            </Pressable>

            <Text style={[styles.policyHeading, { marginTop: 12 }]}>Cancellation Policy</Text>
            <Text style={styles.bullet}>
              • 100% refund for cancellations at least 2 hours before your slot. No-shows may incur a ₹150 studio fee.
            </Text>
          </View>

          {/* Bottom CTAs */}
          <View style={styles.bottomCtas}>
            <Pressable onPress={() => setQrModalOpen(true)} style={styles.primaryBottomBtn}>
              <MaterialIcons name="qr-code-2" size={18} color={colors.darkSurfaceContainerLowest} />
              <Text style={styles.primaryBottomText}>Show Check-in QR</Text>
            </Pressable>

            <View style={styles.secondaryCtaRow}>
              <Pressable
                onPress={() => navigation.navigate('Invoice', { bookingId: '849201' })}
                style={styles.secondaryBottomBtn}
              >
                <MaterialIcons name="receipt-long" size={16} color={colors.darkOnSurface} />
                <Text style={styles.secondaryBottomText}>View Invoice</Text>
              </Pressable>
              <Pressable
                onPress={() => navigation.navigate('Bookings')}
                style={styles.secondaryBottomBtn}
              >
                <MaterialIcons name="calendar-today" size={15} color={colors.darkOnSurface} />
                <Text style={styles.secondaryBottomText}>All Bookings</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>

        {/* Check-in QR Modal */}
        <Modal
          visible={qrModalOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setQrModalOpen(false)}
        >
          <View style={styles.modalOverlay}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setQrModalOpen(false)} />
            <View style={styles.qrSheet}>
              <View style={styles.qrHeader}>
                <Text style={styles.qrTitle}>Check-in QR Pass</Text>
                <Pressable onPress={() => setQrModalOpen(false)} hitSlop={8}>
                  <MaterialIcons name="close" size={22} color={colors.darkOnSurfaceVariant} />
                </Pressable>
              </View>

              <View style={styles.qrBox}>
                <RealQrCode value={booking.qrToken} size={196} />
              </View>

              <Text style={styles.qrBookingId}>#{booking.bookingCode}</Text>
              <Text style={styles.qrOtpLabel}>
                OTP · {booking.checkInOtp.split('').join(' ')}
              </Text>
              <Text style={styles.qrHint}>
                Show this code at {booking.salonName} reception to check in instantly.
              </Text>

              <Pressable onPress={() => setQrModalOpen(false)} style={styles.closeQrBtn}>
                <Text style={styles.closeQrBtnText}>Done</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      </View>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: 12,
    backgroundColor: 'rgba(18, 15, 14, 0.94)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.65)',
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  confirmedTag: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.5,
    color: colors.darkTertiary,
  },
  bookingId: {
    fontFamily: fonts.monoMedium,
    fontSize: 13,
    color: colors.darkOnSurface,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
    gap: 14,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 10,
    gap: 6,
  },
  checkCircleWrap: {
    marginBottom: 4,
  },
  heroTitle: {
    ...typography.headlineLg,
    color: colors.darkOnSurface,
  },
  heroSub: {
    ...typography.bodyMd,
    color: colors.darkOnSurfaceVariant,
    textAlign: 'center',
  },
  otpCard: {
    padding: 15,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: '#1E2423',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.42)',
    gap: 12,
  },
  otpTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  otpLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 1.3,
    color: colors.darkTertiary,
  },
  readyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: colors.darkTertiaryContainer,
  },
  readyDot: {
    width: 6,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.darkTertiary,
  },
  readyText: {
    fontFamily: fonts.semiBold,
    fontSize: 10,
    color: colors.darkOnTertiaryContainer,
  },
  otpMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  digitsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  digitBox: {
    width: 44,
    height: 48,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitText: {
    fontFamily: fonts.monoMedium,
    fontSize: 22,
    color: colors.darkOnSurface,
  },
  tapQrBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    height: 48,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  tapQrText: {
    ...typography.labelMd,
    color: colors.darkOnSurface,
  },
  card: {
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  cardTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  badgeTeal: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(140, 211, 204, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.35)',
  },
  badgeSuccess: {
    backgroundColor: colors.darkTertiaryContainer,
  },
  badgeTealText: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    color: colors.darkTertiary,
  },
  payOptionList: {
    gap: 8,
    marginBottom: 12,
  },
  payRadioCard: {
    padding: 12,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  payRadioCardActive: {
    backgroundColor: colors.darkSurfaceContainer,
    borderColor: colors.darkPrimary,
  },
  payRadioLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  radioOuter: {
    marginTop: 2,
    width: 16,
    height: 16,
    borderRadius: radii.full,
    borderWidth: 2,
    borderColor: colors.darkOutline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: colors.darkPrimary,
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
    backgroundColor: colors.darkPrimary,
  },
  payOptionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  payOptionTitle: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  saveBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: colors.darkSurfaceContainerHigh,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  saveBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    color: colors.darkTertiary,
  },
  payOptionDesc: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 2,
  },
  payRadioRight: {
    alignItems: 'flex-end',
  },
  payPrice: {
    fontFamily: fonts.monoMedium,
    fontSize: 16,
    fontWeight: '700',
    color: colors.darkOnSurface,
  },
  payStrike: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
    textDecorationLine: 'line-through',
  },
  payDueLater: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
  },
  payNowCta: {
    height: 44,
    borderRadius: radii.default,
    backgroundColor: colors.darkPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  payNowCtaText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
  paidConfirmBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  paidConfirmText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkTertiary,
  },
  salonNoteBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  salonNote: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    lineHeight: 18,
  },
  salonNoteStrong: {
    color: colors.darkOnSurface,
    fontFamily: fonts.bold,
  },
  microLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.2,
    color: colors.darkOutline,
    marginBottom: 10,
  },
  stylistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stylistAvatar: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
  },
  stylistName: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  stylistMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  summaryThumb: {
    width: 52,
    height: 52,
    borderRadius: radii.default,
  },
  summaryNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  summarySalon: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
    flexShrink: 1,
  },
  sigMini: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: colors.darkPrimaryContainer,
  },
  sigMiniText: {
    fontFamily: fonts.semiBold,
    fontSize: 9,
    color: colors.darkOnPrimaryContainer,
  },
  summaryAddr: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  divider: {
    height: 1,
    backgroundColor: colors.darkOutlineVariant,
    marginVertical: 12,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: 'rgba(59, 52, 48, 0.55)',
    marginVertical: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  fieldLabel: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  fieldValue: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
    marginTop: 2,
  },
  actionLink: {
    ...typography.labelMd,
    color: colors.darkPrimary,
  },
  editGuestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  guestInput: {
    flex: 1,
    height: 36,
    paddingHorizontal: 10,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkPrimary,
    color: colors.darkOnSurface,
    ...typography.bodyMd,
  },
  saveGuestBtn: {
    paddingHorizontal: 12,
    height: 36,
    borderRadius: radii.default,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveGuestText: {
    ...typography.labelMd,
    fontFamily: fonts.semiBold,
    color: colors.darkSurfaceContainerLowest,
  },
  totalBold: {
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.darkOnSurface,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 46,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  quickBtnText: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  upsellCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  upsellImg: {
    width: 52,
    height: 52,
    borderRadius: radii.default,
  },
  upsellTitle: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  upsellSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 1,
  },
  upsellBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.default,
    backgroundColor: colors.darkOnSurface,
  },
  upsellBtnAdded: {
    backgroundColor: colors.darkTertiaryContainer,
    borderWidth: 1,
    borderColor: colors.darkTertiary,
  },
  upsellBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.semiBold,
    color: colors.darkSurfaceContainerLowest,
  },
  upsellBtnTextAdded: {
    color: colors.darkOnTertiaryContainer,
  },
  cashbackCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: '#241C18',
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.45)',
  },
  cashbackIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.default,
    backgroundColor: 'rgba(228, 153, 125, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cashbackTitle: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  cashbackSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 1,
  },
  policyHeading: {
    ...typography.labelMd,
    color: colors.darkOnSurface,
    marginBottom: 4,
  },
  bullet: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    lineHeight: 18,
    marginBottom: 3,
  },
  rescheduleBtn: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 40,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  rescheduleBtnText: {
    ...typography.labelMd,
    color: colors.darkOnSurface,
  },
  bottomCtas: {
    gap: 10,
    marginTop: 4,
  },
  primaryBottomBtn: {
    height: 50,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBottomText: {
    ...typography.titleMd,
    color: colors.darkSurfaceContainerLowest,
  },
  secondaryCtaRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBottomBtn: {
    flex: 1,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryBottomText: {
    ...typography.labelMd,
    color: colors.darkOnSurface,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.gutterLg,
  },
  qrSheet: {
    width: '100%',
    maxWidth: 340,
    borderRadius: radii.xl,
    padding: spacing.gutterLg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    gap: 10,
  },
  qrHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  qrTitle: {
    ...typography.titleLg,
    color: colors.darkOnSurface,
  },
  qrBox: {
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: '#FFFFFF',
  },
  qrBookingId: {
    fontFamily: fonts.monoMedium,
    fontSize: 14,
    letterSpacing: 1,
    color: colors.darkOnSurface,
    marginTop: 4,
  },
  qrOtpLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 16,
    letterSpacing: 3,
    color: colors.darkTertiary,
  },
  qrHint: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    textAlign: 'center',
  },
  closeQrBtn: {
    width: '100%',
    height: 44,
    marginTop: 6,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeQrBtnText: {
    ...typography.labelLg,
    color: colors.darkSurfaceContainerLowest,
  },
});
