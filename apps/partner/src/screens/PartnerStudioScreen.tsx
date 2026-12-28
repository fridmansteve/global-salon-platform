import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { PartnerBottomNav } from '../components/PartnerBottomNav';
import { usePartnerState } from '../context/PartnerStateContext';
import { INITIAL_GALLERY_PHOTOS } from '../data/partnerData';
import type { PartnerStackParamList } from '../navigation/types';
import { colors, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<PartnerStackParamList, 'PartnerStudio'>;

export function PartnerStudioScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    studioId,
    studioName,
    studioAddress,
    ownerEmail,
    acceptingBookings,
    coverPhotoId,
    signOutPartner,
  } = usePartnerState();

  const coverImage =
    INITIAL_GALLERY_PHOTOS.find((p) => p.id === coverPhotoId)?.source ||
    INITIAL_GALLERY_PHOTOS[0].source;

  const handleSignOut = async () => {
    await signOutPartner();
    navigation.replace('PartnerLogin');
  };

  return (
    <GlowBackground variant="home">
      <View
        style={[
          styles.header,
          { paddingTop: Math.max(spacing.gutterLg, insets.top + 10) },
        ]}
      >
        <Text style={styles.headerTitle}>Studio &amp; Settings</Text>
        <View style={styles.verifiedBadge}>
          <Text style={styles.verifiedBadgeText}>Verified</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: 112 + insets.bottom },
        ]}
      >
        {/* Studio Identity Card */}
        <View style={styles.identityCard}>
          <Image source={coverImage} style={styles.identityThumb} />
          <View style={styles.identityInfo}>
            <Text style={styles.identityName} numberOfLines={1}>
              {studioName}
            </Text>
            <Text style={styles.identitySub} numberOfLines={1}>
              {studioAddress || ownerEmail || 'Live Kora Studio'}
            </Text>
            <Text style={styles.identityCode}>#{studioId || 'PARTNER-STUDIO'}</Text>
          </View>
        </View>

        {/* Quick Controls Group */}
        <View style={styles.menuCard}>
          <Pressable
            onPress={() => navigation.navigate('PartnerServices')}
            style={styles.menuRow}
          >
            <View style={styles.menuLeft}>
              <View style={styles.menuIconBox}>
                <MaterialIcons name="content-cut" size={18} color={colors.darkPrimary} />
              </View>
              <Text style={styles.menuLabel}>Services &amp; Pricing</Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={20}
              color={colors.darkOnSurfaceVariant}
            />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={() => navigation.navigate('PartnerStylists')}
            style={styles.menuRow}
          >
            <View style={styles.menuLeft}>
              <View style={styles.menuIconBox}>
                <MaterialIcons name="groups" size={18} color={colors.darkTertiary} />
              </View>
              <Text style={styles.menuLabel}>Stylists &amp; Shifts</Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={20}
              color={colors.darkOnSurfaceVariant}
            />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={() => navigation.navigate('PartnerPromos')}
            style={styles.menuRow}
          >
            <View style={styles.menuLeft}>
              <View style={styles.menuIconBox}>
                <MaterialIcons name="local-offer" size={18} color={colors.darkPrimary} />
              </View>
              <Text style={styles.menuLabel}>Studio Promos</Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={20}
              color={colors.darkOnSurfaceVariant}
            />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={() => navigation.navigate('PartnerHours')}
            style={styles.menuRow}
          >
            <View style={styles.menuLeft}>
              <View style={styles.menuIconBox}>
                <MaterialIcons name="schedule" size={18} color={colors.darkOnSurface} />
              </View>
              <View>
                <Text style={styles.menuLabel}>Studio Hours</Text>
                <Text style={styles.menuSub}>Manage weekly availability</Text>
              </View>
            </View>
            <View style={styles.menuRightGroup}>
              <View
                style={[
                  styles.openPill,
                  !acceptingBookings && styles.pausedPill,
                ]}
              >
                <Text
                  style={[
                    styles.openPillText,
                    !acceptingBookings && styles.pausedPillText,
                  ]}
                >
                  {acceptingBookings ? 'Open' : 'Paused'}
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={colors.darkOnSurfaceVariant}
              />
            </View>
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={() => navigation.navigate('PartnerGallery')}
            style={styles.menuRow}
          >
            <View style={styles.menuLeft}>
              <View style={styles.menuIconBox}>
                <MaterialIcons name="photo-library" size={18} color={colors.darkPrimary} />
              </View>
              <Text style={styles.menuLabel}>Studio Info &amp; Gallery</Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={20}
              color={colors.darkOnSurfaceVariant}
            />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={() => navigation.navigate('PartnerReviews')}
            style={styles.menuRow}
          >
            <View style={styles.menuLeft}>
              <View style={styles.menuIconBox}>
                <MaterialIcons name="star" size={18} color={colors.darkTertiary} />
              </View>
              <Text style={styles.menuLabel}>Reviews &amp; Ratings</Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={20}
              color={colors.darkOnSurfaceVariant}
            />
          </Pressable>
        </View>

        {/* Account & Support Group */}
        <View style={styles.menuCard}>
          <Pressable
            onPress={() => navigation.navigate('PartnerBankKyc')}
            style={styles.menuRow}
          >
            <View style={styles.menuLeft}>
              <View style={styles.menuIconBox}>
                <MaterialIcons
                  name="account-balance"
                  size={18}
                  color={colors.darkOnSurface}
                />
              </View>
              <Text style={styles.menuLabel}>Bank &amp; GSTIN Details</Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={20}
              color={colors.darkOnSurfaceVariant}
            />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={() => navigation.navigate('PartnerSupport')}
            style={styles.menuRow}
          >
            <View style={styles.menuLeft}>
              <View style={styles.menuIconBox}>
                <MaterialIcons
                  name="support-agent"
                  size={18}
                  color={colors.darkOnSurface}
                />
              </View>
              <Text style={styles.menuLabel}>Partner Support</Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={20}
              color={colors.darkOnSurfaceVariant}
            />
          </Pressable>
        </View>

        <Pressable
          onPress={() => {
            void handleSignOut();
          }}
          style={styles.signOutBtn}
        >
          <Text style={styles.signOutText}>Sign Out of Partner App</Text>
        </Pressable>
      </ScrollView>

      <PartnerBottomNav
        active="PartnerStudio"
        onNavigate={(tab) => navigation.navigate(tab)}
      />
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.gutterMd,
    paddingBottom: 10,
    backgroundColor: 'rgba(18, 15, 14, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerTitle: {
    ...typography.headlineMd,
    color: colors.darkOnSurface,
  },
  verifiedBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  verifiedBadgeText: {
    ...typography.monoMd,
    color: colors.darkTertiary,
  },
  content: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: spacing.gutterLg,
  },
  identityCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  identityThumb: {
    width: 64,
    height: 64,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  identityInfo: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  identityName: {
    ...typography.titleLg,
    color: colors.darkOnSurface,
  },
  identitySub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  identityCode: {
    ...typography.monoMd,
    color: colors.darkPrimary,
  },
  menuCard: {
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    borderRadius: radii.default,
    overflow: 'hidden',
  },
  menuRow: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  menuIconBox: {
    width: 36,
    height: 36,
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
  },
  menuSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  menuRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  openPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  pausedPill: {
    backgroundColor: 'rgba(255, 180, 171, 0.15)',
    borderColor: 'rgba(255, 180, 171, 0.30)',
  },
  openPillText: {
    ...typography.labelSm,
    color: colors.darkTertiary,
  },
  pausedPillText: {
    color: colors.darkError,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(59, 52, 48, 0.6)',
  },
  signOutBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
  },
  signOutText: {
    ...typography.labelMd,
    color: colors.darkError,
  },
});
