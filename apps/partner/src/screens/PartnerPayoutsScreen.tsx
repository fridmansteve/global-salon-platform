import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { PartnerBottomNav } from '../components/PartnerBottomNav';
import { usePartnerState } from '../context/PartnerStateContext';
import type { PartnerStackParamList } from '../navigation/types';
import { colors, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<PartnerStackParamList, 'PartnerPayouts'>;
type PeriodKey = 'today' | 'week' | 'month';

export function PartnerPayoutsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    bookings,
    bankDisplay,
    instantPayoutRequested,
    requestInstantPayout,
    settlements,
  } = usePartnerState();

  const [period, setPeriod] = useState<PeriodKey>('today');
  const [submittingPayout, setSubmittingPayout] = useState(false);

  const ledger = useMemo(() => {
    const valid = bookings.filter((b) => b.status !== 'cancelled');
    const onlinePaidGross = valid
      .filter((b) => b.paymentMode !== 'salon' && (b.rawPaymentStatus === 'paid' || b.status === 'completed'))
      .reduce((sum, b) => sum + (b.price || 0), 0);
    const totalGross = valid.reduce((sum, b) => sum + (b.price || 0), 0);
    const alreadyWithdrawn = settlements.reduce((sum, s) => sum + (s.amount || 0), 0);
    const fee = Math.round(onlinePaidGross * 0.12);
    const netSettlement = Math.max(0, onlinePaidGross - fee - alreadyWithdrawn);
    return {
      totalGross,
      onlinePaidGross,
      fee,
      netSettlement,
    };
  }, [bookings, settlements]);

  const shortBankName = bankDisplay.replace(' · ', ' ');

  const handleInstantWithdraw = async () => {
    if (submittingPayout || instantPayoutRequested || ledger.netSettlement <= 0) return;
    setSubmittingPayout(true);
    try {
      await requestInstantPayout(ledger.netSettlement);
    } finally {
      setSubmittingPayout(false);
    }
  };

  return (
    <GlowBackground variant="home">
      <View
        style={[
          styles.header,
          { paddingTop: Math.max(spacing.gutterLg, insets.top + 10) },
        ]}
      >
        <Text style={styles.headerTitle}>Earnings &amp; Payouts</Text>
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>T+1 Auto</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: 112 + insets.bottom },
        ]}
      >
        {/* Settlement Card */}
        <View style={styles.balanceCard}>
          <View style={styles.balanceTop}>
            <View style={styles.balanceLeft}>
              <Text style={styles.balanceLabel}>Ready for Settlement</Text>
              <Text style={styles.balanceAmount}>
                ₹{ledger.netSettlement.toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={styles.bankIconBox}>
              <MaterialIcons name="account-balance" size={20} color={colors.darkTertiary} />
            </View>
          </View>

          <Text style={styles.balanceSub}>
            Settling to <Text style={styles.balanceBankStrong}>{shortBankName}</Text>
          </Text>

          <Pressable
            onPress={() => {
              void handleInstantWithdraw();
            }}
            disabled={submittingPayout || instantPayoutRequested || ledger.netSettlement <= 0}
            style={[
              styles.withdrawBtn,
              instantPayoutRequested && styles.withdrawBtnSuccess,
              ledger.netSettlement <= 0 && { opacity: 0.45 },
            ]}
          >
            <Text
              style={[
                styles.withdrawBtnText,
                instantPayoutRequested && styles.withdrawBtnTextSuccess,
              ]}
            >
              {submittingPayout
                ? 'Requesting Payout...'
                : instantPayoutRequested
                ? 'Payout Requested'
                : ledger.netSettlement <= 0
                ? 'No Settled Balance Available'
                : 'Withdraw Instantly (Zero Fee)'}
            </Text>
          </Pressable>
        </View>

        {/* Period Breakdown */}
        <View style={styles.sectionBlock}>
          <View style={styles.periodBar}>
            {(
              [
                { key: 'today', label: 'Today' },
                { key: 'week', label: 'This Week' },
                { key: 'month', label: 'This Month' },
              ] as const
            ).map((item) => {
              const active = period === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => setPeriod(item.key)}
                  style={[styles.periodBtn, active && styles.periodBtnActive]}
                >
                  <Text
                    style={[
                      styles.periodText,
                      active ? styles.periodTextActive : styles.periodTextInactive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.breakdownCard}>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Gross Bookings</Text>
              <Text style={styles.breakdownMono}>
                ₹{ledger.totalGross.toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Kora Platform Fee (12% Online)</Text>
              <Text style={[styles.breakdownMono, { color: colors.darkPrimary }]}>
                - ₹{ledger.fee.toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={styles.breakdownNetRow}>
              <Text style={styles.breakdownNetLabel}>Net Online Earnings</Text>
              <Text style={styles.breakdownNetVal}>
                ₹{Math.max(0, ledger.onlinePaidGross - ledger.fee).toLocaleString('en-IN')}
              </Text>
            </View>
          </View>
        </View>

        {/* Recent Settlements */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeading}>RECENT SETTLEMENTS</Text>
          {settlements.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.breakdownLabel}>
                Requested payouts and automatic bank settlements will appear here.
              </Text>
            </View>
          ) : (
            <View style={styles.settlementList}>
              {settlements.map((item) => (
                <View key={item.id} style={styles.settlementRow}>
                  <View style={styles.settlementLeft}>
                    <Text style={styles.settlementTitle}>{item.label}</Text>
                    <Text style={styles.settlementUtr}>{item.utr}</Text>
                  </View>
                  <View style={styles.settlementRight}>
                    <Text style={styles.settlementAmt}>
                      ₹{item.amount.toLocaleString('en-IN')}
                    </Text>
                    <Text style={styles.settlementStatus}>{item.status}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <PartnerBottomNav
        active="PartnerPayouts"
        onNavigate={(tab) => navigation.navigate(tab)}
      />
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.gutterMd,
    paddingBottom: 10,
    backgroundColor: 'rgba(18, 15, 14, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerTitle: {
    ...typography.headlineMd,
    color: colors.darkOnSurface,
  },
  headerBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  headerBadgeText: {
    ...typography.monoMd,
    color: colors.darkTertiary,
  },
  content: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: spacing.gutterLg,
  },
  balanceCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.40)',
    gap: 12,
  },
  balanceTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  balanceLeft: { gap: 2 },
  balanceLabel: {
    ...typography.labelSm,
    color: colors.darkOnSurfaceVariant,
  },
  balanceAmount: {
    ...typography.headlineLg,
    color: colors.darkOnSurface,
  },
  bankIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.30)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  balanceBankStrong: {
    ...typography.labelSm,
    color: colors.darkOnSurface,
  },
  withdrawBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
  },
  withdrawBtnSuccess: {
    backgroundColor: colors.darkTertiary,
  },
  withdrawBtnText: {
    ...typography.labelMd,
    color: colors.darkSurfaceContainerLowest,
  },
  withdrawBtnTextSuccess: {
    color: colors.darkSurfaceContainerLowest,
  },
  sectionBlock: { gap: 10 },
  periodBar: {
    flexDirection: 'row',
    gap: 6,
    padding: 4,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  periodBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  periodBtnActive: {
    backgroundColor: colors.darkOnSurface,
  },
  periodText: {
    ...typography.labelSm,
  },
  periodTextActive: {
    color: colors.darkSurfaceContainerLowest,
  },
  periodTextInactive: {
    color: colors.darkOnSurfaceVariant,
  },
  breakdownCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 10,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  breakdownLabel: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  breakdownMono: {
    ...typography.monoMd,
    color: colors.darkOnSurface,
  },
  breakdownNetRow: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 52, 48, 0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  breakdownNetLabel: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  breakdownNetVal: {
    ...typography.titleMd,
    color: colors.darkTertiary,
  },
  sectionHeading: {
    ...typography.labelMd,
    letterSpacing: 0.8,
    color: colors.darkOnSurfaceVariant,
  },
  emptyCard: {
    padding: 16,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  settlementList: { gap: 8 },
  settlementRow: {
    padding: 14,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  settlementLeft: { flex: 1, minWidth: 0 },
  settlementTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  settlementUtr: {
    ...typography.monoMd,
    color: colors.darkOnSurfaceVariant,
  },
  settlementRight: {
    alignItems: 'flex-end',
  },
  settlementAmt: {
    ...typography.titleMd,
    color: colors.darkTertiary,
  },
  settlementStatus: {
    ...typography.labelSm,
    color: colors.darkTertiary,
  },
});
