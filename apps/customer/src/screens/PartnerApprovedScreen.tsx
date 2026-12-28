import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { PartnerOnboardHeader } from '../components/PartnerOnboardHeader';
import { useAppState } from '../context/AppStateContext';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PartnerApproved'>;

export function PartnerApprovedScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { partnerOnboarding } = useAppState();
  const [downloadToast, setDownloadToast] = useState<string | null>(null);

  const isApproved = partnerOnboarding.approvalStatus === 'approved';

  // Strict guard: never permit accessing PartnerApproved unless backend admin approved
  useEffect(() => {
    if (!isApproved) {
      navigation.replace('PartnerOnboardStatus');
    }
  }, [isApproved, navigation]);

  if (!isApproved) {
    return (
      <GlowBackground variant="home">
        <View style={styles.lockedWrap}>
          <MaterialIcons name="lock" size={32} color={colors.darkPrimary} />
          <Text style={styles.lockedTitle}>Awaiting Backend Approval</Text>
          <Text style={styles.lockedSub}>
            Partner Approved unlocks once our backend team completes your field visit and KYC approval.
          </Text>
          <Pressable
            onPress={() => navigation.replace('PartnerOnboardStatus')}
            style={styles.lockedBtn}
          >
            <Text style={styles.lockedBtnText}>View Approval Status</Text>
          </Pressable>
        </View>
      </GlowBackground>
    );
  }

  const handleDownloadPress = (channel: string) => {
    setDownloadToast(
      `Preparing ${channel} link for Kora Partner App (private partner build)...`
    );
  };

  return (
    <GlowBackground variant="home">
      <View style={styles.flex}>
        <PartnerOnboardHeader
          title="Partner Approved"
          subtitle={partnerOnboarding.applicationCode}
          badgeText="LIVE"
          progressPercent={100}
          accent="tertiary"
          onBack={() => navigation.navigate('Profile')}
          backAccessibilityLabel="Back to Profile"
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 32 + Math.max(0, insets.bottom) },
          ]}
        >
          {/* Congratulations Hero Card */}
          <View style={styles.heroCard}>
            <View style={styles.heroIconBox}>
              <MaterialIcons
                name="celebration"
                size={34}
                color={colors.darkTertiary}
              />
            </View>
            <View style={styles.approvedPill}>
              <Text style={styles.approvedPillText}>Salon Approved</Text>
            </View>
            <Text style={styles.heroHeading}>Congratulations!</Text>
            <Text style={styles.heroBody}>
              <Text style={styles.heroSalon}>
                {partnerOnboarding.salonName || 'Atelier Hair Studio'}
              </Text>{' '}
              is officially verified by the Kora backend team and ready to accept bookings.
            </Text>
          </View>

          {/* Download Kora Partner App Card */}
          <View style={styles.card}>
            <View style={styles.downloadHead}>
              <View style={styles.downloadIconBox}>
                <MaterialIcons
                  name="smartphone"
                  size={24}
                  color={colors.darkPrimary}
                />
              </View>
              <View style={styles.downloadTextWrap}>
                <Text style={styles.cardTitle}>Download Kora Partner App</Text>
                <Text style={styles.cardSub}>
                  Manage queue, stylists, QR check-in OTP &amp; daily payouts
                </Text>
              </View>
            </View>

            <View style={styles.btnGrid}>
              <Pressable
                onPress={() => handleDownloadPress('Partner Android APK')}
                style={styles.primaryStoreBtn}
              >
                <MaterialIcons
                  name="get-app"
                  size={18}
                  color={colors.darkSurfaceContainerLowest}
                />
                <Text style={styles.primaryStoreText}>Partner APK</Text>
              </Pressable>

              <Pressable
                onPress={() => handleDownloadPress('iOS TestFlight')}
                style={styles.secondaryStoreBtn}
              >
                <MaterialIcons
                  name="phone-iphone"
                  size={18}
                  color={colors.darkOnSurface}
                />
                <Text style={styles.secondaryStoreText}>iOS Portal</Text>
              </Pressable>
            </View>

            {downloadToast && (
              <View style={styles.toastBox}>
                <Text style={styles.toastText}>{downloadToast}</Text>
              </View>
            )}
          </View>

          {/* What's Ready Checklist */}
          <View style={styles.card}>
            <Text style={styles.sectionHeader}>WHAT'S READY</Text>
            <View style={styles.checkRow}>
              <MaterialIcons
                name="check-circle"
                size={18}
                color={colors.darkTertiary}
              />
              <Text style={styles.checkText}>
                Live on Kora Discover &amp; Map
              </Text>
            </View>
            <View style={styles.checkRow}>
              <MaterialIcons
                name="check-circle"
                size={18}
                color={colors.darkTertiary}
              />
              <Text style={styles.checkText}>
                Instant T+1 Bank Settlement Enabled
              </Text>
            </View>
            <View style={styles.checkRow}>
              <MaterialIcons
                name="check-circle"
                size={18}
                color={colors.darkTertiary}
              />
              <Text style={styles.checkText}>
                Partner Dashboard &amp; QR Check-in Active
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => navigation.navigate('Profile')}
            style={styles.backBtn}
          >
            <Text style={styles.backBtnText}>Back to Customer Profile</Text>
          </Pressable>
        </ScrollView>
      </View>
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
  lockedWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.gutterLg,
    gap: 12,
  },
  lockedTitle: {
    ...typography.titleLg,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  lockedSub: {
    ...typography.bodyMd,
    color: colors.darkOnSurfaceVariant,
    textAlign: 'center',
  },
  lockedBtn: {
    marginTop: 8,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  lockedBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
  heroCard: {
    padding: spacing.gutterLg,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.4)',
    alignItems: 'center',
    gap: 12,
  },
  heroIconBox: {
    width: 64,
    height: 64,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  approvedPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.3)',
  },
  approvedPillText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkTertiary,
  },
  heroHeading: {
    ...typography.headlineLg,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  heroBody: {
    ...typography.bodyMd,
    color: colors.darkOnSurfaceVariant,
    textAlign: 'center',
  },
  heroSalon: {
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  card: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 12,
  },
  downloadHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  downloadIconBox: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: 'rgba(228, 153, 125, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadTextWrap: { flex: 1, gap: 2 },
  cardTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  cardSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  btnGrid: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 2,
  },
  primaryStoreBtn: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryStoreText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
  secondaryStoreBtn: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryStoreText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  toastBox: {
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: 'rgba(140, 211, 204, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.4)',
  },
  toastText: {
    ...typography.bodySm,
    color: colors.darkTertiary,
    textAlign: 'center',
  },
  sectionHeader: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    letterSpacing: 0.9,
    color: colors.darkOnSurfaceVariant,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkText: {
    ...typography.bodySm,
    color: colors.darkOnSurface,
  },
  backBtn: {
    paddingVertical: 14,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
  },
  backBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
});
