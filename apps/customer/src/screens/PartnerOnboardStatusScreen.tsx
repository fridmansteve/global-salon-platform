import React, { useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { PartnerOnboardHeader } from '../components/PartnerOnboardHeader';
import { useAppState } from '../context/AppStateContext';
import {
  PARTNER_PHOTO_MAP,
  VISIT_DATE_OPTIONS,
  VISIT_TIME_SLOTS,
} from '../data/partnerOnboardingData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PartnerOnboardStatus'>;

export function PartnerOnboardStatusScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    partnerOnboarding,
    updatePartnerOnboarding,
    submitPartnerApplication,
    refreshPartnerApproval,
  } = useAppState();
  const [videoOpen, setVideoOpen] = useState(false);
  const [checking, setChecking] = useState(false);
  const [checkNote, setCheckNote] = useState<string | null>(null);

  // Ensure application is marked submitted when user arrives at Step 7
  useEffect(() => {
    if (partnerOnboarding.approvalStatus === 'not_submitted') {
      submitPartnerApplication();
    }
  }, [partnerOnboarding.approvalStatus, submitPartnerApplication]);

  // Automatically unlock PartnerApprovedScreen ONLY once backend admin approves
  useEffect(() => {
    if (partnerOnboarding.approvalStatus === 'approved') {
      navigation.replace('PartnerApproved');
    }
  }, [partnerOnboarding.approvalStatus, navigation]);

  const isApproved = partnerOnboarding.approvalStatus === 'approved';
  const isRejected = partnerOnboarding.approvalStatus === 'rejected';

  const handleConfirmVisit = () => {
    updatePartnerOnboarding({ visitConfirmed: true });
  };

  const handleCheckBackendStatus = async () => {
    if (checking) return;
    setChecking(true);
    setCheckNote('Checking Kora backend approval status...');
    try {
      const nextStatus = await refreshPartnerApproval();
      if (nextStatus === 'approved') {
        setCheckNote('Approved by backend team! Opening Partner Portal...');
        navigation.replace('PartnerApproved');
      } else if (nextStatus === 'rejected') {
        setCheckNote(
          'Action required from backend team. Schedule field visit or contact support.'
        );
      } else {
        setCheckNote(
          'Still under review by Kora backend team. Partner Approved unlocks automatically after approval.'
        );
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <GlowBackground variant="home">
      <View style={styles.flex}>
        <PartnerOnboardHeader
          title="Waiting for Approval"
          subtitle={partnerOnboarding.applicationCode}
          badgeText="7 / 7"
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
          {/* Status Overview Card */}
          <View style={styles.card}>
            <View
              style={[
                styles.statusBadge,
                isApproved && styles.statusBadgeTeal,
                isRejected && styles.statusBadgeError,
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  isApproved && styles.statusDotTeal,
                  isRejected && styles.statusDotError,
                ]}
              />
              <Text
                style={[
                  styles.statusBadgeText,
                  isApproved && styles.statusBadgeTextTeal,
                  isRejected && styles.statusBadgeTextError,
                ]}
              >
                {isApproved
                  ? 'Approved'
                  : isRejected
                  ? 'Action Required'
                  : 'Under Review'}
              </Text>
            </View>

            <Text style={styles.heroTitle}>
              {isApproved
                ? 'Partner Application Approved'
                : isRejected
                ? 'Verification Follow-up Needed'
                : 'Application Submitted'}
            </Text>
            <Text style={styles.cardSub}>
              {isApproved
                ? 'Our backend team verified your salon and unlocked your Partner portal.'
                : isRejected
                ? 'Our onboarding team requested updates during KYC review. Please confirm your field visit slot so a specialist can assist.'
                : 'Our onboarding team is verifying your salon details. Final approval typically takes 24–48 hours after field visit.'}
            </Text>

            <View style={styles.checklist}>
              <View style={styles.checkRow}>
                <MaterialIcons
                  name="check-circle"
                  size={18}
                  color={colors.darkTertiary}
                />
                <Text style={styles.checkText}>
                  Salon Profile, Photos &amp; Email Verified
                </Text>
              </View>
              <View style={styles.checkRow}>
                <MaterialIcons
                  name="check-circle"
                  size={18}
                  color={colors.darkTertiary}
                />
                <Text style={styles.checkText}>
                  KYC, GSTIN &amp; ₹1 Bank Verification Complete
                </Text>
              </View>
              <View style={styles.checkRow}>
                <MaterialIcons
                  name={
                    partnerOnboarding.visitConfirmed
                      ? 'check-circle'
                      : 'schedule'
                  }
                  size={18}
                  color={
                    partnerOnboarding.visitConfirmed
                      ? colors.darkTertiary
                      : colors.darkPrimary
                  }
                />
                <Text
                  style={[
                    styles.checkText,
                    {
                      color: partnerOnboarding.visitConfirmed
                        ? colors.darkTertiary
                        : colors.darkPrimary,
                    },
                  ]}
                >
                  {partnerOnboarding.visitConfirmed
                    ? `Field Visit: ${partnerOnboarding.visitDate} · ${partnerOnboarding.visitTime}`
                    : 'Field Visit: Select your preferred slot below'}
                </Text>
              </View>
            </View>
          </View>

          {/* Schedule Field Visit */}
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Schedule Field Visit</Text>
              {partnerOnboarding.visitConfirmed && (
                <View style={styles.confirmedPill}>
                  <Text style={styles.confirmedPillText}>Confirmed</Text>
                </View>
              )}
            </View>
            <Text style={styles.cardSub}>
              A Kora specialist will visit your salon for quick chair verification and studio setup.
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.dateScroll}
            >
              {VISIT_DATE_OPTIONS.map((dateStr) => {
                const active = partnerOnboarding.visitDate === dateStr;
                return (
                  <Pressable
                    key={dateStr}
                    onPress={() =>
                      updatePartnerOnboarding({
                        visitDate: dateStr,
                        visitConfirmed: false,
                      })
                    }
                    style={[
                      styles.datePill,
                      active && styles.datePillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.datePillText,
                        active && styles.datePillTextActive,
                      ]}
                    >
                      {dateStr}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.timeGrid}>
              {VISIT_TIME_SLOTS.map((slot) => {
                const active = partnerOnboarding.visitTime === slot.id;
                return (
                  <Pressable
                    key={slot.id}
                    onPress={() =>
                      updatePartnerOnboarding({
                        visitTime: slot.id,
                        visitConfirmed: false,
                      })
                    }
                    style={[
                      styles.timeBtn,
                      active && styles.timeBtnActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.timeText,
                        active && styles.timeTextActive,
                      ]}
                    >
                      {slot.short}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable onPress={handleConfirmVisit} style={styles.confirmBtn}>
              <Text style={styles.confirmBtnText}>
                {partnerOnboarding.visitConfirmed
                  ? `Slot Confirmed · ${partnerOnboarding.visitDate}`
                  : 'Confirm Field Visit Slot'}
              </Text>
            </Pressable>
          </View>

          {/* Partner Training Video */}
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Partner Training Video</Text>
              <Text style={styles.durationText}>04:20</Text>
            </View>

            <Pressable
              onPress={() => setVideoOpen(true)}
              style={styles.videoPosterBox}
            >
              <Image
                source={PARTNER_PHOTO_MAP[partnerOnboarding.photos.interiorKey]}
                style={styles.videoPosterImg}
              />
              <View style={styles.videoOverlay}>
                <View style={styles.playBox}>
                  <MaterialIcons
                    name="play-arrow"
                    size={28}
                    color={colors.darkSurfaceContainerLowest}
                  />
                </View>
              </View>
            </Pressable>

            <Text style={styles.cardSub}>
              Learn how to accept bookings, scan customer QR check-ins, and track instant payouts.
            </Text>

            <Pressable
              onPress={() => setVideoOpen(true)}
              style={styles.watchBtn}
            >
              <MaterialIcons
                name="ondemand-video"
                size={18}
                color={colors.darkOnSurface}
              />
              <Text style={styles.watchBtnText}>Watch Training Video</Text>
            </Pressable>
          </View>

          {/* Strict Backend Approval Gate Card */}
          <View
            style={[
              styles.gateCard,
              isApproved && styles.gateCardUnlocked,
            ]}
          >
            <View style={styles.gateHeader}>
              <MaterialIcons
                name={isApproved ? 'verified' : 'lock'}
                size={18}
                color={
                  isApproved ? colors.darkTertiary : colors.darkPrimary
                }
              />
              <Text style={styles.gateTitle}>
                {isApproved
                  ? 'Backend Team Approved'
                  : 'Partner Approved Screen Locked'}
              </Text>
            </View>
            <Text style={styles.cardSub}>
              {isApproved
                ? 'Your studio KYC and field review are approved by the Kora backend team.'
                : 'Partner Approved only unlocks after the Kora backend team reviews your field visit and approves your KYC application.'}
            </Text>

            {isApproved ? (
              <Pressable
                onPress={() => navigation.replace('PartnerApproved')}
                style={styles.unlockBtn}
              >
                <Text style={styles.unlockBtnText}>
                  Open Partner Approved Page
                </Text>
                <MaterialIcons
                  name="arrow-forward"
                  size={18}
                  color={colors.darkSurfaceContainerLowest}
                />
              </Pressable>
            ) : (
              <Pressable
                onPress={handleCheckBackendStatus}
                disabled={checking}
                style={styles.refreshBtn}
              >
                <MaterialIcons
                  name="refresh"
                  size={18}
                  color={colors.darkTertiary}
                />
                <Text style={styles.refreshBtnText}>
                  {checking
                    ? 'Checking Backend Status...'
                    : 'Check Backend Approval Status'}
                </Text>
              </Pressable>
            )}

            {checkNote && <Text style={styles.checkNote}>{checkNote}</Text>}
          </View>

          <Pressable
            onPress={() => navigation.navigate('Profile')}
            style={styles.backProfileBtn}
          >
            <Text style={styles.backProfileText}>Back to Customer Profile</Text>
          </Pressable>
        </ScrollView>

        {/* Training Video Modal */}
        <Modal
          visible={videoOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setVideoOpen(false)}
        >
          <View style={styles.modalOverlay}>
            <Pressable
              style={styles.modalBackdrop}
              onPress={() => setVideoOpen(false)}
            />
            <View style={styles.modalCard}>
              <View style={styles.rowBetween}>
                <Text style={styles.cardTitle}>Kora Partner Quickstart</Text>
                <Pressable
                  onPress={() => setVideoOpen(false)}
                  style={styles.modalClose}
                >
                  <MaterialIcons
                    name="close"
                    size={18}
                    color={colors.darkOnSurface}
                  />
                </Pressable>
              </View>
              <View style={styles.modalPlayer}>
                <MaterialIcons
                  name="play-circle-outline"
                  size={40}
                  color={colors.darkPrimary}
                />
                <Text style={styles.cardSub}>
                  Playing: Partner App Walkthrough (04:20)
                </Text>
              </View>
              <Pressable
                onPress={() => setVideoOpen(false)}
                style={styles.confirmBtn}
              >
                <Text style={styles.confirmBtnText}>Done Watching</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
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
  card: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(228, 153, 125, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.3)',
  },
  statusBadgeTeal: {
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderColor: 'rgba(140, 211, 204, 0.35)',
  },
  statusBadgeError: {
    backgroundColor: 'rgba(255, 180, 171, 0.15)',
    borderColor: 'rgba(255, 180, 171, 0.35)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: radii.sm,
    backgroundColor: colors.darkPrimary,
  },
  statusDotTeal: {
    backgroundColor: colors.darkTertiary,
  },
  statusDotError: {
    backgroundColor: colors.darkError,
  },
  statusBadgeText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkPrimary,
  },
  statusBadgeTextTeal: {
    color: colors.darkTertiary,
  },
  statusBadgeTextError: {
    color: colors.darkError,
  },
  heroTitle: {
    ...typography.titleLg,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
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
  checklist: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 52, 48, 0.6)',
    gap: 10,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkText: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkOnSurface,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  confirmedPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.3)',
  },
  confirmedPillText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkTertiary,
  },
  dateScroll: { gap: 8 },
  datePill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  datePillActive: {
    backgroundColor: colors.darkOnSurface,
    borderColor: colors.darkOnSurface,
  },
  datePillText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  datePillTextActive: {
    color: colors.darkSurfaceContainerLowest,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeBtn: {
    width: '48%',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
  },
  timeBtnActive: {
    borderWidth: 2,
    borderColor: colors.darkPrimary,
  },
  timeText: {
    ...typography.monoMd,
    color: colors.darkOnSurface,
  },
  timeTextActive: {
    color: colors.darkPrimary,
  },
  confirmBtn: {
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
  },
  confirmBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
  durationText: {
    ...typography.monoMd,
    color: colors.darkPrimary,
  },
  videoPosterBox: {
    height: 184,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  videoPosterImg: {
    width: '100%',
    height: '100%',
    opacity: 0.75,
  },
  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(18, 15, 14, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBox: {
    width: 56,
    height: 56,
    borderRadius: radii.lg,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  watchBtn: {
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  watchBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  gateCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 10,
  },
  gateCardUnlocked: {
    borderColor: 'rgba(140, 211, 204, 0.45)',
    backgroundColor: 'rgba(140, 211, 204, 0.08)',
  },
  gateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  gateTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  refreshBtn: {
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.35)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  refreshBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkTertiary,
  },
  unlockBtn: {
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkTertiary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  unlockBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
  checkNote: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    textAlign: 'center',
  },
  backProfileBtn: {
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
  },
  backProfileText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 15, 14, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.gutterMd,
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalCard: {
    width: '100%',
    maxWidth: 358,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    padding: 16,
    gap: 12,
  },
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
  modalPlayer: {
    height: 180,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
  },
});
