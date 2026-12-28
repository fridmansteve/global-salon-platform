import React, { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomNavDock, type DockTab } from '../components/BottomNavDock';
import { GlowBackground } from '../components/GlowBackground';
import { useAppState } from '../context/AppStateContext';
import { REFERRAL_GIFT_URI } from '../data/accountData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'KoraWallet'>;

type TxFilter = 'ALL' | 'CREDIT' | 'DEBIT';

const PRESET_AMOUNTS = [500, 1000, 2000];

export function KoraWalletScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    walletAdded,
    walletBonus,
    walletAutoApply,
    walletTransactions,
    addWalletMoney,
    redeemWalletVoucher,
    toggleWalletAutoApply,
  } = useAppState();

  const [filter, setFilter] = useState<TxFilter>('ALL');
  const [toast, setToast] = useState<string | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<number>(1000);
  const [customAmount, setCustomAmount] = useState('');
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [giftCode, setGiftCode] = useState('');

  const totalBalance = walletAdded + walletBonus;

  const filteredTx = useMemo(() => {
    if (filter === 'ALL') return walletTransactions;
    return walletTransactions.filter((t) => t.type === filter);
  }, [filter, walletTransactions]);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  const handleConfirmAdd = () => {
    const parsed = parseInt(customAmount.trim(), 10);
    const amount = !Number.isNaN(parsed) && parsed > 0 ? parsed : selectedPreset;
    addWalletMoney(amount);
    setCustomAmount('');
    setAddModalOpen(false);
    showToast(`₹${amount.toLocaleString('en-IN')} added to Kora Cash.`);
  };

  const handleRedeemGift = () => {
    const code = giftCode.trim().toUpperCase();
    if (!code) return;
    redeemWalletVoucher(code);
    setGiftCode('');
    setGiftModalOpen(false);
    showToast(`Voucher ${code} redeemed! ₹250 bonus added.`);
  };

  const handleTab = (tab: DockTab) => {
    if (tab === 'Profile') {
      navigation.navigate('Profile');
    } else {
      navigation.navigate(tab);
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
          <View style={styles.headerLeft}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityLabel="Back to Profile"
              style={styles.backBtn}
            >
              <MaterialIcons name="arrow-back" size={18} color={colors.darkOnSurface} />
            </Pressable>
            <Text style={styles.headerTitle}>Kora Wallet</Text>
          </View>
          <Pressable
            onPress={() => navigation.navigate('HelpSupport')}
            style={styles.helpPill}
          >
            <MaterialIcons name="help-outline" size={14} color={colors.darkOnSurfaceVariant} />
            <Text style={styles.helpPillText}>Help</Text>
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 112 + Math.max(0, insets.bottom) },
          ]}
        >
          {toast && (
            <View style={styles.toast}>
              <View style={styles.toastLeft}>
                <MaterialIcons name="check-circle" size={16} color={colors.darkTertiary} />
                <Text style={styles.toastText}>{toast}</Text>
              </View>
              <Pressable onPress={() => setToast(null)}>
                <MaterialIcons name="close" size={16} color={colors.darkOnSurfaceVariant} />
              </Pressable>
            </View>
          )}

          {/* Balance Hero Card */}
          <LinearGradient
            colors={['#2E221D', '#211B18', '#1B1715']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <View style={styles.heroTop}>
              <View>
                <Text style={styles.heroLabel}>AVAILABLE BALANCE</Text>
                <Text style={styles.heroBalance}>
                  ₹{totalBalance.toLocaleString('en-IN')}
                </Text>
              </View>
              <View style={styles.activeBadge}>
                <View style={styles.activeDot} />
                <Text style={styles.activeBadgeText}>ACTIVE</Text>
              </View>
            </View>

            <View style={styles.breakdownRow}>
              <View style={styles.breakdownBox}>
                <Text style={styles.breakdownTitle}>Kora Cash (Added)</Text>
                <Text style={styles.breakdownVal}>
                  ₹{walletAdded.toLocaleString('en-IN')}
                </Text>
                <Text style={styles.breakdownHint}>Never expires</Text>
              </View>
              <View style={styles.breakdownBox}>
                <Text style={styles.breakdownTitle}>Referral & Bonus</Text>
                <Text style={[styles.breakdownVal, { color: colors.darkPrimary }]}>
                  ₹{walletBonus.toLocaleString('en-IN')}
                </Text>
                <Text style={styles.breakdownHint}>Valid 90 days</Text>
              </View>
            </View>

            <View style={styles.heroActions}>
              <Pressable
                onPress={() => setAddModalOpen(true)}
                style={styles.addMoneyBtn}
              >
                <MaterialIcons name="add" size={18} color={colors.darkOnPrimary} />
                <Text style={styles.addMoneyText}>Add Money</Text>
              </Pressable>
              <Pressable
                onPress={() => setGiftModalOpen(true)}
                style={styles.redeemBtn}
              >
                <MaterialIcons name="card-giftcard" size={16} color={colors.darkOnSurface} />
                <Text style={styles.redeemText}>Redeem Gift</Text>
              </Pressable>
            </View>
          </LinearGradient>

          {/* Auto-apply Toggle */}
          <View style={styles.autoCard}>
            <View style={styles.autoLeft}>
              <View style={styles.autoIconBox}>
                <MaterialIcons name="bolt" size={18} color={colors.darkTertiary} />
              </View>
              <View style={styles.autoTextWrap}>
                <Text style={styles.autoTitle}>Auto-apply at checkout</Text>
                <Text style={styles.autoSub}>
                  Automatically use wallet balance before UPI or cards
                </Text>
              </View>
            </View>
            <Switch
              value={walletAutoApply}
              onValueChange={() => {
                toggleWalletAutoApply();
                showToast(
                  !walletAutoApply
                    ? 'Auto-apply enabled for future checkouts.'
                    : 'Auto-apply paused at checkout.'
                );
              }}
              trackColor={{
                false: colors.darkSurfaceContainerHighest,
                true: colors.darkTertiary,
              }}
              thumbColor={colors.darkOnSurface}
            />
          </View>

          {/* Refer & Earn Promo Card */}
          <Pressable
            onPress={() => navigation.navigate('ReferEarn')}
            style={styles.referCard}
          >
            <Image source={REFERRAL_GIFT_URI} style={styles.referImg} />
            <View style={styles.referBody}>
              <Text style={styles.referTag}>BONUS CREDITS</Text>
              <Text style={styles.referTitle}>Earn ₹250 per friend</Text>
              <Text style={styles.referSub}>
                Share your invite code and grow your Kora balance
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={22} color={colors.darkPrimary} />
          </Pressable>

          {/* Transactions Section */}
          <View style={styles.txSection}>
            <View style={styles.txHeader}>
              <Text style={styles.sectionLabel}>TRANSACTIONS</Text>
              <View style={styles.filterRow}>
                {(['ALL', 'CREDIT', 'DEBIT'] as TxFilter[]).map((key) => {
                  const active = filter === key;
                  const label =
                    key === 'ALL' ? 'All' : key === 'CREDIT' ? 'Credits' : 'Debits';
                  return (
                    <Pressable
                      key={key}
                      onPress={() => setFilter(key)}
                      style={[styles.filterChip, active && styles.filterChipActive]}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          active && styles.filterChipTextActive,
                        ]}
                      >
                        {label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.txList}>
              {filteredTx.map((tx) => {
                const isCredit = tx.type === 'CREDIT';
                return (
                  <View key={tx.id} style={styles.txCard}>
                    <View
                      style={[
                        styles.txIconBox,
                        isCredit ? styles.txIconCredit : styles.txIconDebit,
                      ]}
                    >
                      <MaterialIcons
                        name={isCredit ? 'south-west' : 'north-east'}
                        size={16}
                        color={isCredit ? colors.darkTertiary : colors.darkPrimary}
                      />
                    </View>
                    <View style={styles.txBody}>
                      <Text style={styles.txTitle} numberOfLines={1}>
                        {tx.title}
                      </Text>
                      <View style={styles.txMetaRow}>
                        <Text style={styles.txDate}>{tx.date}</Text>
                        <View style={styles.txTag}>
                          <Text style={styles.txTagText}>{tx.tag}</Text>
                        </View>
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.txAmount,
                        isCredit ? styles.txCreditText : styles.txDebitText,
                      ]}
                    >
                      {isCredit ? '+' : '-'}₹{tx.amount}
                    </Text>
                  </View>
                );
              })}

              {filteredTx.length === 0 && (
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyText}>No transactions match this filter.</Text>
                </View>
              )}
            </View>
          </View>

          {/* About Kora Wallet */}
          <View style={styles.aboutCard}>
            <View style={styles.aboutHeader}>
              <MaterialIcons name="info-outline" size={16} color={colors.darkPrimary} />
              <Text style={styles.aboutTitle}>About Kora Wallet</Text>
            </View>
            <Text style={styles.aboutBody}>
              Added Kora Cash never expires and can be combined with eligible salon offers.
              Instant refunds from cancelled appointments are credited back to your wallet
              with zero processing delay.
            </Text>
          </View>
        </ScrollView>

        {/* Add Money Modal */}
        <Modal
          visible={addModalOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setAddModalOpen(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalSheet}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add Money to Wallet</Text>
                <Pressable onPress={() => setAddModalOpen(false)}>
                  <MaterialIcons name="close" size={20} color={colors.darkOnSurfaceVariant} />
                </Pressable>
              </View>

              <Text style={styles.modalSub}>Choose an amount or enter custom value</Text>

              <View style={styles.presetRow}>
                {PRESET_AMOUNTS.map((amt) => {
                  const active = selectedPreset === amt && !customAmount.trim();
                  return (
                    <Pressable
                      key={amt}
                      onPress={() => {
                        setSelectedPreset(amt);
                        setCustomAmount('');
                      }}
                      style={[styles.presetBtn, active && styles.presetBtnActive]}
                    >
                      <Text
                        style={[
                          styles.presetText,
                          active && styles.presetTextActive,
                        ]}
                      >
                        ₹{amt.toLocaleString('en-IN')}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <TextInput
                value={customAmount}
                onChangeText={setCustomAmount}
                keyboardType="number-pad"
                placeholder="Or enter custom amount (₹)"
                placeholderTextColor={colors.darkOutline}
                style={styles.modalInput}
              />

              <Pressable onPress={handleConfirmAdd} style={styles.modalCta}>
                <Text style={styles.modalCtaText}>Add to Kora Cash</Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        {/* Redeem Gift Voucher Modal */}
        <Modal
          visible={giftModalOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setGiftModalOpen(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalSheet}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Redeem Gift Voucher</Text>
                <Pressable onPress={() => setGiftModalOpen(false)}>
                  <MaterialIcons name="close" size={20} color={colors.darkOnSurfaceVariant} />
                </Pressable>
              </View>

              <Text style={styles.modalSub}>
                Enter your Kora gift code to add ₹250 bonus credits instantly
              </Text>

              <TextInput
                value={giftCode}
                onChangeText={(v) => setGiftCode(v.toUpperCase())}
                autoCapitalize="characters"
                placeholder="e.g. KORAGIFT250"
                placeholderTextColor={colors.darkOutline}
                style={[styles.modalInput, styles.monoInput]}
              />

              <Pressable
                onPress={handleRedeemGift}
                disabled={!giftCode.trim()}
                style={[
                  styles.modalCta,
                  !giftCode.trim() && { opacity: 0.45 },
                ]}
              >
                <Text style={styles.modalCtaText}>Redeem Voucher</Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        <BottomNavDock activeTab="Profile" onSelect={handleTab} />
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
    paddingHorizontal: spacing.gutterMd,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59,52,48,0.6)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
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
    ...typography.titleLg,
    color: colors.darkOnSurface,
  },
  helpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  helpPillText: {
    ...typography.labelMd,
    color: colors.darkOnSurfaceVariant,
  },
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: 14,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(27,105,99,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(140,211,204,0.38)',
  },
  toastLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  toastText: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkOnSurface,
    fontFamily: fonts.medium,
  },
  heroCard: {
    padding: 18,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: 'rgba(228,153,125,0.28)',
    gap: 16,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    letterSpacing: 1.3,
    color: colors.darkOnSurfaceVariant,
  },
  heroBalance: {
    fontFamily: fonts.bold,
    fontSize: 34,
    lineHeight: 40,
    color: colors.darkOnSurface,
    marginTop: 4,
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.full,
    backgroundColor: 'rgba(27,105,99,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(140,211,204,0.35)',
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.darkTertiary,
  },
  activeBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 0.8,
    color: colors.darkTertiary,
  },
  breakdownRow: {
    flexDirection: 'row',
    gap: 10,
  },
  breakdownBox: {
    flex: 1,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(18,15,14,0.55)',
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 3,
  },
  breakdownTitle: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
  },
  breakdownVal: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.darkOnSurface,
  },
  breakdownHint: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.darkOutline,
  },
  heroActions: {
    flexDirection: 'row',
    gap: 10,
  },
  addMoneyBtn: {
    flex: 1,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: colors.darkPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  addMoneyText: {
    ...typography.labelLg,
    color: colors.darkOnPrimary,
    fontFamily: fonts.bold,
  },
  redeemBtn: {
    flex: 1,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainerHigh,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  redeemText: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  autoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 14,
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  autoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  autoIconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: 'rgba(27,105,99,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  autoTextWrap: { flex: 1 },
  autoTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
    fontSize: 15,
  },
  autoSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 1,
  },
  referCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: 'rgba(228,153,125,0.28)',
  },
  referImg: {
    width: 60,
    height: 60,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerHigh,
  },
  referBody: { flex: 1, gap: 2 },
  referTag: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.darkPrimary,
  },
  referTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
    fontSize: 15,
  },
  referSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  txSection: { gap: 12 },
  txHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: colors.darkOnSurfaceVariant,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  filterChipActive: {
    backgroundColor: 'rgba(228,153,125,0.16)',
    borderColor: colors.darkPrimary,
  },
  filterChipText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
  },
  filterChipTextActive: {
    color: colors.darkPrimary,
    fontFamily: fonts.semiBold,
  },
  txList: { gap: 10 },
  txCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  txIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txIconCredit: {
    backgroundColor: 'rgba(27,105,99,0.22)',
  },
  txIconDebit: {
    backgroundColor: 'rgba(228,153,125,0.16)',
  },
  txBody: { flex: 1, gap: 4 },
  txTitle: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  txMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  txDate: {
    ...typography.bodySm,
    color: colors.darkOutline,
  },
  txTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainerHigh,
  },
  txTagText: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.darkOnSurfaceVariant,
  },
  txAmount: {
    fontFamily: fonts.bold,
    fontSize: 15,
  },
  txCreditText: {
    color: colors.darkTertiary,
  },
  txDebitText: {
    color: colors.darkOnSurface,
  },
  emptyBox: {
    padding: 20,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.bodyMd,
    color: colors.darkOnSurfaceVariant,
  },
  aboutCard: {
    padding: 14,
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 6,
  },
  aboutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  aboutTitle: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  aboutBody: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    lineHeight: 18,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(9,8,8,0.78)',
    justifyContent: 'center',
    paddingHorizontal: spacing.gutterMd,
  },
  modalSheet: {
    padding: 18,
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    ...typography.titleLg,
    color: colors.darkOnSurface,
  },
  modalSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
  },
  presetBtn: {
    flex: 1,
    height: 42,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetBtnActive: {
    backgroundColor: 'rgba(228,153,125,0.16)',
    borderColor: colors.darkPrimary,
  },
  presetText: {
    ...typography.labelLg,
    color: colors.darkOnSurfaceVariant,
  },
  presetTextActive: {
    color: colors.darkPrimary,
  },
  modalInput: {
    height: 46,
    paddingHorizontal: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  monoInput: {
    fontFamily: fonts.monoMedium,
    letterSpacing: 1.5,
  },
  modalCta: {
    height: 46,
    borderRadius: radii.full,
    backgroundColor: colors.darkPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCtaText: {
    ...typography.labelLg,
    color: colors.darkOnPrimary,
    fontFamily: fonts.bold,
  },
});
