import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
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
import { PartnerOnboardHeader } from '../components/PartnerOnboardHeader';
import { useAppState } from '../context/AppStateContext';
import { runBankPennyDropApi } from '../lib/koraApi';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PartnerOnboardBank'>;

export function PartnerOnboardBankScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    partnerOnboarding,
    updatePartnerOnboarding,
    submitPartnerApplication,
  } = useAppState();
  const [verifying, setVerifying] = useState(false);
  const [pennyError, setPennyError] = useState<string | null>(null);

  const last4 =
    partnerOnboarding.bankAccountNumber.trim().slice(-4) || '2841';
  const accountMismatch =
    partnerOnboarding.bankConfirmAccount.length > 0 &&
    partnerOnboarding.bankAccountNumber !== partnerOnboarding.bankConfirmAccount;

  const handleRunPennyDrop = async () => {
    if (verifying) return;
    if (accountMismatch) {
      setPennyError('Account numbers do not match');
      return;
    }
    setPennyError(null);
    setVerifying(true);
    try {
      const res = await runBankPennyDropApi({
        accountNumber: partnerOnboarding.bankAccountNumber,
        ifscCode: partnerOnboarding.bankIfsc,
        beneficiaryName: partnerOnboarding.bankHolderName,
      });
      if (!res.ok) {
        setPennyError(res.error);
        return;
      }
      updatePartnerOnboarding({
        pennyDropVerified: true,
        pennyDropUtr: res.utr,
      });
    } catch (err) {
      setPennyError(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setVerifying(false);
    }
  };

  const handleSubmitApplication = () => {
    submitPartnerApplication();
    navigation.navigate('PartnerOnboardStatus');
  };

  return (
    <GlowBackground>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.flex}>
          <PartnerOnboardHeader
            title="Bank & Payouts"
            subtitle="₹1 Penny-Drop Verification"
            badgeText="6 / 7"
            progressPercent={85.7}
            onBack={() => navigation.goBack()}
            backAccessibilityLabel="Back to Step 5"
          />

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: 108 + Math.max(0, insets.bottom) },
            ]}
          >
            {/* Settlement Bank Account Card */}
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.cardTitle}>Settlement Bank Account</Text>
                {partnerOnboarding.pennyDropVerified && (
                  <View style={styles.verifiedBadge}>
                    <MaterialIcons
                      name="verified"
                      size={13}
                      color={colors.darkTertiary}
                    />
                    <Text style={styles.verifiedBadgeText}>₹1 Verified</Text>
                  </View>
                )}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Account Holder Name</Text>
                <TextInput
                  value={partnerOnboarding.bankHolderName}
                  onChangeText={(bankHolderName) =>
                    updatePartnerOnboarding({ bankHolderName })
                  }
                  placeholder="Business / Owner Legal Name"
                  placeholderTextColor={colors.darkOutline}
                  style={styles.textInput}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Bank Account Number</Text>
                <TextInput
                  value={partnerOnboarding.bankAccountNumber}
                  onChangeText={(bankAccountNumber) =>
                    updatePartnerOnboarding({
                      bankAccountNumber,
                      pennyDropVerified: false,
                    })
                  }
                  keyboardType="number-pad"
                  placeholder="Enter account number"
                  placeholderTextColor={colors.darkOutline}
                  style={styles.monoInput}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Confirm Account Number</Text>
                <TextInput
                  value={partnerOnboarding.bankConfirmAccount}
                  onChangeText={(bankConfirmAccount) =>
                    updatePartnerOnboarding({ bankConfirmAccount })
                  }
                  keyboardType="number-pad"
                  placeholder="Re-enter account number"
                  placeholderTextColor={colors.darkOutline}
                  style={[
                    styles.monoInput,
                    accountMismatch && styles.monoInputError,
                  ]}
                />
                {accountMismatch && (
                  <Text style={styles.mismatchText}>
                    Account numbers do not match
                  </Text>
                )}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>IFSC Code</Text>
                <TextInput
                  value={partnerOnboarding.bankIfsc}
                  onChangeText={(val) =>
                    updatePartnerOnboarding({ bankIfsc: val.toUpperCase() })
                  }
                  autoCapitalize="characters"
                  placeholder="IFSC Code"
                  placeholderTextColor={colors.darkOutline}
                  style={styles.monoInput}
                />
              </View>

              <View style={styles.branchRow}>
                <MaterialIcons
                  name="account-balance"
                  size={18}
                  color={colors.darkPrimary}
                />
                <Text style={styles.branchText}>
                  HDFC Bank · Indiranagar 100ft Rd Branch
                </Text>
              </View>
            </View>

            {/* Verify with ₹1.00 Deposit */}
            <View style={styles.card}>
              <View style={styles.pennyTop}>
                <View style={styles.pennyIconBox}>
                  <MaterialIcons
                    name="account-balance"
                    size={20}
                    color={colors.darkPrimary}
                  />
                </View>
                <View style={styles.pennyBody}>
                  <Text style={styles.cardTitle}>Verify with ₹1.00 Deposit</Text>
                  <Text style={styles.cardSub}>
                    We will send ₹1.00 to your bank account right now to confirm payout routing works.
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={() => {
                  void handleRunPennyDrop();
                }}
                disabled={verifying}
                style={[
                  styles.pennyBtn,
                  partnerOnboarding.pennyDropVerified && styles.pennyBtnVerified,
                ]}
              >
                <MaterialIcons
                  name={
                    verifying
                      ? 'sync'
                      : partnerOnboarding.pennyDropVerified
                      ? 'verified'
                      : 'bolt'
                  }
                  size={18}
                  color={
                    partnerOnboarding.pennyDropVerified
                      ? colors.darkTertiary
                      : colors.darkSurfaceContainerLowest
                  }
                />
                <Text
                  style={[
                    styles.pennyBtnText,
                    partnerOnboarding.pennyDropVerified &&
                      styles.pennyBtnTextVerified,
                  ]}
                >
                  {verifying
                    ? `Sending ₹1.00 to •••• ${last4}...`
                    : partnerOnboarding.pennyDropVerified
                    ? 'Account Verified'
                    : 'Send ₹1 to Verify Account'}
                </Text>
              </Pressable>

              {pennyError ? (
                <Text style={styles.mismatchText}>{pennyError}</Text>
              ) : null}

              {partnerOnboarding.pennyDropVerified && (
                <View style={styles.utrCard}>
                  <MaterialIcons
                    name="check-circle"
                    size={20}
                    color={colors.darkTertiary}
                  />
                  <View style={styles.utrBody}>
                    <Text style={styles.utrTitle}>
                      ₹1.00 Credited Successfully
                    </Text>
                    <Text style={styles.utrCode}>
                      UTR: {partnerOnboarding.pennyDropUtr}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          </ScrollView>

          <View
            style={[
              styles.footer,
              { paddingBottom: Math.max(12, insets.bottom + 8) },
            ]}
          >
            <Pressable
              onPress={handleSubmitApplication}
              style={styles.ctaBtn}
            >
              <Text style={styles.ctaText}>Submit Partner Application</Text>
              <MaterialIcons
                name="arrow-forward"
                size={18}
                color={colors.darkSurfaceContainerLowest}
              />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: spacing.gutterLg,
  },
  card: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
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
  cardTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  cardSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.3)',
  },
  verifiedBadgeText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkTertiary,
  },
  fieldGroup: { gap: 4 },
  fieldLabel: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurfaceVariant,
  },
  textInput: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  monoInput: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.monoMd,
    color: colors.darkOnSurface,
  },
  monoInputError: {
    borderColor: colors.darkError,
  },
  mismatchText: {
    ...typography.bodySm,
    color: colors.darkError,
  },
  branchRow: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  branchText: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  pennyTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  pennyIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: 'rgba(228, 153, 125, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pennyBody: { flex: 1, gap: 4 },
  pennyBtn: {
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  pennyBtnVerified: {
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.4)',
  },
  pennyBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
  pennyBtnTextVerified: {
    color: colors.darkTertiary,
  },
  utrCard: {
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: 'rgba(140, 211, 204, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.4)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  utrBody: { flex: 1, gap: 2 },
  utrTitle: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  utrCode: {
    ...typography.monoMd,
    color: colors.darkOnSurfaceVariant,
  },
  footer: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: 12,
    backgroundColor: 'rgba(18, 15, 14, 0.95)',
    borderTopWidth: 1,
    borderTopColor: colors.darkOutlineVariant,
  },
  ctaBtn: {
    paddingVertical: 14,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: {
    ...typography.labelLg,
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
});
