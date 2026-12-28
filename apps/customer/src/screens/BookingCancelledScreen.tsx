import React, { useEffect, useRef } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { SheenSweep } from '../components/SheenSweep';
import { useAppState } from '../context/AppStateContext';
import { BESPOKE_IMG_URI } from '../data/accountData';
import { BESPOKE_REBOOK_URI, ROHAN_AVATAR_URI } from '../data/finalScreensData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'BookingCancelled'>;

export function BookingCancelledScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { profile } = useAppState();
  const bookingId = route.params?.bookingId || '842109';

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

  const openDirections = () => {
    Linking.openURL(
      'https://www.google.com/maps/search/?api=1&query=Bespoke+Grooming+Co+Koramangala+Bengaluru'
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
            <Text style={styles.statusTag}>CANCELLED</Text>
            <Text style={styles.bookingId}>#KRA-{bookingId}</Text>
          </View>
          <Pressable
            onPress={() => navigation.navigate('LiveChatSupport', { bookingId })}
            accessibilityLabel="Need Help"
            style={styles.iconBtn}
          >
            <MaterialIcons name="support-agent" size={20} color={colors.darkOnSurface} />
          </Pressable>
        </View>

        {/* Cancelled Hero */}
        <View style={styles.hero}>
          <Animated.View
            style={[
              styles.heroIconBox,
              { opacity: popOpacity, transform: [{ scale: popScale }] },
            ]}
          >
            <MaterialIcons name="cancel" size={26} color={colors.darkError} />
          </Animated.View>
          <Text style={styles.heroTitle}>Booking Cancelled</Text>
          <Text style={styles.heroSub}>Fri, 18 Dec · 03:00 PM at Bespoke Grooming Co.</Text>
        </View>

        {/* Refund Status Card */}
        <View style={styles.outerCard}>
          <View style={styles.innerSheenBox}>
            <SheenSweep width={340} />
            <View style={styles.rowBetween}>
              <Text style={styles.microUpper}>REFUND STATUS</Text>
              <View style={styles.creditedPill}>
                <View style={styles.tealDot} />
                <Text style={styles.creditedText}>Credited to UPI</Text>
              </View>
            </View>

            <View style={styles.refundMidRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.refundAmount}>₹499</Text>
                <Text style={styles.bodyMuted}>100% refunded · ₹0 cancellation fee</Text>
              </View>
              <View style={styles.walletIconBox}>
                <MaterialIcons
                  name="account-balance-wallet"
                  size={24}
                  color={colors.darkTertiary}
                />
              </View>
            </View>

            <Text style={styles.utrText}>
              UTR 635291048211 · Credited on 18 Dec, 03:18 PM
            </Text>
          </View>
        </View>

        {/* Cancellation Breakdown */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Cancellation Summary</Text>
            <View style={styles.freeTag}>
              <Text style={styles.freeTagText}>Free Window</Text>
            </View>
          </View>

          <View style={styles.kvRow}>
            <Text style={styles.bodyMuted}>Reason</Text>
            <Text style={styles.kvVal}>Rescheduled by customer</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.bodyMuted}>Cancelled On</Text>
            <Text style={styles.kvVal}>18 Dec 2026 · 12:15 PM</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.bodyMuted}>Original Amount</Text>
            <Text style={styles.kvMono}>₹499</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.bodyMuted}>Cancellation Fee</Text>
            <Text style={styles.kvMono}>₹0</Text>
          </View>
          <View style={[styles.kvRow, styles.dividerTop]}>
            <Text style={styles.bodyMuted}>Total Refunded</Text>
            <Text style={styles.totalTeal}>₹499</Text>
          </View>
        </View>

        {/* Stylist Card */}
        <View style={styles.stylistCard}>
          <View style={styles.stylistLeft}>
            <Image source={ROHAN_AVATAR_URI} style={styles.avatar} />
            <View style={{ flex: 1 }}>
              <Text style={styles.microUpper}>ASSIGNED STYLIST</Text>
              <Text style={styles.stylistName} numberOfLines={1}>
                Rohan Verma
              </Text>
              <Text style={styles.bodyMuted} numberOfLines={1}>
                Master Barber · ★ 4.8 (180+)
              </Text>
            </View>
          </View>

          <View style={styles.stylistActions}>
            <Pressable
              onPress={() =>
                navigation.navigate('StylistChat', {
                  stylistName: 'Rohan Verma',
                  salonName: 'Bespoke Grooming Co.',
                  bookingId,
                })
              }
              accessibilityLabel="Message Rohan Verma"
              style={styles.actionSq}
            >
              <MaterialIcons name="chat" size={18} color={colors.darkPrimary} />
            </Pressable>
            <Pressable
              onPress={() => Linking.openURL('tel:+919845054321').catch(() => {})}
              accessibilityLabel="Call Rohan Verma"
              style={styles.actionSq}
            >
              <MaterialIcons name="call" size={18} color={colors.darkTertiary} />
            </Pressable>
          </View>
        </View>

        {/* Salon & Service Summary */}
        <View style={styles.card}>
          <View style={styles.salonRow}>
            <Image source={BESPOKE_IMG_URI} style={styles.salonThumb} />
            <View style={{ flex: 1, gap: 2 }}>
              <View style={styles.salonNameRow}>
                <Text style={styles.salonName} numberOfLines={1}>
                  Bespoke Grooming Co.
                </Text>
                <View style={styles.sigBadge}>
                  <Text style={styles.sigBadgeText}>Signature</Text>
                </View>
              </View>
              <Text style={styles.bodyMuted} numberOfLines={1}>
                80ft Rd, Koramangala, Bengaluru
              </Text>
            </View>
          </View>

          <View style={[styles.kvRow, styles.dividerTop]}>
            <Text style={styles.bodyMuted}>Guest Name</Text>
            <Text style={styles.kvVal}>{profile.name || 'Steve'}</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.bodyMuted}>Scheduled Slot</Text>
            <Text style={styles.kvVal}>Fri, 18 Dec · 03:00 PM</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.bodyMuted}>Services</Text>
            <Text style={[styles.kvVal, { textAlign: 'right', flexShrink: 1 }]}>
              Beard Trim & Detan · Est. 40 mins
            </Text>
          </View>
        </View>

        {/* Directions & Need Help */}
        <View style={styles.twoCol}>
          <Pressable onPress={openDirections} style={styles.quickBtn}>
            <MaterialIcons name="near-me" size={18} color={colors.darkPrimary} />
            <Text style={styles.quickBtnText}>Directions</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('LiveChatSupport', { bookingId })}
            style={styles.quickBtn}
          >
            <MaterialIcons name="support-agent" size={18} color={colors.darkTertiary} />
            <Text style={styles.quickBtnText}>Need Help</Text>
          </Pressable>
        </View>

        {/* Rebook with GLOW20 Banner */}
        <View style={styles.rebookCard}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.rebookMicro}>READY WHEN YOU ARE</Text>
            <Text style={styles.cardTitle}>Rebook & Save 20%</Text>
            <Text style={styles.bodyMuted}>Use code GLOW20 on your next slot</Text>
            <Pressable
              onPress={() =>
                navigation.navigate('SalonDetails', {
                  salonName: 'Bespoke Grooming Co.',
                })
              }
              style={styles.pickTimeBtn}
            >
              <Text style={styles.pickTimeText}>Pick New Time</Text>
            </Pressable>
          </View>
          <Image source={BESPOKE_REBOOK_URI} style={styles.rebookImg} />
        </View>

        {/* Instant UPI Refunds Banner */}
        <View style={styles.protectionCard}>
          <SheenSweep width={340} />
          <View style={styles.protectionLeft}>
            <View style={styles.protectionIconBox}>
              <MaterialIcons name="verified-user" size={22} color={colors.darkTertiary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Instant UPI Refunds</Text>
              <Text style={styles.bodyMuted}>
                Zero-fee cancellations up to 2 hrs before.
              </Text>
            </View>
          </View>
          <View style={styles.zeroFeeBadge}>
            <Text style={styles.zeroFeeText}>₹0 Fee</Text>
          </View>
        </View>

        {/* Refund & Cancellation Policy */}
        <View style={styles.card}>
          <View style={styles.policyHeader}>
            <MaterialIcons name="info" size={18} color={colors.darkPrimary} />
            <Text style={styles.cardTitle}>Refund & Cancellation Policy</Text>
          </View>

          <View style={styles.policyBox}>
            <Text style={styles.microUpper}>REFUND TIMELINE</Text>
            <Text style={styles.bullet}>• UPI refunds settle within 30 minutes of cancellation.</Text>
            <Text style={styles.bullet}>• Card & netbanking refunds take 2–4 business days.</Text>
            <Text style={styles.bullet}>
              • Promo codes used on cancelled bookings are restored automatically.
            </Text>
          </View>

          <View style={styles.policyBox}>
            <Text style={styles.microUpper}>CANCELLATION POLICY</Text>
            <Text style={styles.bullet}>
              Free cancellation or reschedule up to <Text style={styles.boldWhite}>2 hours</Text>{' '}
              before your slot. A 20% fee applies for late cancellations or no-shows.
            </Text>
          </View>
        </View>

        {/* Primary & Secondary CTAs */}
        <View style={styles.ctas}>
          <Pressable
            onPress={() =>
              navigation.navigate('SalonDetails', {
                salonName: 'Bespoke Grooming Co.',
              })
            }
            style={styles.primaryCta}
          >
            <Text style={styles.primaryCtaText}>Book Again</Text>
          </Pressable>
          <View style={styles.twoCol}>
            <Pressable
              onPress={() => navigation.navigate('Invoice', { bookingId })}
              style={styles.secondaryCta}
            >
              <Text style={styles.secondaryCtaText}>View Invoice</Text>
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
    color: colors.darkError,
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
    backgroundColor: 'rgba(255, 180, 171, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 180, 171, 0.4)',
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
  outerCard: {
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  innerSheenBox: {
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
  },
  microUpper: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.darkOnSurfaceVariant,
  },
  creditedPill: {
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
  tealDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.darkTertiary,
  },
  creditedText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkTertiary,
  },
  refundMidRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  refundAmount: {
    fontFamily: fonts.monoMedium,
    fontSize: 26,
    lineHeight: 32,
    color: colors.darkTertiary,
  },
  walletIconBox: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  utrText: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
  },
  card: {
    padding: 16,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 10,
  },
  cardTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  freeTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  freeTagText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
  },
  kvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  bodyMuted: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
  },
  kvVal: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  kvMono: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurface,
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
  rebookCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  rebookMicro: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.darkPrimary,
  },
  pickTimeBtn: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  pickTimeText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  rebookImg: {
    width: 80,
    height: 80,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  protectionCard: {
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  protectionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  protectionIconBox: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zeroFeeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  zeroFeeText: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkTertiary,
  },
  policyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  policyBox: {
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 6,
  },
  bullet: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    lineHeight: 18,
  },
  boldWhite: {
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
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
});
