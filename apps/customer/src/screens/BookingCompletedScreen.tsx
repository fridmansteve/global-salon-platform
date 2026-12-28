import React, { useEffect, useRef, useState } from 'react';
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
import { ANANYA_AVATAR_URI, ATELIER_IMG_URI } from '../data/accountData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'BookingCompleted'>;

const FEEDBACK_TAGS = ['Clean Studio', 'Great Styling', 'On Time'];

export function BookingCompletedScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { profile } = useAppState();
  const bookingId = route.params?.bookingId || '836412';

  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([
    'Clean Studio',
    'Great Styling',
  ]);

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

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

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
            <Text style={styles.statusTag}>COMPLETED</Text>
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

        {/* Completed Hero */}
        <View style={styles.hero}>
          <Animated.View
            style={[
              styles.heroIconBox,
              { opacity: popOpacity, transform: [{ scale: popScale }] },
            ]}
          >
            <MaterialIcons name="verified" size={26} color={colors.darkTertiary} />
          </Animated.View>
          <Text style={styles.heroTitle}>Booking Completed</Text>
          <Text style={styles.heroSub}>Thu, 10 Dec · 05:00 PM at Atelier Hair Studio</Text>
        </View>

        {/* Visit Summary Banner */}
        <View style={styles.outerCard}>
          <View style={styles.sheenBox}>
            <SheenSweep width={340} />
            <View style={styles.rowBetween}>
              <Text style={styles.microUpper}>VISIT SUMMARY</Text>
              <View style={styles.finishedPill}>
                <View style={styles.tealDot} />
                <Text style={styles.finishedText}>Service Finished</Text>
              </View>
            </View>

            <View style={styles.threeCol}>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>CHECKED IN</Text>
                <Text style={styles.metricVal}>05:00 PM</Text>
              </View>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>FINISHED</Text>
                <Text style={styles.metricVal}>06:00 PM</Text>
              </View>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>DURATION</Text>
                <Text style={[styles.metricVal, { color: colors.darkTertiary }]}>
                  60 mins
                </Text>
              </View>
            </View>

            <Text style={styles.bodyMuted}>
              Thank you for visiting Atelier Hair Studio. Your tax invoice is ready anytime.
            </Text>
          </View>
        </View>

        {/* Payment Summary */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Payment Summary</Text>
            <View style={styles.paidOnlineBadge}>
              <Text style={styles.paidOnlineText}>Paid Online</Text>
            </View>
          </View>

          <View style={styles.innerBox}>
            <View style={styles.kvRow}>
              <Text style={styles.bodyMuted}>Haircut & Spa (60 mins)</Text>
              <Text style={styles.kvMono}>₹1,299</Text>
            </View>
            <View style={styles.kvRow}>
              <Text style={styles.bodyMuted}>Pay Online Savings</Text>
              <Text style={styles.kvTeal}>-₹100</Text>
            </View>
            <View style={[styles.kvRow, styles.dividerTop]}>
              <View>
                <Text style={styles.totalLabel}>Total Paid</Text>
                <Text style={styles.upiRefText}>Paid via UPI · #UPI-904821</Text>
              </View>
              <Text style={styles.totalVal}>₹1,199</Text>
            </View>
          </View>

          <Pressable
            onPress={() => navigation.navigate('Invoice', { bookingId })}
            style={styles.invoiceBtn}
          >
            <MaterialIcons name="receipt-long" size={18} color={colors.darkPrimary} />
            <Text style={styles.invoiceBtnText}>View Tax Invoice</Text>
          </Pressable>
        </View>

        {/* Stylist & Your Review */}
        <View style={styles.card}>
          <View style={styles.stylistRow}>
            <View style={styles.stylistLeft}>
              <Image source={ANANYA_AVATAR_URI} style={styles.avatar} />
              <View style={{ flex: 1 }}>
                <Text style={styles.microUpper}>YOUR STYLIST</Text>
                <Text style={styles.stylistName} numberOfLines={1}>
                  Ananya Sharma
                </Text>
                <Text style={styles.bodyMuted} numberOfLines={1}>
                  Senior Stylist · ★ 4.9 (240+)
                </Text>
              </View>
            </View>
            <Pressable
              onPress={() =>
                navigation.navigate('StylistChat', {
                  stylistName: 'Ananya Sharma',
                  salonName: 'Atelier Hair Studio',
                  bookingId,
                })
              }
              style={styles.actionSq}
            >
              <MaterialIcons name="chat" size={18} color={colors.darkPrimary} />
            </Pressable>
          </View>

          <View style={styles.reviewBlock}>
            <View style={styles.rowBetween}>
              <Text style={styles.microUpper}>YOUR RATING</Text>
              <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Pressable
                    key={star}
                    onPress={() => setRating(star)}
                    hitSlop={4}
                    accessibilityLabel={`${star} star${star > 1 ? 's' : ''}`}
                  >
                    <MaterialIcons
                      name={star <= rating ? 'star' : 'star-border'}
                      size={22}
                      color={
                        star <= rating ? colors.darkPrimary : colors.darkOnSurfaceVariant
                      }
                    />
                  </Pressable>
                ))}
                <Text style={styles.ratingNum}>{rating.toFixed(1)}</Text>
              </View>
            </View>

            <View style={styles.tagsRow}>
              {FEEDBACK_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <Pressable
                    key={tag}
                    onPress={() => toggleTag(tag)}
                    style={[styles.tagChip, active && styles.tagChipActive]}
                  >
                    <Text style={[styles.tagText, active && styles.tagTextActive]}>
                      {tag}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* Booking Summary */}
        <View style={styles.card}>
          <View style={styles.salonRow}>
            <Image source={ATELIER_IMG_URI} style={styles.salonThumb} />
            <View style={{ flex: 1, gap: 2 }}>
              <View style={styles.salonNameRow}>
                <Text style={styles.salonName} numberOfLines={1}>
                  Atelier Hair Studio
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
            <Text style={styles.bodyMuted}>Date & Time</Text>
            <Text style={styles.kvVal}>Thu, 10 Dec · 05:00 PM</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.bodyMuted}>Services</Text>
            <Text style={styles.kvVal}>Haircut & Spa · 60 mins</Text>
          </View>
          <View style={[styles.kvRow, styles.dividerTop]}>
            <Text style={styles.bodyMuted}>Amount Paid</Text>
            <Text style={styles.totalTeal}>₹1,199</Text>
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

        {/* Kora Wallet Cashback Banner */}
        <View style={styles.cashbackCard}>
          <SheenSweep width={340} />
          <View style={styles.cashbackLeft}>
            <View style={styles.cashbackIconBox}>
              <MaterialIcons
                name="account-balance-wallet"
                size={22}
                color={colors.darkTertiary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>₹75 Cashback Credited</Text>
              <Text style={styles.bodyMuted}>
                Added to your Kora Wallet for your next visit.
              </Text>
            </View>
          </View>
          <View style={styles.cashbackPill}>
            <Text style={styles.cashbackPillText}>+₹75</Text>
          </View>
        </View>

        {/* Bottom CTAs */}
        <View style={styles.ctas}>
          <Pressable
            onPress={() =>
              navigation.navigate('SalonDetails', {
                salonName: 'Atelier Hair Studio',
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
    color: colors.darkTertiary,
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
  outerCard: {
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  sheenBox: {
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
  finishedPill: {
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
  finishedText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkTertiary,
  },
  threeCol: {
    flexDirection: 'row',
    gap: 8,
  },
  metricBox: {
    flex: 1,
    padding: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 2,
  },
  metricLabel: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 0.7,
    color: colors.darkOnSurfaceVariant,
  },
  metricVal: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurface,
  },
  bodyMuted: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
  },
  card: {
    padding: 16,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 12,
  },
  cardTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  paidOnlineBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  paidOnlineText: {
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
  kvMono: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurface,
  },
  kvTeal: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkTertiary,
  },
  kvVal: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  dividerTop: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.darkOutlineVariant,
  },
  totalLabel: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  upiRefText: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
  },
  totalVal: {
    fontFamily: fonts.monoMedium,
    fontSize: 17,
    color: colors.darkTertiary,
  },
  totalTeal: {
    fontFamily: fonts.monoMedium,
    fontSize: 15,
    color: colors.darkTertiary,
  },
  invoiceBtn: {
    paddingVertical: 11,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  invoiceBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  stylistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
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
  reviewBlock: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.darkOutlineVariant,
    gap: 10,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  ratingNum: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurface,
    marginLeft: 6,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  tagChipActive: {
    backgroundColor: colors.darkSurfaceContainer,
    borderColor: colors.darkPrimary,
  },
  tagText: {
    ...typography.labelSm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
  },
  tagTextActive: {
    fontFamily: fonts.bold,
    color: colors.darkPrimary,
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
  cashbackCard: {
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
  cashbackLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cashbackIconBox: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cashbackPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  cashbackPillText: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkTertiary,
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
