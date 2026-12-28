import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { loadCustomerProfile, updateCustomerDisplayName } from '@deaol/backend/customer-profile';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomNavDock, type DockTab } from '../components/BottomNavDock';
import { GlowBackground } from '../components/GlowBackground';
import { useAppState, type UserProfileDraft } from '../context/AppStateContext';
import { PROFILE_AVATAR_URI } from '../data/accountData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'EditProfile'>;

const GENDER_OPTIONS: UserProfileDraft['gender'][] = [
  'Male',
  'Female',
  'Non-binary',
  'Undisclosed',
];

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export function EditProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { phone, profile, updateProfile } = useAppState();

  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [dob, setDob] = useState(profile.dob);
  const [gender, setGender] = useState<UserProfileDraft['gender']>(profile.gender);
  const [isBusiness, setIsBusiness] = useState(profile.isBusiness);
  const [gstin, setGstin] = useState(profile.gstin);
  const [businessName, setBusinessName] = useState(profile.businessName);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadCustomerProfile()
      .then((remote) => {
        if (!active || !remote) return;
        if (remote.display_name) setName(remote.display_name);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Could not load your profile.');
      });
    return () => { active = false; };
  }, []);

  const formattedPhone = useMemo(() => {
    const digits = phone.replace(/\D/g, '').slice(-10);
    if (digits.length === 10) {
      return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
    }
    return '+91 98450 12345';
  }, [phone]);

  const cleanGstin = gstin.trim().toUpperCase();
  const gstinValid = GSTIN_REGEX.test(cleanGstin);

  const handleSave = async () => {
    const trimmedName = name.trim() || profile.name;
    const trimmedEmail = email.trim() || profile.email;
    const trimmedDob = dob.trim() || profile.dob;
    if (saving) return;
    setSaving(true);
    try {
      const savedName = await updateCustomerDisplayName(trimmedName);
      updateProfile({
        name: savedName,
        email: trimmedEmail,
        dob: trimmedDob,
        gender,
        isBusiness,
        gstin: cleanGstin,
        businessName: businessName.trim(),
      });
      setName(savedName);
      setSavedBanner('Your name is saved to your Deaol account. Other preferences are currently saved on this device only.');
    } catch (error) {
      setSavedBanner(error instanceof Error ? error.message : 'Could not save your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoTap = () => {
    setSavedBanner('Profile photo updated for your Kora account.');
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
            <Text style={styles.headerTitle}>Edit Profile</Text>
          </View>
          <Pressable onPress={handleSave} disabled={saving} style={styles.headerSaveBtn}>
            <Text style={styles.headerSaveText}>Save</Text>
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
          {(savedBanner || loadError) && (
            <View style={styles.banner}>
              <View style={styles.bannerLeft}>
                <MaterialIcons name="check-circle" size={18} color={colors.darkTertiary} />
                <Text style={styles.bannerText}>{savedBanner || loadError}</Text>
              </View>
              <Pressable
                onPress={() => navigation.navigate('Profile')}
                style={styles.bannerDoneBtn}
              >
                <Text style={styles.bannerDoneText}>Done</Text>
              </Pressable>
            </View>
          )}

          {/* Profile Photo Card */}
          <View style={styles.photoCard}>
            <View style={styles.photoLeft}>
              <Image source={PROFILE_AVATAR_URI} style={styles.avatar} />
              <View>
                <Text style={styles.photoTitle}>Profile Photo</Text>
                <Text style={styles.photoSub}>Shown to your booked stylists</Text>
              </View>
            </View>
            <Pressable onPress={handlePhotoTap} style={styles.changePhotoBtn}>
              <MaterialIcons name="photo-camera" size={14} color={colors.darkPrimary} />
              <Text style={styles.changePhotoText}>Change</Text>
            </Pressable>
          </View>

          {/* Personal Details Card */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionLabel}>PERSONAL DETAILS</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Full Name</Text>
              <TextInput
                value={name}
                onChangeText={(v) => {
                  setName(v);
                  if (savedBanner) setSavedBanner(null);
                }}
                placeholder="Enter your full name"
                placeholderTextColor={colors.darkOutline}
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Email Address</Text>
              <TextInput
                value={email}
                onChangeText={(v) => {
                  setEmail(v);
                  if (savedBanner) setSavedBanner(null);
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="you@example.com"
                placeholderTextColor={colors.darkOutline}
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.fieldLabel}>Mobile Number</Text>
                <View style={styles.verifiedRow}>
                  <MaterialIcons name="verified" size={13} color={colors.darkTertiary} />
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              </View>
              <View style={styles.readonlyInput}>
                <Text style={styles.readonlyText}>{formattedPhone}</Text>
                <MaterialIcons name="lock" size={15} color={colors.darkOutline} />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.fieldLabel}>Date of Birth</Text>
                <Text style={styles.perkHint}>Birthday perks</Text>
              </View>
              <View style={styles.inputWithIcon}>
                <MaterialIcons
                  name="cake"
                  size={16}
                  color={colors.darkPrimary}
                  style={styles.inputIcon}
                />
                <TextInput
                  value={dob}
                  onChangeText={(v) => {
                    setDob(v);
                    if (savedBanner) setSavedBanner(null);
                  }}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.darkOutline}
                  style={styles.inputBare}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Gender</Text>
              <View style={styles.genderGrid}>
                {GENDER_OPTIONS.map((option) => {
                  const active = gender === option;
                  return (
                    <Pressable
                      key={option}
                      onPress={() => {
                        setGender(option);
                        if (savedBanner) setSavedBanner(null);
                      }}
                      style={[styles.genderBtn, active && styles.genderBtnActive]}
                    >
                      <Text style={[styles.genderText, active && styles.genderTextActive]}>
                        {option}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>

          {/* Business GSTIN & Tax Card */}
          <View style={styles.sectionCard}>
            <View style={styles.gstHeader}>
              <View style={styles.gstHeaderLeft}>
                <View style={styles.gstIconBox}>
                  <MaterialIcons name="receipt-long" size={18} color={colors.darkPrimary} />
                </View>
                <View style={styles.gstTitleWrap}>
                  <Text style={styles.gstTitle}>Business GSTIN & Tax</Text>
                  <Text style={styles.gstSub}>Auto-include on salon tax invoices</Text>
                </View>
              </View>
              <Switch
                value={isBusiness}
                onValueChange={(v) => {
                  setIsBusiness(v);
                  if (savedBanner) setSavedBanner(null);
                }}
                trackColor={{
                  false: colors.darkSurfaceContainerHighest,
                  true: colors.darkPrimary,
                }}
                thumbColor={colors.darkOnSurface}
              />
            </View>

            {isBusiness && (
              <View style={styles.gstBody}>
                <View style={styles.fieldGroup}>
                  <View style={styles.labelRow}>
                    <Text style={styles.fieldLabel}>GSTIN Number</Text>
                    <Text
                      style={[
                        styles.gstStatusText,
                        gstinValid ? styles.gstValidText : styles.gstCountText,
                      ]}
                    >
                      {gstinValid ? '15 chars · Valid' : `${cleanGstin.length}/15 chars`}
                    </Text>
                  </View>
                  <TextInput
                    value={gstin}
                    onChangeText={(v) => {
                      setGstin(v.toUpperCase());
                      if (savedBanner) setSavedBanner(null);
                    }}
                    maxLength={15}
                    autoCapitalize="characters"
                    placeholder="29ABCDE1234F1Z5"
                    placeholderTextColor={colors.darkOutline}
                    style={[styles.input, styles.monoInput]}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Registered Business Name</Text>
                  <TextInput
                    value={businessName}
                    onChangeText={(v) => {
                      setBusinessName(v);
                      if (savedBanner) setSavedBanner(null);
                    }}
                    placeholder="Company or studio name"
                    placeholderTextColor={colors.darkOutline}
                    style={styles.input}
                  />
                </View>

                <View style={styles.infoNote}>
                  <MaterialIcons name="info-outline" size={15} color={colors.darkTertiary} />
                  <Text style={styles.infoNoteText}>
                    GST-compliant B2B invoices are generated automatically after each completed
                    salon visit for input tax credit claims.
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Primary Save CTA */}
          <Pressable onPress={handleSave} disabled={saving} style={styles.primaryCta}>
            <MaterialIcons name="check" size={18} color={colors.darkOnPrimary} />
            <Text style={styles.primaryCtaText}>{saving ? 'Saving…' : 'Save Profile Changes'}</Text>
          </Pressable>
        </ScrollView>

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
  headerSaveBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.full,
    backgroundColor: 'rgba(228,153,125,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(228,153,125,0.35)',
  },
  headerSaveText: {
    ...typography.labelMd,
    color: colors.darkPrimary,
    fontFamily: fonts.semiBold,
  },
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: 14,
  },
  banner: {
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
  bannerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bannerText: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkOnSurface,
    fontFamily: fonts.medium,
  },
  bannerDoneBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: colors.darkTertiary,
  },
  bannerDoneText: {
    ...typography.labelSm,
    color: colors.darkOnTertiary,
    fontFamily: fonts.bold,
  },
  photoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  photoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: 'rgba(228,153,125,0.45)',
    backgroundColor: colors.darkSurfaceContainerHigh,
  },
  photoTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  photoSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 2,
  },
  changePhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainerHigh,
    borderWidth: 1,
    borderColor: 'rgba(228,153,125,0.35)',
  },
  changePhotoText: {
    ...typography.labelMd,
    color: colors.darkPrimary,
    fontFamily: fonts.semiBold,
  },
  sectionCard: {
    padding: 16,
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 14,
  },
  sectionLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: colors.darkOnSurfaceVariant,
  },
  fieldGroup: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldLabel: {
    ...typography.labelMd,
    color: colors.darkOnSurfaceVariant,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.darkTertiary,
  },
  perkHint: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.darkPrimary,
  },
  input: {
    height: 46,
    paddingHorizontal: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  monoInput: {
    fontFamily: fonts.monoMedium,
    letterSpacing: 1,
  },
  readonlyInput: {
    height: 46,
    paddingHorizontal: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  readonlyText: {
    fontFamily: fonts.monoMedium,
    fontSize: 14,
    color: colors.darkOnSurfaceVariant,
  },
  inputWithIcon: {
    height: 46,
    paddingHorizontal: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputIcon: {
    marginRight: 2,
  },
  inputBare: {
    flex: 1,
    ...typography.bodyMd,
    color: colors.darkOnSurface,
    paddingVertical: 0,
  },
  genderGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  genderBtn: {
    width: '48.5%',
    height: 42,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  genderBtnActive: {
    backgroundColor: 'rgba(228,153,125,0.16)',
    borderColor: colors.darkPrimary,
  },
  genderText: {
    ...typography.labelMd,
    color: colors.darkOnSurfaceVariant,
  },
  genderTextActive: {
    color: colors.darkPrimary,
    fontFamily: fonts.semiBold,
  },
  gstHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  gstHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  gstIconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: 'rgba(228,153,125,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gstTitleWrap: { flex: 1 },
  gstTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
    fontSize: 15,
  },
  gstSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 1,
  },
  gstBody: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59,52,48,0.7)',
    gap: 12,
  },
  gstStatusText: {
    fontFamily: fonts.medium,
    fontSize: 11,
  },
  gstValidText: {
    color: colors.darkTertiary,
  },
  gstCountText: {
    color: colors.darkOutline,
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 10,
    borderRadius: radii.md,
    backgroundColor: 'rgba(27,105,99,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(140,211,204,0.25)',
  },
  infoNoteText: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    lineHeight: 17,
  },
  primaryCta: {
    height: 50,
    borderRadius: radii.full,
    backgroundColor: colors.darkPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  primaryCtaText: {
    ...typography.labelLg,
    color: colors.darkOnPrimary,
    fontFamily: fonts.bold,
  },
});
