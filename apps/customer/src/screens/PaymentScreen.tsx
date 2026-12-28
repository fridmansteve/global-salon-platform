import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { useAppState } from '../context/AppStateContext';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Payment'>;

export function PaymentScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { completeBookingCheckout } = useAppState();
  const [paying, setPaying] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const startCheckout = async () => {
    if (paying) return;
    setPaying(true);
    setPaymentError(null);
    try {
      const result = await completeBookingCheckout('online');
      if (!result.ok) {
        setPaymentError(result.error || 'Secure checkout could not be completed.');
        return;
      }
      navigation.replace('BookingConfirmation');
    } catch (error) {
      setPaymentError(error instanceof Error ? error.message : 'Secure checkout could not be completed.');
    } finally {
      setPaying(false);
    }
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
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityLabel="Back"
            style={styles.backBtn}
          >
            <MaterialIcons name="arrow-back" size={20} color={colors.darkOnSurface} />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Payment</Text>
            <Text style={styles.headerSub}>
              Step 5 of 5 · Secure payment
            </Text>
          </View>

          <View style={styles.lockBox}>
            <MaterialIcons name="lock" size={18} color={colors.darkTertiary} />
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 112 + Math.max(0, insets.bottom) },
          ]}
        >
          <View style={styles.securityCard}>
            <MaterialIcons name="verified-user" size={18} color={colors.darkTertiary} />
            <Text style={styles.securityText}>
              Your appointment is reserved only after the server verifies your Razorpay payment. Your check-in OTP and QR pass are issued after confirmation.
            </Text>
          </View>


        </ScrollView>

        <View style={[styles.footer, { paddingBottom: Math.max(14, insets.bottom + 8) }]}>
          <View style={styles.footerActions}>
            <Pressable
              onPress={() => { void startCheckout(); }}
              disabled={paying}
              style={[styles.payBtn, paying && { opacity: 0.65 }]}
            >
              <MaterialIcons name={paying ? 'sync' : 'lock'} size={16} color={colors.darkSurfaceContainerLowest} />
              <Text style={styles.payBtnText}>{paying ? 'Securing your booking…' : 'Pay securely with Razorpay'}</Text>
            </Pressable>
            {paymentError ? <Text style={{ ...typography.bodySm, color: colors.darkError }}>{paymentError}</Text> : null}
            <Pressable onPress={() => navigation.goBack()} style={styles.salonPayBtn}>
              <Text style={styles.salonPayBtnText}>Back to booking review</Text>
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
  lockBox: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    backgroundColor: 'rgba(140, 211, 204, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
    gap: 18,
  },
  groupSection: { gap: 8 },
  groupLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 1.1,
    color: colors.darkOutline,
  },
  groupCard: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  optionDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.darkOutlineVariant,
  },
  optionRowSelected: {
    backgroundColor: 'rgba(228, 153, 125, 0.06)',
  },
  optionIconBox: {
    width: 38,
    height: 38,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTitle: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  optionSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 1,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: radii.full,
    borderWidth: 2,
    borderColor: colors.darkOutline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: colors.darkPrimary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: radii.full,
    backgroundColor: colors.darkPrimary,
  },
  securityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    borderRadius: radii.lg,
    backgroundColor: '#172322',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.3)',
  },
  securityText: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    lineHeight: 18,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 12,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderTopWidth: 1,
    borderTopColor: colors.darkOutlineVariant,
  },
  payBtn: {
    height: 50,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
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
  holdBannerTimer: {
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
  expiredBannerText: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkError,
  },
  footerActions: {
    gap: 8,
  },
  salonPayBtn: {
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  salonPayBtnText: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  payBtnText: {
    ...typography.titleMd,
    color: colors.darkSurfaceContainerLowest,
  },
});
