import React, { useState } from 'react';
import { Alert } from 'react-native';
import {
  Image,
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
import { BottomNavDock, type DockTab } from '../components/BottomNavDock';
import { GlowBackground } from '../components/GlowBackground';
import { useAppState } from '../context/AppStateContext';
import { signOutCustomer } from '@deaol/backend/customer-auth';
import { PROFILE_AVATAR_URI, REFERRAL_GIFT_URI } from '../data/accountData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export function ProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    phone,
    selectedArea,
    profile,
    updateProfile,
    walletAdded,
    walletBonus,
    partnerOnboarding,
  } = useAppState();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.name);

  const walletTotal = walletAdded + walletBonus;
  const formattedPhone = `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;

  const handleTab = (tab: DockTab) => {
    if (tab === 'Profile') return;
    navigation.navigate(tab);
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOutCustomer();
      navigation.replace('LoginOtp');
    } catch (error) {
      Alert.alert('Could not log out', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setLoggingOut(false);
    }
  };

  const handleSaveName = () => {
    const trimmed = nameDraft.trim();
    if (trimmed) updateProfile({ name: trimmed });
    setEditModalOpen(false);
  };

  return (
    <GlowBackground variant="home">
      <View style={styles.root}>
        {/* Top Header */}
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(spacing.gutterLg, insets.top + 8) },
          ]}
        >
          <Text style={styles.title}>Profile</Text>
          <Pressable
            onPress={() => navigation.navigate('Notifications')}
            accessibilityLabel="Notifications"
            style={styles.bellBtn}
          >
            <MaterialIcons name="notifications" size={20} color={colors.darkOnSurface} />
            <View style={styles.bellDot} />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 112 + Math.max(0, insets.bottom) },
          ]}
        >
          {/* Identity Card */}
          <View style={styles.identityCard}>
            <View style={styles.identityLeft}>
              <Image source={PROFILE_AVATAR_URI} style={styles.avatar} />
              <View style={{ flex: 1 }}>
                <View style={styles.nameRow}>
                  <Text style={styles.profileName} numberOfLines={1}>
                    {profile.name}
                  </Text>
                  <View style={styles.memberBadge}>
                    <Text style={styles.memberText}>Member</Text>
                  </View>
                </View>
                <Text style={styles.profileMeta} numberOfLines={1}>
                  {formattedPhone}
                </Text>
                <Text style={styles.profileMeta} numberOfLines={1}>
                  {selectedArea.shortLabel}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => navigation.navigate('EditProfile')}
              style={styles.editBtn}
            >
              <Text style={styles.editBtnText}>Edit</Text>
            </Pressable>
          </View>

          {/* Quick Summary Bento */}
          <View style={styles.bentoRow}>
            <Pressable
              onPress={() => navigation.navigate('Bookings')}
              style={styles.bentoCard}
            >
              <MaterialIcons name="calendar-today" size={20} color={colors.darkPrimary} />
              <Text style={styles.bentoValue}>12</Text>
              <Text style={styles.bentoLabel}>Bookings</Text>
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate('Favorites')}
              style={styles.bentoCard}
            >
              <MaterialIcons name="favorite" size={20} color={colors.darkPrimary} />
              <Text style={styles.bentoValue}>3</Text>
              <Text style={styles.bentoLabel}>Saved</Text>
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate('Offers')}
              style={styles.bentoCard}
            >
              <MaterialIcons name="local-offer" size={20} color={colors.darkTertiary} />
              <Text style={styles.bentoValue}>4</Text>
              <Text style={styles.bentoLabel}>Offers</Text>
            </Pressable>
          </View>

          {/* Refer & Earn Featured Card */}
          <View style={styles.referCard}>
            <View style={styles.referTop}>
              <Image source={REFERRAL_GIFT_URI} style={styles.referImg} />
              <View style={{ flex: 1 }}>
                <View style={styles.referBadges}>
                  <View style={styles.newPill}>
                    <Text style={styles.newPillText}>NEW · ₹250 EACH</Text>
                  </View>
                  <Text style={styles.earnedText}>₹500 Earned</Text>
                </View>
                <Text style={styles.referTitle} numberOfLines={1}>
                  Invite friends, earn Kora Cash
                </Text>
                <Text style={styles.referSub} numberOfLines={1}>
                  2 friends joined · 1 away from Free Hair Spa
                </Text>
              </View>
            </View>
            <Pressable
              onPress={() => navigation.navigate('ReferEarn')}
              style={styles.referCta}
            >
              <MaterialIcons name="redeem" size={18} color={colors.darkSurfaceContainerLowest} />
              <Text style={styles.referCtaText}>Refer & Earn ₹250</Text>
            </Pressable>
          </View>

          {/* Account Group */}
          <View style={styles.groupWrap}>
            <Text style={styles.groupHeader}>ACCOUNT</Text>
            <View style={styles.groupCard}>
              <MenuRow
                icon="person-outline"
                label="Personal information"
                onPress={() => {
                  setNameDraft(profile.name);
                  setEditModalOpen(true);
                }}
              />
              <MenuRow
                icon="location-on"
                label="Saved addresses"
                trailing={selectedArea.name}
                onPress={() => navigation.navigate('SavedAddresses')}
                divider
              />
              <MenuRow
                icon="favorite-border"
                label="Favourite salons"
                trailing="3"
                onPress={() => navigation.navigate('Favorites')}
                divider
              />
              <MenuRow
                icon="credit-card"
                label="Payment methods"
                trailing="UPI & Cards"
                onPress={() => navigation.navigate('PaymentMethods')}
                divider
              />
              <MenuRow
                icon="local-offer"
                label="My offers & coupons"
                onPress={() => navigation.navigate('Offers')}
                divider
              />
              <MenuRow
                icon="account-balance-wallet"
                iconColor={colors.darkTertiary}
                label="Kora Wallet"
                badge={`₹${walletTotal}`}
                badgeColor={colors.darkTertiary}
                onPress={() => navigation.navigate('KoraWallet')}
                divider
              />
              <MenuRow
                icon="redeem"
                iconColor={colors.darkPrimary}
                label="Refer & earn"
                badge="₹250"
                badgeColor={colors.darkPrimary}
                onPress={() => navigation.navigate('ReferEarn')}
                divider
              />
              <MenuRow
                icon="history"
                label="Booking history"
                onPress={() => navigation.navigate('Bookings')}
                divider
              />
            </View>
          </View>

          {/* For Salons Partner Card */}
          <View style={styles.groupWrap}>
            <Text style={styles.groupHeader}>FOR SALONS</Text>
            <View style={styles.partnerCard}>
              <View style={styles.partnerTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.partnerTitle}>
                    {partnerOnboarding.approvalStatus === 'approved'
                      ? 'Partner application approved'
                      : partnerOnboarding.approvalStatus === 'pending_review' ||
                        partnerOnboarding.approvalStatus === 'rejected'
                      ? 'Partner application in review'
                      : 'Are you a salon owner?'}
                  </Text>
                  <Text style={styles.partnerSub}>
                    {partnerOnboarding.approvalStatus === 'approved'
                      ? `${partnerOnboarding.applicationCode} · Verified by Kora backend team`
                      : partnerOnboarding.approvalStatus === 'pending_review' ||
                        partnerOnboarding.approvalStatus === 'rejected'
                      ? `${partnerOnboarding.applicationCode} · Waiting for approval & field visit`
                      : 'List your studio, manage chairs & accept bookings.'}
                  </Text>
                </View>
                <View style={styles.partnerIconBox}>
                  <MaterialIcons
                    name={
                      partnerOnboarding.approvalStatus === 'approved'
                        ? 'verified'
                        : 'storefront'
                    }
                    size={20}
                    color={
                      partnerOnboarding.approvalStatus === 'approved'
                        ? colors.darkTertiary
                        : colors.darkPrimary
                    }
                  />
                </View>
              </View>
              <Pressable
                onPress={() => {
                  if (partnerOnboarding.approvalStatus === 'approved') {
                    navigation.navigate('PartnerApproved');
                  } else if (
                    partnerOnboarding.approvalStatus === 'pending_review' ||
                    partnerOnboarding.approvalStatus === 'rejected'
                  ) {
                    navigation.navigate('PartnerOnboardStatus');
                  } else {
                    navigation.navigate('OwnerOnboarding');
                  }
                }}
                style={[
                  styles.partnerBtn,
                  partnerOnboarding.approvalStatus === 'approved' && {
                    backgroundColor: colors.darkTertiary,
                  },
                ]}
              >
                <Text style={styles.partnerBtnText}>
                  {partnerOnboarding.approvalStatus === 'approved'
                    ? 'Open Partner Portal · Approved'
                    : partnerOnboarding.approvalStatus === 'pending_review' ||
                      partnerOnboarding.approvalStatus === 'rejected'
                    ? 'View Approval Status'
                    : 'Get Started'}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Preferences & Support */}
          <View style={styles.groupWrap}>
            <Text style={styles.groupHeader}>PREFERENCES & SUPPORT</Text>
            <View style={styles.groupCard}>
              <MenuRow
                icon="notifications"
                label="Notification settings"
                onPress={() => navigation.navigate('Notifications')}
              />
              <MenuRow
                icon="help-outline"
                label="Help & support"
                onPress={() => navigation.navigate('HelpSupport')}
                divider
              />
              <MenuRow
                icon="description"
                label="Terms & conditions"
                onPress={() => navigation.navigate('Legal', { initialTab: 'terms' })}
                divider
              />
              <MenuRow
                icon="privacy-tip"
                label="Privacy policy"
                onPress={() => navigation.navigate('Legal', { initialTab: 'privacy' })}
                divider
              />
            </View>
          </View>

          {/* Log Out */}
          <Pressable
            onPress={() => { void handleLogout(); }}
            disabled={loggingOut}
            style={[styles.logoutBtn, loggingOut && { opacity: 0.6 }]}
          >
            <Text style={styles.logoutText}>{loggingOut ? 'Logging out…' : 'Log Out'}</Text>
          </Pressable>

          <Text style={styles.versionText}>Kora Salon · v2.4.0</Text>
        </ScrollView>

        {/* Quick Edit Profile Modal */}
        <Modal
          visible={editModalOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setEditModalOpen(false)}
        >
          <View style={styles.modalOverlay}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setEditModalOpen(false)} />
            <View style={styles.modalSheet}>
              <View style={styles.modalHead}>
                <Text style={styles.modalTitle}>Edit Profile</Text>
                <Pressable onPress={() => setEditModalOpen(false)} style={styles.modalClose}>
                  <MaterialIcons name="close" size={18} color={colors.darkOnSurface} />
                </Pressable>
              </View>

              <View style={styles.modalField}>
                <Text style={styles.modalLabel}>Display Name</Text>
                <TextInput
                  value={nameDraft}
                  onChangeText={setNameDraft}
                  style={styles.modalInput}
                  placeholderTextColor={colors.darkOutline}
                />
              </View>

              <View style={styles.modalField}>
                <Text style={styles.modalLabel}>Mobile Number</Text>
                <View style={styles.modalInputReadonly}>
                  <Text style={styles.modalReadonlyText}>{formattedPhone}</Text>
                </View>
              </View>

              <Pressable onPress={handleSaveName} style={styles.modalSaveBtn}>
                <Text style={styles.modalSaveText}>Save Changes</Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        <BottomNavDock activeTab="Profile" onSelect={handleTab} />
      </View>
    </GlowBackground>
  );
}

function MenuRow({
  icon,
  iconColor = colors.darkOnSurface,
  label,
  trailing,
  badge,
  badgeColor,
  onPress,
  divider,
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  iconColor?: string;
  label: string;
  trailing?: string;
  badge?: string;
  badgeColor?: string;
  onPress: () => void;
  divider?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.menuRow, divider && styles.menuDivider]}>
      <View style={styles.menuLeft}>
        <View style={styles.menuIconBox}>
          <MaterialIcons name={icon} size={20} color={iconColor} />
        </View>
        <Text style={styles.menuLabel} numberOfLines={1}>
          {label}
        </Text>
      </View>
      <View style={styles.menuRight}>
        {trailing ? <Text style={styles.menuTrailing}>{trailing}</Text> : null}
        {badge ? (
          <View style={styles.menuBadge}>
            <Text style={[styles.menuBadgeText, badgeColor ? { color: badgeColor } : null]}>
              {badge}
            </Text>
          </View>
        ) : null}
        <MaterialIcons name="chevron-right" size={20} color={colors.darkOnSurfaceVariant} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.gutterSm,
  },
  title: {
    ...typography.headlineLg,
    color: colors.darkOnSurface,
  },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: radii.full,
    backgroundColor: colors.darkPrimary,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterSm,
    gap: spacing.gutterMd,
  },
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  identityLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileName: {
    ...typography.headlineMd,
    color: colors.darkOnSurface,
    flexShrink: 1,
  },
  memberBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  memberText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.darkPrimary,
  },
  profileMeta: {
    ...typography.bodyMd,
    color: colors.darkOnSurfaceVariant,
  },
  editBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  editBtnText: {
    ...typography.labelLg,
    color: colors.darkSurfaceContainerLowest,
  },
  bentoRow: {
    flexDirection: 'row',
    gap: 10,
  },
  bentoCard: {
    flex: 1,
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 4,
  },
  bentoValue: {
    ...typography.headlineMd,
    color: colors.darkOnSurface,
    marginTop: 2,
  },
  bentoLabel: {
    ...typography.labelMd,
    color: colors.darkOnSurfaceVariant,
  },
  referCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 12,
  },
  referTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  referImg: {
    width: 56,
    height: 56,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  referBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  newPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  newPillText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    color: colors.darkPrimary,
  },
  earnedText: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkTertiary,
  },
  referTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
    marginTop: 4,
  },
  referSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  referCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: radii.md,
    backgroundColor: colors.darkPrimary,
  },
  referCtaText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.darkSurfaceContainerLowest,
  },
  groupWrap: { gap: 8 },
  groupHeader: {
    paddingHorizontal: 4,
    fontFamily: fonts.medium,
    fontSize: 12,
    letterSpacing: 0.9,
    color: colors.darkOnSurfaceVariant,
  },
  groupCard: {
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 14,
  },
  menuDivider: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 52, 48, 0.6)',
  },
  menuLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingRight: 8,
  },
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
    flexShrink: 1,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  menuTrailing: {
    ...typography.labelMd,
    color: colors.darkOnSurfaceVariant,
  },
  menuBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  menuBadgeText: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOnSurface,
  },
  partnerCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 12,
  },
  partnerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  partnerTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  partnerSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 2,
  },
  partnerIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  partnerBtn: {
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
  },
  partnerBtnText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.darkSurfaceContainerLowest,
  },
  logoutBtn: {
    paddingVertical: 14,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
    marginTop: 4,
  },
  logoutText: {
    ...typography.labelLg,
    color: colors.darkSurfaceContainerLowest,
  },
  versionText: {
    textAlign: 'center',
    ...typography.labelMd,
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
  modalHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    ...typography.titleLg,
    color: colors.darkOnSurface,
  },
  modalClose: {
    width: 34,
    height: 34,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalField: { gap: 5 },
  modalLabel: {
    ...typography.labelMd,
    color: colors.darkOnSurfaceVariant,
  },
  modalInput: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    color: colors.darkOnSurface,
    ...typography.bodyLg,
  },
  modalInputReadonly: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  modalReadonlyText: {
    ...typography.bodyLg,
    color: colors.darkOnSurfaceVariant,
  },
  modalSaveBtn: {
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
  },
  modalSaveText: {
    ...typography.labelLg,
    color: colors.darkSurfaceContainerLowest,
  },
});
