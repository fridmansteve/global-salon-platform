import React, { useEffect, useState } from 'react';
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
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PartnerOnboardEmail'>;

export function PartnerOnboardEmailScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { partnerOnboarding, updatePartnerOnboarding } = useAppState();
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  const handleSendLink = () => {
    const clean = partnerOnboarding.ownerEmail.trim() || 'steve@ateliersalon.in';
    updatePartnerOnboarding({
      ownerEmail: clean,
      emailLinkSent: true,
      emailVerified: false,
    });
    setSecondsLeft(28);
  };

  const handleConfirmVerified = () => {
    updatePartnerOnboarding({
      emailLinkSent: false,
      emailVerified: true,
    });
    setSecondsLeft(0);
  };

  return (
    <GlowBackground>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.flex}>
          <PartnerOnboardHeader
            title="Owner Email"
            subtitle="Verify Business Contact"
            badgeText="4 / 7"
            progressPercent={57.1}
            onBack={() => navigation.goBack()}
            backAccessibilityLabel="Back to Step 3"
          />

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: 108 + Math.max(0, insets.bottom) },
            ]}
          >
            {/* Intro Card */}
            <View style={styles.cardRow}>
              <View style={styles.introIcon}>
                <MaterialIcons name="mark-email-read" size={20} color={colors.darkPrimary} />
              </View>
              <View style={styles.introBody}>
                <Text style={styles.cardTitle}>Verify Owner Email Address</Text>
                <Text style={styles.cardSub}>
                  Payout statements, GST invoices, and Partner App login alerts will be sent to this verified email.
                </Text>
              </View>
            </View>

            {/* Email Input & Send Link */}
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.sectionLabel}>OWNER EMAIL ADDRESS</Text>
                {partnerOnboarding.emailVerified && (
                  <View style={styles.verifiedBadge}>
                    <MaterialIcons name="verified" size={13} color={colors.darkTertiary} />
                    <Text style={styles.verifiedText}>Verified</Text>
                  </View>
                )}
              </View>

              <TextInput
                value={partnerOnboarding.ownerEmail}
                onChangeText={(ownerEmail) =>
                  updatePartnerOnboarding({
                    ownerEmail,
                    emailVerified: false,
                    emailLinkSent: false,
                  })
                }
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="owner@yoursalon.in"
                placeholderTextColor={colors.darkOutline}
                style={styles.emailInput}
              />

              <Pressable onPress={handleSendLink} style={styles.sendBtn}>
                <MaterialIcons
                  name={partnerOnboarding.emailVerified ? 'verified' : 'send'}
                  size={18}
                  color={colors.darkSurfaceContainerLowest}
                />
                <Text style={styles.sendBtnText}>
                  {partnerOnboarding.emailVerified
                    ? 'Email Verified'
                    : 'Send Verification Link'}
                </Text>
              </Pressable>
            </View>

            {/* Verification Link Sent Card */}
            {partnerOnboarding.emailLinkSent && !partnerOnboarding.emailVerified && (
              <View style={styles.linkSentCard}>
                <View style={styles.linkTop}>
                  <MaterialIcons name="forward-to-inbox" size={22} color={colors.darkPrimary} />
                  <View style={styles.linkBody}>
                    <Text style={styles.cardTitle}>Verification Link Sent</Text>
                    <Text style={styles.cardSub}>
                      Open the email sent to{' '}
                      <Text style={styles.emailHighlight}>
                        {partnerOnboarding.ownerEmail || 'steve@ateliersalon.in'}
                      </Text>{' '}
                      and tap the confirmation link.
                    </Text>
                  </View>
                </View>

                <View style={styles.linkFooter}>
                  <Text style={styles.timerText}>
                    {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : 'Ready to resend'}
                  </Text>
                  <Pressable onPress={handleConfirmVerified} style={styles.confirmBtn}>
                    <Text style={styles.confirmBtnText}>Confirm Link Clicked</Text>
                  </Pressable>
                </View>
              </View>
            )}

            {/* Email Verified Confirmation Card */}
            {partnerOnboarding.emailVerified && (
              <View style={styles.confirmedCard}>
                <View style={styles.confirmedIcon}>
                  <MaterialIcons name="check-circle" size={22} color={colors.darkTertiary} />
                </View>
                <View style={styles.confirmedTextWrap}>
                  <Text style={styles.cardTitle}>Owner Email Confirmed</Text>
                  <Text style={styles.cardSub} numberOfLines={1}>
                    Verified and linked to your partner profile.
                  </Text>
                </View>
              </View>
            )}
          </ScrollView>

          <View
            style={[
              styles.footer,
              { paddingBottom: Math.max(12, insets.bottom + 8) },
            ]}
          >
            <Pressable
              onPress={() => navigation.navigate('PartnerOnboardKyc')}
              style={styles.ctaBtn}
            >
              <Text style={styles.ctaText}>Continue to KYC &amp; GSTIN</Text>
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
  cardRow: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  introIcon: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: 'rgba(228, 153, 125, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  introBody: { flex: 1, gap: 4 },
  cardTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  cardSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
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
  sectionLabel: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    letterSpacing: 0.9,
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
  verifiedText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkTertiary,
  },
  emailInput: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodyLg,
    color: colors.darkOnSurface,
  },
  sendBtn: {
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sendBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
  linkSentCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.4)',
    gap: 12,
  },
  linkTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  linkBody: { flex: 1, gap: 4 },
  emailHighlight: {
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  linkFooter: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 52, 48, 0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  timerText: {
    ...typography.monoMd,
    color: colors.darkOnSurfaceVariant,
  },
  confirmBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.darkTertiary,
  },
  confirmBtnText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
  confirmedCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(140, 211, 204, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.4)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  confirmedIcon: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: 'rgba(140, 211, 204, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmedTextWrap: { flex: 1, gap: 2 },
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
