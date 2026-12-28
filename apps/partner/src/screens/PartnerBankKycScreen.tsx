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
import { PartnerSubHeader } from '../components/PartnerSubHeader';
import { usePartnerState } from '../context/PartnerStateContext';
import type { PartnerStackParamList } from '../navigation/types';
import { colors, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<PartnerStackParamList, 'PartnerBankKyc'>;

export function PartnerBankKycScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    studioName,
    bankDisplay,
    ifscCode,
    autoTaxInvoices,
    toggleAutoTaxInvoices,
    updateSettlementBank,
  } = usePartnerState();

  const [modalOpen, setModalOpen] = useState(false);
  const [acctInput, setAcctInput] = useState('');
  const [ifscInput, setIfscInput] = useState('');

  const handleBankSave = () => {
    if (acctInput.trim().length < 6 || ifscInput.trim().length < 8) return;
    updateSettlementBank(acctInput, ifscInput);
    setAcctInput('');
    setIfscInput('');
    setModalOpen(false);
  };

  const hasLinkedBank = bankDisplay && bankDisplay !== 'Not linked';

  return (
    <GlowBackground variant="home">
      <PartnerSubHeader
        title="Bank & GSTIN"
        subtitle="Settlements & KYC"
        onBack={() => navigation.goBack()}
        rightBadge={{ label: hasLinkedBank ? 'KYC OK' : 'SETUP', tone: 'tertiary' }}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 48 + insets.bottom },
        ]}
      >
        {/* Verified Bank Account Card */}
        <View style={styles.card}>
          <View style={styles.bankTop}>
            <View style={styles.bankIdentity}>
              <View style={styles.iconBox}>
                <MaterialIcons name="account-balance" size={20} color={colors.darkTertiary} />
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {bankDisplay || 'No bank linked yet'}
                </Text>
                <Text style={styles.monoSub}>
                  {ifscCode ? `IFSC: ${ifscCode}` : 'Add IFSC for daily payouts'}
                </Text>
              </View>
            </View>
            <View style={styles.verifiedBadge}>
              <Text style={styles.verifiedText}>
                {hasLinkedBank ? '₹1 Verified' : 'Pending'}
              </Text>
            </View>
          </View>

          <View style={styles.innerBox}>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Beneficiary Name</Text>
              <Text style={styles.metaVal} numberOfLines={1}>
                {studioName}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Settlement Cycle</Text>
              <Text style={styles.metaPrimary}>T+1 Daily Auto</Text>
            </View>
          </View>

          <Pressable onPress={() => setModalOpen(true)} style={styles.changeBtn}>
            <Text style={styles.changeBtnText}>
              {hasLinkedBank ? 'Change Settlement Bank Account' : 'Link Settlement Bank Account'}
            </Text>
          </Pressable>
        </View>

        {/* Tax & GSTIN Details */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>TAX &amp; GSTIN REGISTRATION</Text>
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <View>
                <Text style={styles.metaLabel}>Studio Entity</Text>
                <Text style={styles.monoVal}>{studioName}</Text>
              </View>
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            </View>

            <View style={[styles.rowBetween, styles.borderTop]}>
              <View>
                <Text style={styles.metaLabel}>Tax Mode</Text>
                <Text style={styles.monoVal}>GST Compliant</Text>
              </View>
              <Text style={styles.metaLabel}>5% GST Slab</Text>
            </View>

            <View style={[styles.rowBetween, styles.borderTop]}>
              <View style={styles.infoCol}>
                <Text style={styles.cardTitle}>Auto-Generate Tax Invoices</Text>
                <Text style={styles.metaLabel}>Include GSTIN on customer receipts</Text>
              </View>
              <Pressable
                onPress={toggleAutoTaxInvoices}
                style={[
                  styles.smallToggle,
                  autoTaxInvoices ? styles.smallToggleOn : styles.smallToggleOff,
                ]}
              >
                <Text
                  style={[
                    styles.smallToggleText,
                    {
                      color: autoTaxInvoices
                        ? colors.darkTertiary
                        : colors.darkOnSurfaceVariant,
                    },
                  ]}
                >
                  {autoTaxInvoices ? 'On' : 'Off'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Verified KYC & Documents */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>VERIFIED KYC &amp; DOCUMENTS</Text>
          <View style={styles.docsCard}>
            <View style={styles.docRow}>
              <View style={styles.docLeft}>
                <MaterialIcons name="badge" size={20} color={colors.darkPrimary} />
                <View style={styles.infoCol}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    Owner Identity KYC
                  </Text>
                  <Text style={styles.monoSub}>Verified on onboarding</Text>
                </View>
              </View>
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            </View>

            <View style={[styles.docRow, styles.borderTop]}>
              <View style={styles.docLeft}>
                <MaterialIcons name="description" size={20} color={colors.darkPrimary} />
                <View style={styles.infoCol}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    Studio License &amp; Field Visit
                  </Text>
                  <Text style={styles.monoSub}>Approved by Kora Ops</Text>
                </View>
              </View>
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={modalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Settlement Account</Text>
              <Pressable onPress={() => setModalOpen(false)} style={styles.closeBtn}>
                <MaterialIcons name="close" size={18} color={colors.darkOnSurface} />
              </Pressable>
            </View>
            <Text style={styles.metaLabel}>
              We will send ₹1 via IMPS to verify your new account before switching payouts.
            </Text>
            <TextInput
              value={acctInput}
              onChangeText={setAcctInput}
              placeholder="Account Number"
              placeholderTextColor={colors.darkOnSurfaceVariant}
              keyboardType="number-pad"
              style={styles.input}
            />
            <TextInput
              value={ifscInput}
              onChangeText={setIfscInput}
              placeholder="IFSC Code (e.g., ICIC0000104)"
              placeholderTextColor={colors.darkOnSurfaceVariant}
              autoCapitalize="characters"
              style={styles.input}
            />
            <Pressable onPress={handleBankSave} style={styles.submitBtn}>
              <Text style={styles.submitBtnText}>Verify with ₹1 Deposit</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: spacing.gutterLg,
  },
  card: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 12,
  },
  bankTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bankIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCol: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  monoSub: {
    ...typography.monoMd,
    color: colors.darkOnSurfaceVariant,
  },
  monoVal: {
    ...typography.monoMd,
    color: colors.darkOnSurface,
  },
  verifiedBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  verifiedText: {
    ...typography.labelSm,
    color: colors.darkTertiary,
  },
  innerBox: {
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaLabel: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  metaVal: {
    ...typography.bodySm,
    color: colors.darkOnSurface,
  },
  metaPrimary: {
    ...typography.monoMd,
    color: colors.darkPrimary,
  },
  changeBtn: {
    width: '100%',
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
  },
  changeBtnText: {
    ...typography.labelMd,
    color: colors.darkOnSurface,
  },
  sectionBlock: {
    gap: 10,
  },
  sectionTitle: {
    ...typography.labelMd,
    letterSpacing: 0.8,
    color: colors.darkOnSurfaceVariant,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  borderTop: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 52, 48, 0.6)',
  },
  smallToggle: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  smallToggleOn: {
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  smallToggleOff: {
    backgroundColor: colors.darkSurfaceContainer,
    borderColor: colors.darkOutlineVariant,
  },
  smallToggleText: {
    ...typography.labelSm,
  },
  docsCard: {
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    overflow: 'hidden',
  },
  docRow: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  docLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 15, 14, 0.90)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: spacing.gutterMd,
  },
  modalCard: {
    width: '100%',
    maxWidth: 358,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    padding: 16,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    width: '100%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.monoMd,
    color: colors.darkOnSurface,
  },
  submitBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
  },
  submitBtnText: {
    ...typography.labelMd,
    color: colors.darkSurfaceContainerLowest,
  },
});
