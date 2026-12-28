import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { SheenSweep } from '../components/SheenSweep';
import { listCustomerBookings, type CustomerBookingRecord } from '@deaol/backend/catalog';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'BookingCompleted'>;

function money(minor: number, currency: string) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 2 }).format(minor / 100);
}

export function BookingCompletedScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const bookingId = route.params?.bookingId;
  const [record, setRecord] = useState<CustomerBookingRecord | null>(null);
  const [loading, setLoading] = useState(Boolean(bookingId));
  const [error, setError] = useState<string | null>(null);
  const popScale = useRef(new Animated.Value(0.86)).current;
  const popOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(popScale, { toValue: 1, friction: 6, tension: 100, useNativeDriver: true }),
      Animated.timing(popOpacity, { toValue: 1, duration: 280, easing: Easing.out(Easing.ease), useNativeDriver: true }),
    ]).start();
  }, [popOpacity, popScale]);

  useEffect(() => {
    let active = true;
    if (!bookingId) {
      setLoading(false);
      return () => { active = false; };
    }
    void listCustomerBookings().then((rows) => {
      if (active) setRecord(rows.find((item) => item.id === bookingId) ?? null);
    }).catch((e) => {
      if (active) setError(e instanceof Error ? e.message : 'Booking details could not be loaded.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [bookingId]);

  const dateLabel = record
    ? new Date(record.starts_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: record.branch?.timezone || record.timezone || 'Asia/Kolkata' })
    : '—';
  const salonName = record?.salon?.display_name || 'Salon';
  const stylistName = record?.stylist?.display_name || 'Not assigned';
  const paymentLabel = record?.payment_status === 'captured'
    ? 'Payment captured'
    : record?.payment_status
      ? record.payment_status.replaceAll('_', ' ')
      : 'Payment status unavailable';
  const isCompleted = record?.status === 'completed';

  const shareSummary = async () => {
    if (!record) return;
    await Share.share({
      message: `Deaol booking ${record.id}\n${salonName}\n${dateLabel}\nServices: ${record.items.map((item) => item.service_name_snapshot).join(', ')}\nTotal: ${money(record.total_minor, record.currency)}`,
    });
  };

  return (
    <GlowBackground variant="home">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingTop: Math.max(spacing.gutterLg, insets.top + 8), paddingBottom: 36 + Math.max(0, insets.bottom) }]}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.navigate('Bookings')} accessibilityLabel="Back to bookings" style={styles.iconBtn}>
            <MaterialIcons name="arrow-back" size={20} color={colors.darkOnSurface} />
          </Pressable>
          <View style={styles.headerCenter}>
            <Text style={styles.statusTag}>{isCompleted ? 'COMPLETED' : 'BOOKING DETAILS'}</Text>
            <Text style={styles.bookingId}>{bookingId ? `#${bookingId}` : 'No booking reference'}</Text>
          </View>
          <Pressable onPress={() => navigation.navigate('LiveChatSupport', { bookingId })} accessibilityLabel="Need help" style={styles.iconBtn}>
            <MaterialIcons name="support-agent" size={20} color={colors.darkOnSurface} />
          </Pressable>
        </View>

        <View style={styles.hero}>
          <Animated.View style={[styles.heroIconBox, { opacity: popOpacity, transform: [{ scale: popScale }] }]}>
            <MaterialIcons name={isCompleted ? 'verified' : 'receipt-long'} size={26} color={colors.darkTertiary} />
          </Animated.View>
          <Text style={styles.heroTitle}>{loading ? 'Loading booking' : isCompleted ? 'Visit Completed' : 'Booking Summary'}</Text>
          <Text style={styles.heroSub}>{record ? `${salonName} · ${dateLabel}` : 'Your booking information will appear here when available.'}</Text>
        </View>

        {loading ? <ActivityIndicator color={colors.darkPrimary} size="large" /> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {!loading && !error && !record ? (
          <View style={styles.card}>
            <MaterialIcons name="info-outline" size={22} color={colors.darkPrimary} />
            <Text style={styles.cardTitle}>Booking details unavailable</Text>
            <Text style={styles.bodyMuted}>We couldn't find this booking in your account. Open Bookings to refresh your latest records.</Text>
          </View>
        ) : null}

        {record ? (
          <>
            <View style={styles.outerCard}>
              <View style={styles.sheenBox}>
                <View style={styles.rowBetween}>
                  <Text style={styles.microUpper}>VISIT SUMMARY</Text>
                  <Text style={styles.statusValue}>{record.status.replaceAll('_', ' ').toUpperCase()}</Text>
                </View>
                <Text style={styles.heroAmount}>{money(record.total_minor, record.currency)}</Text>
                <Text style={styles.bodyMuted}>Booking total · {paymentLabel}</Text>
                <Text style={styles.bodyMuted}>Appointment · {dateLabel}</Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Services</Text>
              {record.items.map((item) => (
                <View key={item.id} style={styles.kvRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.valueText}>{item.service_name_snapshot}</Text>
                    <Text style={styles.bodyMuted}>{item.duration_minutes} min · Qty {item.quantity}</Text>
                  </View>
                  <Text style={styles.valueText}>{money(item.unit_price_minor * item.quantity, item.currency || record.currency)}</Text>
                </View>
              ))}
              <View style={[styles.kvRow, styles.dividerTop]}>
                <Text style={styles.bodyMuted}>Subtotal</Text><Text style={styles.valueText}>{money(record.subtotal_minor, record.currency)}</Text>
              </View>
              {record.discount_minor > 0 ? <View style={styles.kvRow}><Text style={styles.bodyMuted}>Discount</Text><Text style={styles.valueText}>−{money(record.discount_minor, record.currency)}</Text></View> : null}
              {record.tax_minor > 0 ? <View style={styles.kvRow}><Text style={styles.bodyMuted}>Tax</Text><Text style={styles.valueText}>{money(record.tax_minor, record.currency)}</Text></View> : null}
              <View style={[styles.kvRow, styles.dividerTop]}>
                <Text style={styles.totalLabel}>Total</Text><Text style={styles.totalValue}>{money(record.total_minor, record.currency)}</Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Salon & stylist</Text>
              <View style={styles.kvRow}><Text style={styles.bodyMuted}>Salon</Text><Text style={styles.valueText}>{salonName}</Text></View>
              <View style={styles.kvRow}><Text style={styles.bodyMuted}>Branch</Text><Text style={styles.valueText}>{[record.branch?.locality, record.branch?.city].filter(Boolean).join(', ') || '—'}</Text></View>
              <View style={styles.kvRow}><Text style={styles.bodyMuted}>Stylist</Text><Text style={styles.valueText}>{stylistName}</Text></View>
              <View style={styles.kvRow}><Text style={styles.bodyMuted}>Payment</Text><Text style={styles.valueText}>{paymentLabel}</Text></View>
            </View>
            <View style={styles.notice}>
              <MaterialIcons name="info-outline" size={20} color={colors.darkPrimary} />
              <Text style={styles.bodyMuted}>No wallet cashback or tax invoice is being claimed here. The official invoice will be shown once the salon's verified invoice data is available.</Text>
            </View>
            <View style={styles.twoCol}>
              <Pressable onPress={shareSummary} style={styles.secondaryCta}><MaterialIcons name="share" size={17} color={colors.darkOnSurface} /><Text style={styles.secondaryCtaText}>Share summary</Text></Pressable>
              <Pressable onPress={() => navigation.navigate('Invoice', { bookingId })} style={styles.secondaryCta}><MaterialIcons name="receipt-long" size={17} color={colors.darkOnSurface} /><Text style={styles.secondaryCtaText}>Invoice status</Text></Pressable>
            </View>
            <Pressable onPress={() => navigation.navigate('LiveChatSupport', { bookingId })} style={styles.primaryCta}>
              <Text style={styles.primaryCtaText}>Contact support</Text>
            </Pressable>
          </>
        ) : null}

        <Pressable onPress={() => navigation.navigate('Bookings')} style={styles.secondaryCta}>
          <Text style={styles.secondaryCtaText}>All bookings</Text>
        </Pressable>
      </ScrollView>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: { paddingHorizontal: spacing.gutterMd, gap: spacing.gutterMd },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  iconBtn: { width: 40, height: 40, borderRadius: radii.md, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { alignItems: 'center' },
  statusTag: { fontFamily: fonts.bold, fontSize: 11, letterSpacing: 1.2, color: colors.darkTertiary },
  bookingId: { fontFamily: fonts.monoMedium, fontSize: 12, color: colors.darkOnSurfaceVariant },
  hero: { alignItems: 'center', gap: 7, paddingTop: 4 },
  heroIconBox: { width: 52, height: 52, borderRadius: radii.lg, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { ...typography.headlineLg, fontFamily: fonts.bold, color: colors.darkOnSurface, textAlign: 'center' },
  heroSub: { ...typography.bodySm, fontFamily: fonts.medium, color: colors.darkOnSurfaceVariant, textAlign: 'center' },
  outerCard: { padding: 12, borderRadius: radii.lg, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant },
  sheenBox: { padding: 15, borderRadius: radii.md, backgroundColor: colors.darkSurfaceContainer, gap: 10, overflow: 'hidden' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  microUpper: { fontFamily: fonts.bold, fontSize: 10, letterSpacing: 1, color: colors.darkOnSurfaceVariant },
  statusValue: { ...typography.labelSm, color: colors.darkTertiary },
  heroAmount: { fontFamily: fonts.monoMedium, fontSize: 25, color: colors.darkOnSurface },
  card: { padding: 16, borderRadius: radii.lg, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant, gap: 13 },
  cardTitle: { ...typography.titleMd, fontFamily: fonts.bold, color: colors.darkOnSurface },
  bodyMuted: { ...typography.bodySm, fontFamily: fonts.medium, color: colors.darkOnSurfaceVariant, lineHeight: 20 },
  kvRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  valueText: { ...typography.bodySm, color: colors.darkOnSurface, textAlign: 'right', flexShrink: 1 },
  dividerTop: { paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.darkOutlineVariant },
  totalLabel: { ...typography.labelMd, fontFamily: fonts.bold, color: colors.darkOnSurface },
  totalValue: { fontFamily: fonts.monoMedium, fontSize: 17, color: colors.darkTertiary },
  notice: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: radii.md, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant },
  twoCol: { flexDirection: 'row', gap: 8 },
  secondaryCta: { flex: 1, minHeight: 46, paddingHorizontal: 10, borderRadius: radii.md, borderWidth: 1, borderColor: colors.darkOutlineVariant, backgroundColor: colors.darkSurfaceContainerLow, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  secondaryCtaText: { ...typography.labelMd, fontFamily: fonts.bold, color: colors.darkOnSurface },
  primaryCta: { minHeight: 50, borderRadius: radii.md, backgroundColor: colors.darkOnSurface, alignItems: 'center', justifyContent: 'center' },
  primaryCtaText: { ...typography.labelLg, fontFamily: fonts.bold, color: colors.darkSurfaceContainerLowest },
  error: { ...typography.bodySm, color: colors.darkError, textAlign: 'center' },
});
