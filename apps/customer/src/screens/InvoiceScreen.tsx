import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { listCustomerBookings, type CustomerBookingRecord } from '@deaol/backend/catalog';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Invoice'>;

function money(minor: number, currency: string) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 2 }).format(minor / 100);
}

export function InvoiceScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const bookingId = route.params?.bookingId;
  const [record, setRecord] = useState<CustomerBookingRecord | null>(null);
  const [loading, setLoading] = useState(Boolean(bookingId));
  const [error, setError] = useState<string | null>(null);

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

  const shareSummary = async () => {
    if (!record) return;
    await Share.share({ message: `Deaol booking summary ${record.id}\n${record.salon?.display_name || 'Salon'}\nTotal: ${money(record.total_minor, record.currency)}\nPayment status: ${record.payment_status || 'Unavailable'}` });
  };

  const dateLabel = record
    ? new Date(record.starts_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: record.branch?.timezone || record.timezone || 'Asia/Kolkata' })
    : '—';

  return (
    <GlowBackground variant="home">
      <View style={styles.root}>
        <View style={[styles.header, { paddingTop: Math.max(spacing.gutterMd, insets.top + 8) }]}>
          <Pressable onPress={() => navigation.goBack()} accessibilityLabel="Go back" style={styles.iconBtn}>
            <MaterialIcons name="arrow-back" size={18} color={colors.darkOnSurface} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Invoice</Text>
            <Text style={styles.headerSub}>{bookingId || 'Booking reference unavailable'}</Text>
          </View>
          <Pressable onPress={shareSummary} disabled={!record} accessibilityLabel="Share booking summary" style={styles.iconBtn}>
            <MaterialIcons name="share" size={18} color={colors.darkOnSurface} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: 30 + insets.bottom }]}>
          {loading ? <ActivityIndicator color={colors.darkPrimary} size="large" /> : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {!loading && !error && !record ? (
            <View style={styles.card}>
              <MaterialIcons name="receipt-long" size={28} color={colors.darkPrimary} />
              <Text style={styles.cardTitle}>Booking not found</Text>
              <Text style={styles.bodyMuted}>We couldn't find this booking in your account. No sample invoice will be shown.</Text>
            </View>
          ) : null}
          {record ? (
            <>
              <View style={styles.card}>
                <View style={styles.brandRow}>
                  <View style={styles.brandMark}><MaterialIcons name="receipt-long" size={18} color={colors.darkSurfaceContainerLowest} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.brandTitle}>Deaol booking record</Text>
                    <Text style={styles.bodyMuted}>Reference · {record.id}</Text>
                  </View>
                </View>
                <Text style={styles.heroCaption}>Booking total</Text>
                <Text style={styles.heroTotal}>{money(record.total_minor, record.currency)}</Text>
                <Text style={styles.bodyMuted}>Payment status · {record.payment_status || 'Unavailable'}</Text>
              </View>
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Booking details</Text>
                <View style={styles.kvRow}><Text style={styles.bodyMuted}>Salon</Text><Text style={styles.detailVal}>{record.salon?.display_name || '—'}</Text></View>
                <View style={styles.kvRow}><Text style={styles.bodyMuted}>Branch</Text><Text style={styles.detailVal}>{[record.branch?.locality, record.branch?.city].filter(Boolean).join(', ') || '—'}</Text></View>
                <View style={styles.kvRow}><Text style={styles.bodyMuted}>Stylist</Text><Text style={styles.detailVal}>{record.stylist?.display_name || '—'}</Text></View>
                <View style={styles.kvRow}><Text style={styles.bodyMuted}>Appointment</Text><Text style={styles.detailVal}>{dateLabel}</Text></View>
              </View>
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Services</Text>
                {record.items.map((item) => (
                  <View key={item.id} style={styles.kvRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.detailVal}>{item.service_name_snapshot}</Text>
                      <Text style={styles.bodyMuted}>{item.duration_minutes} min · Qty {item.quantity}</Text>
                    </View>
                    <Text style={styles.detailVal}>{money(item.unit_price_minor * item.quantity, item.currency || record.currency)}</Text>
                  </View>
                ))}
                <View style={styles.divider} />
                <View style={styles.kvRow}><Text style={styles.bodyMuted}>Subtotal</Text><Text style={styles.detailVal}>{money(record.subtotal_minor, record.currency)}</Text></View>
                {record.discount_minor > 0 ? <View style={styles.kvRow}><Text style={styles.bodyMuted}>Discount</Text><Text style={styles.detailVal}>−{money(record.discount_minor, record.currency)}</Text></View> : null}
                {record.tax_minor > 0 ? <View style={styles.kvRow}><Text style={styles.bodyMuted}>Tax</Text><Text style={styles.detailVal}>{money(record.tax_minor, record.currency)}</Text></View> : null}
                <View style={styles.divider} />
                <View style={styles.kvRow}><Text style={styles.totalLabel}>Total</Text><Text style={styles.totalValue}>{money(record.total_minor, record.currency)}</Text></View>
              </View>
              <View style={styles.notice}>
                <MaterialIcons name="info-outline" size={20} color={colors.darkPrimary} />
                <Text style={styles.bodyMuted}>This is a booking summary, not a GST tax invoice. The verified invoice number, salon GSTIN, tax split and downloadable PDF are not available from the current backend yet.</Text>
              </View>
            </>
          ) : null}
          <Pressable onPress={() => navigation.navigate('Bookings')} style={styles.doneBtn}><Text style={styles.doneBtnText}>Back to bookings</Text></Pressable>
        </ScrollView>
      </View>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: spacing.gutterMd, paddingBottom: 12, backgroundColor: 'rgba(18, 15, 14, 0.95)', borderBottomWidth: 1, borderBottomColor: 'rgba(59, 52, 48, 0.6)' },
  iconBtn: { width: 38, height: 38, borderRadius: radii.md, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...typography.titleMd, fontFamily: fonts.bold, color: colors.darkOnSurface },
  headerSub: { ...typography.bodySm, color: colors.darkOnSurfaceVariant },
  scrollContent: { paddingHorizontal: spacing.gutterMd, paddingTop: spacing.gutterMd, gap: spacing.gutterMd },
  card: { padding: 16, borderRadius: radii.lg, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant, gap: 13 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: { width: 36, height: 36, borderRadius: radii.md, backgroundColor: colors.darkOnSurface, alignItems: 'center', justifyContent: 'center' },
  brandTitle: { ...typography.titleMd, fontFamily: fonts.bold, color: colors.darkOnSurface },
  heroCaption: { ...typography.bodySm, color: colors.darkOnSurfaceVariant },
  heroTotal: { fontFamily: fonts.monoMedium, fontSize: 26, color: colors.darkOnSurface },
  cardTitle: { ...typography.titleMd, fontFamily: fonts.bold, color: colors.darkOnSurface },
  bodyMuted: { ...typography.bodySm, color: colors.darkOnSurfaceVariant, lineHeight: 20 },
  kvRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  detailVal: { ...typography.bodySm, color: colors.darkOnSurface, textAlign: 'right', flexShrink: 1 },
  divider: { height: 1, backgroundColor: colors.darkOutlineVariant },
  totalLabel: { ...typography.labelMd, fontFamily: fonts.bold, color: colors.darkOnSurface },
  totalValue: { fontFamily: fonts.monoMedium, fontSize: 17, color: colors.darkTertiary },
  notice: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: radii.md, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant },
  doneBtn: { minHeight: 48, borderRadius: radii.md, backgroundColor: colors.darkOnSurface, alignItems: 'center', justifyContent: 'center' },
  doneBtnText: { ...typography.labelLg, fontFamily: fonts.bold, color: colors.darkSurfaceContainerLowest },
  error: { ...typography.bodySm, color: colors.darkError, textAlign: 'center' },
});
