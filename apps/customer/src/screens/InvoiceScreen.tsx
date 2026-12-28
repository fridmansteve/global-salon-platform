import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { useAppState } from '../context/AppStateContext';
import { BOOKING_SERVICES } from '../data/bookingData';
import { INVOICES_MAP } from '../data/finalScreensData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Invoice'>;

function formatRupees(n: number): string {
  return `₹${n.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function InvoiceScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { booking, bookingSubtotal, profile } = useAppState();
  const [downloaded, setDownloaded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const key = route.params?.bookingId && INVOICES_MAP[route.params.bookingId]
    ? route.params.bookingId
    : '836412';

  const data = useMemo(() => {
    const base = { ...INVOICES_MAP[key] };
    if (key === '849201' && bookingSubtotal > 0) {
      const glow = Math.min(300, Math.round(bookingSubtotal * 0.2));
      const afterGlow = bookingSubtotal - glow;
      const payNow = afterGlow - Math.round(afterGlow * 0.1);
      const totalDiscount = bookingSubtotal - payNow;
      const taxable = payNow / 1.18;
      const halfGst = (payNow - taxable) / 2;
      const selected = BOOKING_SERVICES.filter((s) =>
        booking.selectedServiceIds.includes(s.id)
      );
      base.total = formatRupees(payNow);
      base.subtotal = formatRupees(bookingSubtotal);
      base.discount = `-${formatRupees(totalDiscount)}`;
      base.taxable = formatRupees(taxable);
      base.cgst = formatRupees(halfGst);
      base.sgst = formatRupees(halfGst);
      base.stylist = booking.stylistName;
      base.appt = `${booking.dateLabel} · ${booking.timeSlot}`;
      if (selected.length > 0) {
        base.items = selected.map((s) => ({
          name: s.shortName,
          meta: `1 × ${s.mins} min · Selected Service`,
          price: formatRupees(s.price),
        }));
      }
    }
    return base;
  }, [booking, bookingSubtotal, key]);

  const showToast = (message: string) => {
    setToast(message);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Kora Tax Invoice ${data.invNo} (${data.bookingId}) — ${data.salonName}. Total Paid: ${data.total}`,
      });
    } catch {
      showToast('Invoice link copied to share');
    }
  };

  const handleDownload = () => {
    setDownloaded(true);
    showToast(`PDF Invoice ${data.invNo} ready to save`);
  };

  return (
    <GlowBackground variant="home">
      <View style={styles.root}>
        {/* Top Contextual Header */}
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(spacing.gutterMd, insets.top + 8) },
          ]}
        >
          <View style={styles.headerLeft}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityLabel="Back to booking summary"
              style={styles.iconBtn}
            >
              <MaterialIcons name="arrow-back" size={18} color={colors.darkOnSurface} />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                Tax Invoice
              </Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                {data.invNo}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={handleShare}
            accessibilityLabel="Share invoice"
            style={styles.iconBtn}
          >
            <MaterialIcons name="share" size={18} color={colors.darkOnSurface} />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 112 + Math.max(0, insets.bottom) },
          ]}
        >
          {/* Editorial Receipt Summary */}
          <View style={styles.card}>
            <View style={styles.brandRow}>
              <View style={styles.brandLeft}>
                <View style={styles.kBadge}>
                  <Text style={styles.kBadgeText}>K</Text>
                </View>
                <Text style={styles.brandTitle}>Kora Salon</Text>
              </View>
              <View style={styles.paidPill}>
                <MaterialIcons name="check-circle" size={13} color={colors.darkTertiary} />
                <Text style={styles.paidPillText}>PAID</Text>
              </View>
            </View>

            <View style={styles.heroAmountBlock}>
              <Text style={styles.heroCaption}>Total Amount Paid (Incl. GST)</Text>
              <Text style={styles.heroTotal}>{data.total}</Text>
              <Text style={styles.heroMeta}>{data.paidMeta}</Text>
            </View>

            <View style={styles.metaGrid}>
              <View style={{ flex: 1 }}>
                <Text style={styles.metaLabel}>Invoice No.</Text>
                <Text style={styles.metaMono}>{data.invNo}</Text>
              </View>
              <View style={{ flex: 1, alignItems: 'flex-end' }}>
                <Text style={styles.metaLabel}>Booking ID</Text>
                <Text style={styles.metaMono}>{data.bookingId}</Text>
              </View>
            </View>
          </View>

          {/* Billed To & Salon Details */}
          <View style={styles.card}>
            <View style={styles.billedRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.sectionMicro}>BILLED TO</Text>
                <Text style={styles.billedName}>{profile.name || 'Steve'}</Text>
                <Text style={styles.bodyMuted}>+91 98450 12345 · Indiranagar</Text>
              </View>
              <View style={styles.taxTag}>
                <Text style={styles.taxTagText}>Tax Invoice</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={{ gap: 3 }}>
              <Text style={styles.sectionMicro}>SERVICE PROVIDER</Text>
              <Text style={styles.billedName}>{data.salonName}</Text>
              <Text style={styles.bodyMuted}>{data.salonAddress}</Text>
              <Text style={styles.gstinText}>{data.salonGstin}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.metaGrid}>
              <View style={{ flex: 1 }}>
                <Text style={styles.metaLabel}>Stylist</Text>
                <Text style={styles.detailVal}>{data.stylist}</Text>
              </View>
              <View style={{ flex: 1, alignItems: 'flex-end' }}>
                <Text style={styles.metaLabel}>Appointment</Text>
                <Text style={styles.detailVal}>{data.appt}</Text>
              </View>
            </View>
          </View>

          {/* Itemized Charges & Tax Breakdown */}
          <View style={styles.card}>
            <View style={styles.brandRow}>
              <Text style={styles.cardTitle}>Services & Tax Breakdown</Text>
              <View style={styles.gstBadge}>
                <Text style={styles.gstBadgeText}>18% GST</Text>
              </View>
            </View>

            <View style={{ gap: 10 }}>
              {data.items.map((item, idx) => (
                <View key={`${item.name}-${idx}`} style={styles.lineItemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemMeta}>{item.meta}</Text>
                  </View>
                  <Text style={styles.itemPrice}>{item.price}</Text>
                </View>
              ))}
            </View>

            <View style={styles.divider} />

            <View style={{ gap: 8 }}>
              <View style={styles.kvRow}>
                <Text style={styles.bodyMuted}>Item Subtotal</Text>
                <Text style={styles.kvMono}>{data.subtotal}</Text>
              </View>
              <View style={styles.kvRow}>
                <Text style={styles.kvTealLabel}>{data.discountLabel}</Text>
                <Text style={styles.kvTealMono}>{data.discount}</Text>
              </View>
              <View style={[styles.kvRow, styles.softDivider]}>
                <Text style={styles.bodyMuted}>Taxable Value (Excl. GST)</Text>
                <Text style={styles.kvMono}>{data.taxable}</Text>
              </View>
              <View style={styles.kvRow}>
                <Text style={styles.bodyMuted}>CGST @ 9%</Text>
                <Text style={styles.kvMono}>{data.cgst}</Text>
              </View>
              <View style={styles.kvRow}>
                <Text style={styles.bodyMuted}>SGST @ 9%</Text>
                <Text style={styles.kvMono}>{data.sgst}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.kvRow}>
              <Text style={styles.totalLabel}>Total Paid</Text>
              <Text style={styles.totalValue}>{data.total}</Text>
            </View>

            <View style={styles.upiBox}>
              <Text style={styles.metaLabel}>UPI Transaction Ref</Text>
              <Text style={styles.upiVal}>{data.upiRef}</Text>
            </View>
          </View>
        </ScrollView>

        {/* Toast Feedback */}
        {toast && (
          <View
            style={[
              styles.toast,
              { bottom: 86 + Math.max(0, insets.bottom) },
            ]}
          >
            <Text style={styles.toastText}>{toast}</Text>
            <Pressable onPress={() => setToast(null)} hitSlop={8}>
              <MaterialIcons
                name="close"
                size={18}
                color={colors.darkSurfaceContainerLowest}
              />
            </Pressable>
          </View>
        )}

        {/* Sticky Bottom Action Bar */}
        <View
          style={[
            styles.bottomOuter,
            { paddingBottom: Math.max(10, insets.bottom + 6) },
          ]}
        >
          <View style={styles.bottomBar}>
            <Pressable
              onPress={() => navigation.navigate('Bookings')}
              style={styles.doneBtn}
            >
              <Text style={styles.doneBtnText}>Done</Text>
            </Pressable>
            <Pressable onPress={handleDownload} style={styles.downloadBtn}>
              <MaterialIcons
                name={downloaded ? 'check-circle' : 'picture-as-pdf'}
                size={18}
                color={colors.darkSurfaceContainerLowest}
              />
              <Text style={styles.downloadBtnText}>
                {downloaded ? 'PDF Saved' : 'Download PDF'}
              </Text>
            </Pressable>
          </View>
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
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: spacing.gutterMd,
    paddingBottom: 12,
    backgroundColor: 'rgba(18, 15, 14, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.6)',
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  headerSub: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurfaceVariant,
  },
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  card: {
    padding: 16,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 14,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  kBadge: {
    width: 28,
    height: 28,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.darkSurfaceContainerLowest,
  },
  brandTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  paidPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  paidPillText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkTertiary,
  },
  heroAmountBlock: { gap: 2 },
  heroCaption: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
  },
  heroTotal: {
    fontFamily: fonts.monoMedium,
    fontSize: 26,
    lineHeight: 34,
    color: colors.darkOnSurface,
  },
  heroMeta: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
    marginTop: 2,
  },
  metaGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.darkOutlineVariant,
  },
  metaLabel: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurfaceVariant,
  },
  metaMono: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurface,
    marginTop: 2,
  },
  billedRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  sectionMicro: {
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.darkOnSurfaceVariant,
  },
  billedName: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
    marginTop: 2,
  },
  bodyMuted: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
  },
  taxTag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  taxTagText: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOnSurface,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(59, 52, 48, 0.7)',
  },
  softDivider: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 52, 48, 0.4)',
  },
  gstinText: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
    marginTop: 2,
  },
  detailVal: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurface,
    marginTop: 2,
  },
  cardTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  gstBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  gstBadgeText: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    color: colors.darkOnSurfaceVariant,
  },
  lineItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  itemName: {
    ...typography.bodyMd,
    fontFamily: fonts.medium,
    color: colors.darkOnSurface,
  },
  itemMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 1,
  },
  itemPrice: {
    fontFamily: fonts.monoMedium,
    fontSize: 14,
    color: colors.darkOnSurface,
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
  kvTealLabel: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkTertiary,
  },
  kvTealMono: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkTertiary,
  },
  totalLabel: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  totalValue: {
    fontFamily: fonts.monoMedium,
    fontSize: 18,
    color: colors.darkTertiary,
  },
  upiBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  upiVal: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurface,
  },
  toast: {
    position: 'absolute',
    left: spacing.gutterMd,
    right: spacing.gutterMd,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkOnSurface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    zIndex: 50,
  },
  toastText: {
    flex: 1,
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkSurfaceContainerLowest,
  },
  bottomOuter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  doneBtn: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  doneBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  downloadBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  downloadBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
});
