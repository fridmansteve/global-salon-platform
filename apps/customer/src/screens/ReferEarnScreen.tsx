import React, { useMemo, useState } from 'react';
import {
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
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
import {
  INITIAL_REFERRALS,
  REFERRAL_GIFT_URI,
  REFERRAL_HERO_URI,
  type ReferralItem,
} from '../data/accountData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'ReferEarn'>;

const INVITE_CODE = 'KORA-STEVE25';
const SHARE_MESSAGE =
  'Join me on Kora — Curated Salons & Beauty! Use my invite code KORA-STEVE25 to get ₹250 off your first salon visit.';

const TERMS_POINTS = [
  'Referral rewards apply only to new Kora accounts completing their first paid salon appointment.',
  'Minimum booking value of ₹499 is required to unlock the ₹250 bonus on both accounts.',
  'Rewards are credited to Kora Wallet within 24 hours of OTP-verified service completion.',
  'Bonus credits remain valid for 90 days and can be clubbed with eligible salon offers.',
  'Milestone spa perks and VIP priority passes unlock automatically after verified referrals.',
];

export function ReferEarnScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [referrals, setReferrals] = useState<ReferralItem[]>(INITIAL_REFERRALS);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [inviteInput, setInviteInput] = useState('');
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  const completedCount = useMemo(
    () => referrals.filter((r) => r.status === 'COMPLETED').length,
    [referrals]
  );

  const earnedTotal = useMemo(
    () =>
      referrals
        .filter((r) => r.status === 'COMPLETED')
        .reduce((sum, r) => sum + r.reward, 0),
    [referrals]
  );

  const progressPct = Math.min(100, (completedCount / 5) * 100);

  const handleCopy = () => {
    setCopied(true);
    setToast(`Invite code ${INVITE_CODE} copied!`);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsApp = async () => {
    const url = `https://wa.me/?text=${encodeURIComponent(SHARE_MESSAGE)}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        setToast('WhatsApp invite message prepared to share.');
      }
    } catch {
      setToast('WhatsApp invite message prepared to share.');
    }
  };

  const handleNativeShare = async () => {
    try {
      await Share.share({ message: SHARE_MESSAGE });
    } catch {
      setShareModalOpen(false);
    }
  };

  const handleDirectInvite = () => {
    const val = inviteInput.trim();
    if (!val) return;
    setReferrals((prev) => [
      {
        id: `ref-${Date.now()}`,
        name: val,
        status: 'PENDING',
        reward: 250,
        date: 'Invited just now · Awaiting first visit',
      },
      ...prev,
    ]);
    setInviteInput('');
    setToast(`Direct invite sent to ${val}!`);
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
            <Text style={styles.headerTitle}>Refer & Earn</Text>
          </View>
          <Pressable
            onPress={() => navigation.navigate('KoraWallet')}
            style={styles.earnedPill}
          >
            <MaterialIcons
              name="account-balance-wallet"
              size={14}
              color={colors.darkPrimary}
            />
            <Text style={styles.earnedPillText}>₹{earnedTotal}</Text>
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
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

          {/* Hero Banner */}
          <View style={styles.heroWrap}>
            <Image source={REFERRAL_HERO_URI} style={styles.heroImage} />
            <LinearGradient
              colors={['rgba(18,15,14,0.96)', 'rgba(18,15,14,0.78)', 'rgba(18,15,14,0.22)']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.heroOverlay}
            >
              <View style={styles.seasonBadge}>
                <Text style={styles.seasonBadgeText}>LIMITED SEASON BONUS</Text>
              </View>
              <Text style={styles.heroTitle}>{'Give ₹250,\nGet ₹250'}</Text>
              <Text style={styles.heroSub}>
                Every friend who completes their first Kora visit unlocks instant wallet
                credits for both of you.
              </Text>
            </LinearGradient>
          </View>

          {/* Invite Code Card */}
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>YOUR INVITE CODE</Text>
            <View style={styles.codeBox}>
              <Text style={styles.codeText}>{INVITE_CODE}</Text>
              <Pressable onPress={handleCopy} style={styles.copyBtn}>
                <MaterialIcons
                  name={copied ? 'check' : 'content-copy'}
                  size={15}
                  color={copied ? colors.darkOnTertiary : colors.darkPrimary}
                />
                <Text
                  style={[
                    styles.copyBtnText,
                    copied && { color: colors.darkOnTertiary },
                  ]}
                >
                  {copied ? 'Copied' : 'Copy'}
                </Text>
              </Pressable>
            </View>

            <View style={styles.shareRow}>
              <Pressable
                onPress={() => setShareModalOpen(true)}
                style={styles.shareLinkBtn}
              >
                <MaterialIcons name="share" size={16} color={colors.darkOnSurface} />
                <Text style={styles.shareLinkText}>Share Link</Text>
              </Pressable>
              <Pressable onPress={handleWhatsApp} style={styles.whatsappBtn}>
                <MaterialIcons name="chat" size={16} color={colors.darkOnTertiary} />
                <Text style={styles.whatsappText}>WhatsApp</Text>
              </Pressable>
            </View>
          </View>

          {/* Milestone Bonuses */}
          <View style={styles.card}>
            <View style={styles.milestoneHeader}>
              <View style={styles.milestoneTitleWrap}>
                <Text style={styles.cardTitle}>Milestone Bonuses</Text>
                <Text style={styles.cardSub}>
                  {completedCount} of 5 friends joined · Keep sharing to unlock VIP perks
                </Text>
              </View>
              <Image source={REFERRAL_GIFT_URI} style={styles.giftThumb} />
            </View>

            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
            </View>

            <View style={styles.milestoneGrid}>
              <View style={[styles.milestoneBox, styles.milestoneBoxUnlocked]}>
                <Text style={styles.milestoneCount}>1 Friend</Text>
                <Text style={styles.milestoneReward}>₹250</Text>
                <Text style={[styles.milestoneStatus, { color: colors.darkTertiary }]}>
                  Unlocked
                </Text>
              </View>
              <View
                style={[
                  styles.milestoneBox,
                  completedCount >= 3 && styles.milestoneBoxUnlocked,
                ]}
              >
                <Text style={styles.milestoneCount}>3 Friends</Text>
                <Text style={styles.milestoneReward}>+Free Spa</Text>
                <Text style={styles.milestoneStatus}>
                  {completedCount >= 3 ? 'Unlocked' : `${Math.max(1, 3 - completedCount)} more`}
                </Text>
              </View>
              <View
                style={[
                  styles.milestoneBox,
                  completedCount >= 5 && styles.milestoneBoxUnlocked,
                ]}
              >
                <Text style={styles.milestoneCount}>5 Friends</Text>
                <Text style={styles.milestoneReward}>VIP Pass</Text>
                <Text style={styles.milestoneStatus}>
                  {completedCount >= 5 ? 'Unlocked' : 'Priority'}
                </Text>
              </View>
            </View>
          </View>

          {/* Send a Direct Invite */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Send a Direct Invite</Text>
            <View style={styles.directRow}>
              <TextInput
                value={inviteInput}
                onChangeText={setInviteInput}
                placeholder="Friend's name or mobile"
                placeholderTextColor={colors.darkOutline}
                style={styles.directInput}
              />
              <Pressable
                onPress={handleDirectInvite}
                disabled={!inviteInput.trim()}
                style={[styles.inviteBtn, !inviteInput.trim() && { opacity: 0.45 }]}
              >
                <Text style={styles.inviteBtnText}>Invite</Text>
              </Pressable>
            </View>
          </View>

          {/* How it works */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>How it works</Text>
            <View style={styles.stepsList}>
              {[
                {
                  num: '1',
                  title: 'Share your invite code',
                  desc: 'Send KORA-STEVE25 to friends via WhatsApp or link.',
                },
                {
                  num: '2',
                  title: 'Friend completes first visit',
                  desc: 'They book any salon service of ₹499+ and verify OTP.',
                },
                {
                  num: '3',
                  title: 'Both earn ₹250 instantly',
                  desc: 'Bonus credits appear in your Kora Wallet right after checkout.',
                },
              ].map((step) => (
                <View key={step.num} style={styles.stepRow}>
                  <View style={styles.stepNum}>
                    <Text style={styles.stepNumText}>{step.num}</Text>
                  </View>
                  <View style={styles.stepBody}>
                    <Text style={styles.stepTitle}>{step.title}</Text>
                    <Text style={styles.stepDesc}>{step.desc}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Your Referrals */}
          <View style={styles.listSection}>
            <Text style={styles.sectionLabel}>YOUR REFERRALS ({referrals.length})</Text>
            <View style={styles.refList}>
              {referrals.map((ref) => {
                const done = ref.status === 'COMPLETED';
                return (
                  <View key={ref.id} style={styles.refCard}>
                    <View style={styles.refAvatar}>
                      <Text style={styles.refAvatarText}>
                        {ref.name.slice(0, 1).toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.refBody}>
                      <Text style={styles.refName}>{ref.name}</Text>
                      <Text style={styles.refDate}>{ref.date}</Text>
                    </View>
                    <View style={styles.refRight}>
                      <Text
                        style={[
                          styles.refReward,
                          done ? { color: colors.darkTertiary } : { color: colors.darkOutline },
                        ]}
                      >
                        {done ? `+₹${ref.reward}` : `₹${ref.reward}`}
                      </Text>
                      <View style={[styles.refPill, done ? styles.refPillDone : styles.refPillPending]}>
                        <Text
                          style={[
                            styles.refPillText,
                            done ? { color: colors.darkTertiary } : { color: colors.darkPrimary },
                          ]}
                        >
                          {done ? 'COMPLETED' : 'PENDING'}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Collapsible Terms Accordion */}
          <View style={styles.accordionCard}>
            <Pressable
              onPress={() => setTermsOpen((v) => !v)}
              style={styles.accordionHeader}
            >
              <Text style={styles.cardTitle}>Terms & Conditions</Text>
              <MaterialIcons
                name={termsOpen ? 'expand-less' : 'expand-more'}
                size={22}
                color={colors.darkOnSurfaceVariant}
              />
            </Pressable>

            {termsOpen && (
              <View style={styles.accordionBody}>
                {TERMS_POINTS.map((point, idx) => (
                  <View key={idx} style={styles.bulletRow}>
                    <Text style={styles.bulletDot}>•</Text>
                    <Text style={styles.bulletText}>{point}</Text>
                  </View>
                ))}
                <Pressable
                  onPress={() => navigation.navigate('Legal', { initialTab: 'terms' })}
                  style={styles.readMoreBtn}
                >
                  <Text style={styles.readMoreText}>Read full Kora Program Terms →</Text>
                </Pressable>
              </View>
            )}
          </View>
        </ScrollView>

        {/* Share Preview Modal */}
        <Modal
          visible={shareModalOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setShareModalOpen(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalSheet}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Share Your Invite</Text>
                <Pressable onPress={() => setShareModalOpen(false)}>
                  <MaterialIcons name="close" size={20} color={colors.darkOnSurfaceVariant} />
                </Pressable>
              </View>

              <View style={styles.previewBox}>
                <Text style={styles.previewText}>{SHARE_MESSAGE}</Text>
              </View>

              <View style={styles.modalActions}>
                <Pressable
                  onPress={() => {
                    handleCopy();
                    setShareModalOpen(false);
                  }}
                  style={styles.modalSecondaryBtn}
                >
                  <Text style={styles.modalSecondaryText}>Copy Message</Text>
                </Pressable>
                <Pressable onPress={handleNativeShare} style={styles.modalPrimaryBtn}>
                  <Text style={styles.modalPrimaryText}>Share Now</Text>
                </Pressable>
              </View>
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
  earnedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: 'rgba(228,153,125,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(228,153,125,0.35)',
  },
  earnedPillText: {
    ...typography.labelMd,
    color: colors.darkPrimary,
    fontFamily: fonts.bold,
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
  heroWrap: {
    height: 184,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(228,153,125,0.28)',
    backgroundColor: colors.darkSurfaceContainerLow,
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    flex: 1,
    padding: 18,
    justifyContent: 'center',
    gap: 8,
  },
  seasonBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(228,153,125,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(228,153,125,0.45)',
  },
  seasonBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.darkPrimary,
  },
  heroTitle: {
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 33,
    color: colors.darkOnSurface,
  },
  heroSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    maxWidth: '78%',
    lineHeight: 17,
  },
  card: {
    padding: 16,
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 12,
  },
  sectionLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: colors.darkOnSurfaceVariant,
  },
  cardTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
    fontSize: 15,
  },
  cardSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 2,
  },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingLeft: 14,
    paddingRight: 10,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(228,153,125,0.55)',
  },
  codeText: {
    fontFamily: fonts.monoMedium,
    fontSize: 16,
    letterSpacing: 1.5,
    color: colors.darkOnSurface,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.full,
    backgroundColor: 'rgba(228,153,125,0.16)',
  },
  copyBtnText: {
    ...typography.labelMd,
    color: colors.darkPrimary,
    fontFamily: fonts.semiBold,
  },
  shareRow: {
    flexDirection: 'row',
    gap: 10,
  },
  shareLinkBtn: {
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
  shareLinkText: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  whatsappBtn: {
    flex: 1,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: colors.darkTertiary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  whatsappText: {
    ...typography.labelLg,
    color: colors.darkOnTertiary,
    fontFamily: fonts.bold,
  },
  milestoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  milestoneTitleWrap: { flex: 1 },
  giftThumb: {
    width: 48,
    height: 48,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerHigh,
  },
  progressTrack: {
    height: 8,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainerHighest,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radii.full,
    backgroundColor: colors.darkPrimary,
  },
  milestoneGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  milestoneBox: {
    flex: 1,
    padding: 10,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    gap: 3,
  },
  milestoneBoxUnlocked: {
    borderColor: 'rgba(140,211,204,0.45)',
    backgroundColor: 'rgba(27,105,99,0.16)',
  },
  milestoneCount: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
  },
  milestoneReward: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.darkOnSurface,
  },
  milestoneStatus: {
    fontFamily: fonts.semiBold,
    fontSize: 10,
    color: colors.darkOutline,
  },
  directRow: {
    flexDirection: 'row',
    gap: 8,
  },
  directInput: {
    flex: 1,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  inviteBtn: {
    paddingHorizontal: 18,
    height: 44,
    borderRadius: radii.lg,
    backgroundColor: colors.darkPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inviteBtnText: {
    ...typography.labelLg,
    color: colors.darkOnPrimary,
    fontFamily: fonts.bold,
  },
  stepsList: { gap: 12 },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(228,153,125,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(228,153,125,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.darkPrimary,
  },
  stepBody: { flex: 1, gap: 1 },
  stepTitle: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  stepDesc: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  listSection: { gap: 10 },
  refList: { gap: 10 },
  refCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  refAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.darkSurfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  refAvatarText: {
    ...typography.titleMd,
    color: colors.darkPrimary,
  },
  refBody: { flex: 1, gap: 2 },
  refName: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  refDate: {
    ...typography.bodySm,
    color: colors.darkOutline,
  },
  refRight: { alignItems: 'flex-end', gap: 4 },
  refReward: {
    fontFamily: fonts.bold,
    fontSize: 14,
  },
  refPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.sm,
  },
  refPillDone: {
    backgroundColor: 'rgba(27,105,99,0.28)',
  },
  refPillPending: {
    backgroundColor: 'rgba(228,153,125,0.16)',
  },
  refPillText: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 0.6,
  },
  accordionCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    overflow: 'hidden',
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  accordionBody: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59,52,48,0.6)',
    paddingTop: 12,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletDot: {
    color: colors.darkPrimary,
    fontSize: 14,
    lineHeight: 18,
  },
  bulletText: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    lineHeight: 18,
  },
  readMoreBtn: {
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  readMoreText: {
    ...typography.labelMd,
    color: colors.darkPrimary,
    fontFamily: fonts.semiBold,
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
  previewBox: {
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  previewText: {
    ...typography.bodyMd,
    color: colors.darkOnSurfaceVariant,
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  modalSecondaryBtn: {
    flex: 1,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainerHigh,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSecondaryText: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  modalPrimaryBtn: {
    flex: 1,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: colors.darkPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalPrimaryText: {
    ...typography.labelLg,
    color: colors.darkOnPrimary,
    fontFamily: fonts.bold,
  },
});
