import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { PartnerOnboardHeader } from '../components/PartnerOnboardHeader';
import { useAppState } from '../context/AppStateContext';
import { PARTNER_TERMS_ITEMS } from '../data/partnerOnboardingData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'OwnerOnboarding' | 'PartnerOnboardTerms'>;

export function PartnerOnboardTermsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { partnerOnboarding, updatePartnerOnboarding } = useAppState();
  const [showWarning, setShowWarning] = useState(false);

  const bothChecked = partnerOnboarding.termsAccepted && partnerOnboarding.authorizedOwner;

  const handleToggleTerms = () => {
    const next = !partnerOnboarding.termsAccepted;
    updatePartnerOnboarding({ termsAccepted: next });
    if (next && partnerOnboarding.authorizedOwner) setShowWarning(false);
  };

  const handleToggleAuthorized = () => {
    const next = !partnerOnboarding.authorizedOwner;
    updatePartnerOnboarding({ authorizedOwner: next });
    if (partnerOnboarding.termsAccepted && next) setShowWarning(false);
  };

  const handleProceed = () => {
    if (!bothChecked) {
      setShowWarning(true);
      return;
    }
    navigation.navigate('PartnerOnboardType');
  };

  return (
    <GlowBackground>
      <View style={styles.root}>
        <PartnerOnboardHeader
          title="Partner Agreement"
          subtitle="Before You Start Onboarding"
          badgeText="T&C"
          progressPercent={8}
          onBack={() => navigation.goBack()}
          backAccessibilityLabel="Back to Profile"
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 108 + Math.max(0, insets.bottom) },
          ]}
        >
          {/* Intro Hero Card */}
          <View style={styles.heroCard}>
            <View style={styles.heroIconBox}>
              <MaterialIcons name="verified-user" size={22} color={colors.darkPrimary} />
            </View>
            <View style={styles.heroText}>
              <Text style={styles.heroTitle}>Kora Salon Partner Terms</Text>
              <Text style={styles.heroBody}>
                Review and accept our partner standards before registering your salon, KYC, and payout bank account.
              </Text>
            </View>
          </View>

          {/* Key Terms Breakdown */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>KEY PARTNER TERMS</Text>
            <View style={styles.termsCard}>
              {PARTNER_TERMS_ITEMS.map((item, idx) => {
                const iconColor =
                  item.accent === 'tertiary'
                    ? colors.darkTertiary
                    : item.accent === 'primary'
                    ? colors.darkPrimary
                    : colors.darkOnSurface;
                return (
                  <React.Fragment key={item.title}>
                    {idx > 0 && <View style={styles.divider} />}
                    <View style={styles.termRow}>
                      <View style={styles.termIconBox}>
                        <MaterialIcons name={item.icon} size={18} color={iconColor} />
                      </View>
                      <View style={styles.termText}>
                        <Text style={styles.termTitle}>{item.title}</Text>
                        <Text style={styles.termBody}>{item.body}</Text>
                      </View>
                    </View>
                  </React.Fragment>
                );
              })}
            </View>
          </View>

          {/* Acceptance Checkboxes */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>CONFIRMATION</Text>

            <Pressable onPress={handleToggleTerms} style={styles.checkCard}>
              <View
                style={[
                  styles.checkbox,
                  partnerOnboarding.termsAccepted && styles.checkboxChecked,
                ]}
              >
                {partnerOnboarding.termsAccepted && (
                  <MaterialIcons
                    name="check"
                    size={14}
                    color={colors.darkSurfaceContainerLowest}
                  />
                )}
              </View>
              <Text style={styles.checkText}>
                I have read and accept the{' '}
                <Text style={styles.checkHighlight}>Kora Partner Terms &amp; Conditions</Text>, Commission Policy, and Privacy Policy.
              </Text>
            </Pressable>

            <Pressable onPress={handleToggleAuthorized} style={styles.checkCard}>
              <View
                style={[
                  styles.checkbox,
                  partnerOnboarding.authorizedOwner && styles.checkboxChecked,
                ]}
              >
                {partnerOnboarding.authorizedOwner && (
                  <MaterialIcons
                    name="check"
                    size={14}
                    color={colors.darkSurfaceContainerLowest}
                  />
                )}
              </View>
              <Text style={styles.checkText}>
                I confirm that I am the authorized owner or representative of this salon business.
              </Text>
            </Pressable>

            {showWarning && !bothChecked && (
              <Text style={styles.warningText}>
                Please check both boxes above to continue with partner onboarding.
              </Text>
            )}
          </View>
        </ScrollView>

        {/* Sticky Footer CTA */}
        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(12, insets.bottom + 8) },
          ]}
        >
          <Pressable
            onPress={handleProceed}
            style={[
              styles.ctaBtn,
              bothChecked ? styles.ctaEnabled : styles.ctaDisabled,
            ]}
          >
            <Text
              style={[
                styles.ctaText,
                bothChecked ? styles.ctaTextEnabled : styles.ctaTextDisabled,
              ]}
            >
              Accept &amp; Start Onboarding
            </Text>
            <MaterialIcons
              name={bothChecked ? 'arrow-forward' : 'lock'}
              size={18}
              color={
                bothChecked
                  ? colors.darkSurfaceContainerLowest
                  : colors.darkOnSurfaceVariant
              }
            />
          </Pressable>
        </View>
      </View>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: spacing.gutterLg,
  },
  heroCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  heroIconBox: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: 'rgba(228, 153, 125, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroText: { flex: 1, gap: 4 },
  heroTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  heroBody: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  section: { gap: 10 },
  sectionLabel: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    letterSpacing: 0.9,
    color: colors.darkOnSurfaceVariant,
  },
  termsCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 14,
  },
  termRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  termIconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  termText: { flex: 1, gap: 2 },
  termTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  termBody: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(59, 52, 48, 0.6)',
  },
  checkCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkbox: {
    marginTop: 2,
    width: 20,
    height: 20,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.darkPrimary,
    borderColor: colors.darkPrimary,
  },
  checkText: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkOnSurface,
  },
  checkHighlight: {
    fontFamily: fonts.bold,
    color: colors.darkPrimary,
  },
  warningText: {
    ...typography.bodySm,
    color: colors.darkError,
    paddingHorizontal: 4,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaDisabled: {
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  ctaEnabled: {
    backgroundColor: colors.darkOnSurface,
  },
  ctaText: {
    ...typography.labelLg,
    fontFamily: fonts.bold,
  },
  ctaTextDisabled: { color: colors.darkOnSurfaceVariant },
  ctaTextEnabled: { color: colors.darkSurfaceContainerLowest },
});
