import React, { useState } from 'react';
import {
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
import { useAppState } from '../context/AppStateContext';
import {
  INITIAL_CARDS,
  INITIAL_UPI_IDS,
  type SavedCardItem,
  type SavedUpiItem,
} from '../data/accountData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentMethods'>;

export function PaymentMethodsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { walletAdded, walletBonus, addWalletMoney } = useAppState();
  const [upiList, setUpiList] = useState<SavedUpiItem[]>(INITIAL_UPI_IDS);
  const [cards, setCards] = useState<SavedCardItem[]>(INITIAL_CARDS);
  const [topUpDone, setTopUpDone] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newUpi, setNewUpi] = useState('');

  const setDefaultUpi = (id: string) => {
    setUpiList((prev) => prev.map((u) => ({ ...u, isDefault: u.id === id })));
    setCards((prev) => prev.map((c) => ({ ...c, isDefault: false })));
  };

  const setDefaultCard = (id: string) => {
    setCards((prev) => prev.map((c) => ({ ...c, isDefault: c.id === id })));
    setUpiList((prev) => prev.map((u) => ({ ...u, isDefault: false })));
  };

  const handleAddUpi = () => {
    const clean = newUpi.trim();
    if (!clean) return;
    setUpiList((prev) => [
      ...prev,
      { id: `upi-${Date.now()}`, label: 'Custom UPI', handle: clean, isDefault: false },
    ]);
    setNewUpi('');
    setAddModalOpen(false);
  };

  const handleTopUp = () => {
    if (topUpDone) return;
    addWalletMoney(500);
    setTopUpDone(true);
  };

  const balance = (walletAdded + walletBonus).toFixed(2);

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
            <Text style={styles.headerTitle}>Payment Methods</Text>
          </View>
          <Pressable onPress={() => setAddModalOpen(true)} style={styles.addBtn}>
            <Text style={styles.addBtnText}>+ Add</Text>
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 32 + Math.max(0, insets.bottom) },
          ]}
        >
          {/* Kora Wallet Banner */}
          <Pressable
            onPress={() => navigation.navigate('KoraWallet')}
            style={styles.walletCard}
          >
            <View style={styles.walletLeft}>
              <View style={styles.walletIconBox}>
                <MaterialIcons
                  name="account-balance-wallet"
                  size={20}
                  color={colors.darkPrimary}
                />
              </View>
              <View>
                <Text style={styles.walletLabel}>KORA WALLET</Text>
                <Text style={styles.walletVal}>₹{balance}</Text>
              </View>
            </View>

            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                handleTopUp();
              }}
              style={[styles.topUpBtn, topUpDone && styles.topUpBtnDone]}
            >
              <Text style={[styles.topUpText, topUpDone && styles.topUpTextDone]}>
                {topUpDone ? '₹500 Added ✓' : 'Top Up'}
              </Text>
            </Pressable>
          </Pressable>

          {/* Saved UPI IDs */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>SAVED UPI IDS</Text>
            {upiList.map((u) => (
              <View
                key={u.id}
                style={[styles.methodCard, u.isDefault && styles.methodCardActive]}
              >
                <View style={styles.methodLeft}>
                  <View style={styles.methodIconBox}>
                    <MaterialIcons name="qr-code-2" size={20} color={colors.darkOnSurface} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.methodNameRow}>
                      <Text style={styles.methodName} numberOfLines={1}>
                        {u.label}
                      </Text>
                      {u.isDefault && (
                        <View style={styles.defaultPill}>
                          <Text style={styles.defaultPillText}>Default</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.methodSub} numberOfLines={1}>
                      {u.handle}
                    </Text>
                  </View>
                </View>

                {u.isDefault ? (
                  <MaterialIcons name="check-circle" size={20} color={colors.darkPrimary} />
                ) : (
                  <Pressable onPress={() => setDefaultUpi(u.id)} style={styles.setDefBtn}>
                    <Text style={styles.setDefText}>Set Default</Text>
                  </Pressable>
                )}
              </View>
            ))}
          </View>

          {/* Saved Cards */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>SAVED CARDS</Text>
            {cards.map((c) => (
              <View
                key={c.id}
                style={[styles.methodCard, c.isDefault && styles.methodCardActive]}
              >
                <View style={styles.methodLeft}>
                  <View style={styles.methodIconBox}>
                    <MaterialIcons name="credit-card" size={20} color={colors.darkOnSurface} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.methodName} numberOfLines={1}>
                      {c.label}
                    </Text>
                    <Text style={styles.methodSub}>{c.meta}</Text>
                  </View>
                </View>

                {c.isDefault ? (
                  <MaterialIcons name="check-circle" size={20} color={colors.darkPrimary} />
                ) : (
                  <Pressable onPress={() => setDefaultCard(c.id)} style={styles.setDefBtn}>
                    <Text style={styles.setDefText}>Set Default</Text>
                  </Pressable>
                )}
              </View>
            ))}
          </View>

          {/* Security Note */}
          <View style={styles.securityBox}>
            <MaterialIcons name="verified-user" size={20} color={colors.darkTertiary} />
            <Text style={styles.securityText}>
              256-bit encrypted & RBI-compliant tokenized payments.
            </Text>
          </View>
        </ScrollView>

        {/* Add UPI Modal */}
        <Modal
          visible={addModalOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setAddModalOpen(false)}
        >
          <View style={styles.modalOverlay}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setAddModalOpen(false)} />
            <View style={styles.modalSheet}>
              <View style={styles.modalHead}>
                <Text style={styles.modalTitle}>Add UPI ID</Text>
                <Pressable onPress={() => setAddModalOpen(false)} style={styles.modalClose}>
                  <MaterialIcons name="close" size={18} color={colors.darkOnSurface} />
                </Pressable>
              </View>

              <View style={{ gap: 6 }}>
                <Text style={styles.modalLabel}>UPI ID</Text>
                <TextInput
                  value={newUpi}
                  onChangeText={setNewUpi}
                  placeholder="e.g. steve@icici"
                  placeholderTextColor={colors.darkOnSurfaceVariant}
                  autoCapitalize="none"
                  style={styles.modalInput}
                />
              </View>

              <Pressable onPress={handleAddUpi} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>Save UPI ID</Text>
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
    paddingBottom: 14,
    backgroundColor: 'rgba(18, 15, 14, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.6)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
    ...typography.headlineMd,
    color: colors.darkOnSurface,
  },
  addBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  addBtnText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.darkSurfaceContainerLowest,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
    gap: 18,
  },
  walletCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.4)',
  },
  walletLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  walletIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: 'rgba(228, 153, 125, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletLabel: {
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 0.7,
    color: colors.darkOnSurfaceVariant,
  },
  walletVal: {
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.darkOnSurface,
  },
  topUpBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  topUpBtnDone: {
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  topUpText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.darkSurfaceContainerLowest,
  },
  topUpTextDone: { color: colors.darkTertiary },
  section: { gap: 10 },
  sectionLabel: {
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 0.9,
    color: colors.darkOnSurfaceVariant,
  },
  methodCard: {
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
  methodCardActive: {
    backgroundColor: colors.darkSurfaceContainer,
    borderColor: 'rgba(228, 153, 125, 0.5)',
  },
  methodLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  methodIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  methodName: { fontFamily: fonts.bold, fontSize: 15, color: colors.darkOnSurface },
  defaultPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  defaultPillText: { fontFamily: fonts.bold, fontSize: 10, color: colors.darkTertiary },
  methodSub: { fontFamily: fonts.monoMedium, fontSize: 12, color: colors.darkOnSurfaceVariant, marginTop: 2 },
  setDefBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  setDefText: { fontFamily: fonts.bold, fontSize: 11, color: colors.darkOnSurface },
  securityBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  securityText: {
    flex: 1,
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 15, 14, 0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.gutterMd,
  },
  modalSheet: {
    width: '100%',
    maxWidth: 340,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    padding: 20,
    gap: 14,
  },
  modalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { ...typography.titleLg, color: colors.darkOnSurface },
  modalClose: {
    width: 32,
    height: 32,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalLabel: { ...typography.labelMd, color: colors.darkOnSurfaceVariant },
  modalInput: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    color: colors.darkOnSurface,
    fontFamily: fonts.monoMedium,
    fontSize: 13,
  },
  saveBtn: {
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
  },
  saveBtnText: { ...typography.labelLg, color: colors.darkSurfaceContainerLowest },
});
