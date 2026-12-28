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
import {
  GOV_ID_TYPES,
  isValidGstinFormat,
  type PartnerGovIdType,
} from '../data/partnerOnboardingData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PartnerOnboardKyc'>;

const SAMPLE_TRADE_FILES = [
  'trade_licence_2026.pdf · Ready',
  'bbmp_shop_act_cert.pdf · Ready',
];

const SAMPLE_HYGIENE_FILES = [
  'Optional · PDF or JPG',
  'hygiene_inspection_2026.pdf · Ready',
];

export function PartnerOnboardKycScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { partnerOnboarding, updatePartnerOnboarding } = useAppState();
  const [idPickerOpen, setIdPickerOpen] = useState(false);

  const gstValid = isValidGstinFormat(partnerOnboarding.gstin);
  const hasHygieneFile = !partnerOnboarding.hygieneDocName.startsWith('Optional');

  const handleToggleTradeDoc = () => {
    const next =
      partnerOnboarding.tradeDocName === SAMPLE_TRADE_FILES[0]
        ? SAMPLE_TRADE_FILES[1]
        : SAMPLE_TRADE_FILES[0];
    updatePartnerOnboarding({ tradeDocName: next });
  };

  const handleToggleHygieneDoc = () => {
    const next = hasHygieneFile ? SAMPLE_HYGIENE_FILES[0] : SAMPLE_HYGIENE_FILES[1];
    updatePartnerOnboarding({ hygieneDocName: next });
  };

  return (
    <GlowBackground>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.flex}>
          <PartnerOnboardHeader
            title="KYC & Business Docs"
            subtitle="Gov ID, GSTIN & Licences"
            badgeText="5 / 7"
            progressPercent={71.4}
            onBack={() => navigation.goBack()}
            backAccessibilityLabel="Back to Step 4"
          />

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: 108 + Math.max(0, insets.bottom) },
            ]}
          >
            {/* Owner Government ID Proof */}
            <View style={styles.sectionWrap}>
              <Text style={styles.sectionHeader}>OWNER GOVERNMENT ID PROOF</Text>
              <View style={styles.card}>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Select ID Type</Text>
                  <Pressable
                    onPress={() => setIdPickerOpen((v) => !v)}
                    style={styles.selectBox}
                  >
                    <Text style={styles.selectText}>{partnerOnboarding.govIdType}</Text>
                    <MaterialIcons
                      name={idPickerOpen ? 'expand-less' : 'expand-more'}
                      size={20}
                      color={colors.darkOnSurfaceVariant}
                    />
                  </Pressable>
                  {idPickerOpen && (
                    <View style={styles.pickerMenu}>
                      {GOV_ID_TYPES.map((type: PartnerGovIdType) => {
                        const active = partnerOnboarding.govIdType === type;
                        return (
                          <Pressable
                            key={type}
                            onPress={() => {
                              updatePartnerOnboarding({ govIdType: type });
                              setIdPickerOpen(false);
                            }}
                            style={[
                              styles.pickerItem,
                              active && styles.pickerItemActive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.pickerItemText,
                                active && styles.pickerItemTextActive,
                              ]}
                            >
                              {type}
                            </Text>
                            {active && (
                              <MaterialIcons
                                name="check"
                                size={16}
                                color={colors.darkPrimary}
                              />
                            )}
                          </Pressable>
                        );
                      })}
                    </View>
                  )}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>ID Document Number</Text>
                  <TextInput
                    value={partnerOnboarding.govIdNumber}
                    onChangeText={(govIdNumber) =>
                      updatePartnerOnboarding({ govIdNumber })
                    }
                    placeholder="Enter ID number"
                    placeholderTextColor={colors.darkOutline}
                    style={styles.monoInput}
                  />
                </View>

                <View style={styles.uploadGrid}>
                  <Pressable
                    onPress={() =>
                      updatePartnerOnboarding({
                        idFrontUploaded: !partnerOnboarding.idFrontUploaded,
                      })
                    }
                    style={[
                      styles.uploadBox,
                      partnerOnboarding.idFrontUploaded && styles.uploadBoxDone,
                    ]}
                  >
                    <MaterialIcons
                      name={
                        partnerOnboarding.idFrontUploaded
                          ? 'check-circle'
                          : 'upload-file'
                      }
                      size={24}
                      color={
                        partnerOnboarding.idFrontUploaded
                          ? colors.darkTertiary
                          : colors.darkPrimary
                      }
                    />
                    <Text style={styles.uploadTitle}>Front Side</Text>
                    <Text
                      style={[
                        styles.uploadSub,
                        partnerOnboarding.idFrontUploaded && styles.uploadSubDone,
                      ]}
                    >
                      {partnerOnboarding.idFrontUploaded
                        ? 'Uploaded'
                        : 'Tap to upload'}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() =>
                      updatePartnerOnboarding({
                        idBackUploaded: !partnerOnboarding.idBackUploaded,
                      })
                    }
                    style={[
                      styles.uploadBox,
                      partnerOnboarding.idBackUploaded && styles.uploadBoxDone,
                    ]}
                  >
                    <MaterialIcons
                      name={
                        partnerOnboarding.idBackUploaded
                          ? 'check-circle'
                          : 'upload-file'
                      }
                      size={24}
                      color={
                        partnerOnboarding.idBackUploaded
                          ? colors.darkTertiary
                          : colors.darkPrimary
                      }
                    />
                    <Text style={styles.uploadTitle}>Back Side</Text>
                    <Text
                      style={[
                        styles.uploadSub,
                        partnerOnboarding.idBackUploaded && styles.uploadSubDone,
                      ]}
                    >
                      {partnerOnboarding.idBackUploaded
                        ? 'Uploaded'
                        : 'Tap to upload'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>

            {/* GSTIN Details */}
            <View style={styles.sectionWrap}>
              <View style={styles.rowBetween}>
                <Text style={styles.sectionHeader}>GSTIN DETAILS</Text>
                <View
                  style={[
                    styles.statusBadge,
                    gstValid && styles.statusBadgeValid,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusBadgeText,
                      gstValid && styles.statusBadgeTextValid,
                    ]}
                  >
                    {gstValid ? 'Valid Format' : '15-char required'}
                  </Text>
                </View>
              </View>

              <View style={styles.card}>
                <TextInput
                  value={partnerOnboarding.gstin}
                  onChangeText={(val) =>
                    updatePartnerOnboarding({ gstin: val.toUpperCase() })
                  }
                  maxLength={15}
                  autoCapitalize="characters"
                  placeholder="15-character GSTIN"
                  placeholderTextColor={colors.darkOutline}
                  style={styles.gstInput}
                />

                <Pressable
                  onPress={() =>
                    updatePartnerOnboarding({
                      gstinExempt: !partnerOnboarding.gstinExempt,
                    })
                  }
                  style={styles.checkboxRow}
                >
                  <View
                    style={[
                      styles.checkboxBox,
                      partnerOnboarding.gstinExempt && styles.checkboxBoxChecked,
                    ]}
                  >
                    {partnerOnboarding.gstinExempt && (
                      <MaterialIcons
                        name="check"
                        size={14}
                        color={colors.darkSurfaceContainerLowest}
                      />
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>
                    My business is exempt (under ₹20L annual turnover)
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Other Business Documents */}
            <View style={styles.sectionWrap}>
              <Text style={styles.sectionHeader}>OTHER BUSINESS DOCUMENTS</Text>
              <View style={styles.docList}>
                <Pressable onPress={handleToggleTradeDoc} style={styles.docRow}>
                  <View style={styles.docIconBox}>
                    <MaterialIcons
                      name="store"
                      size={20}
                      color={colors.darkPrimary}
                    />
                  </View>
                  <View style={styles.docBody}>
                    <Text style={styles.docTitle} numberOfLines={1}>
                      Shop &amp; Establishment / Trade Licence
                    </Text>
                    <Text style={styles.docSubReady} numberOfLines={1}>
                      {partnerOnboarding.tradeDocName}
                    </Text>
                  </View>
                  <MaterialIcons
                    name="file-upload"
                    size={20}
                    color={colors.darkOnSurfaceVariant}
                  />
                </Pressable>

                <Pressable onPress={handleToggleHygieneDoc} style={styles.docRow}>
                  <View style={styles.docIconBox}>
                    <MaterialIcons
                      name="health-and-safety"
                      size={20}
                      color={
                        hasHygieneFile
                          ? colors.darkTertiary
                          : colors.darkOnSurfaceVariant
                      }
                    />
                  </View>
                  <View style={styles.docBody}>
                    <Text style={styles.docTitle} numberOfLines={1}>
                      Hygiene / Municipal Certificate
                    </Text>
                    <Text
                      style={hasHygieneFile ? styles.docSubReady : styles.docSubMuted}
                      numberOfLines={1}
                    >
                      {partnerOnboarding.hygieneDocName}
                    </Text>
                  </View>
                  <MaterialIcons
                    name="file-upload"
                    size={20}
                    color={colors.darkOnSurfaceVariant}
                  />
                </Pressable>
              </View>
            </View>
          </ScrollView>

          <View
            style={[
              styles.footer,
              { paddingBottom: Math.max(12, insets.bottom + 8) },
            ]}
          >
            <Pressable
              onPress={() => navigation.navigate('PartnerOnboardBank')}
              style={styles.ctaBtn}
            >
              <Text style={styles.ctaText}>Continue to Bank Verification</Text>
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
  sectionWrap: { gap: 10 },
  sectionHeader: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    letterSpacing: 0.9,
    color: colors.darkOnSurfaceVariant,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  card: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 12,
  },
  fieldGroup: { gap: 6 },
  fieldLabel: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurfaceVariant,
  },
  selectBox: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: {
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  pickerMenu: {
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    overflow: 'hidden',
  },
  pickerItem: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.5)',
  },
  pickerItemActive: {
    backgroundColor: 'rgba(228, 153, 125, 0.12)',
  },
  pickerItemText: {
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  pickerItemTextActive: {
    fontFamily: fonts.bold,
    color: colors.darkPrimary,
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
  uploadGrid: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 2,
  },
  uploadBox: {
    flex: 1,
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    gap: 6,
  },
  uploadBoxDone: {
    borderColor: 'rgba(140, 211, 204, 0.5)',
  },
  uploadTitle: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  uploadSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  uploadSubDone: {
    color: colors.darkTertiary,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  statusBadgeValid: {
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderColor: 'rgba(140, 211, 204, 0.3)',
  },
  statusBadgeText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurfaceVariant,
  },
  statusBadgeTextValid: {
    color: colors.darkTertiary,
  },
  gstInput: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.monoMd,
    color: colors.darkOnSurface,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkboxBox: {
    width: 18,
    height: 18,
    borderRadius: radii.sm,
    borderWidth: 1.5,
    borderColor: colors.darkOutlineVariant,
    backgroundColor: colors.darkSurfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxBoxChecked: {
    backgroundColor: colors.darkPrimary,
    borderColor: colors.darkPrimary,
  },
  checkboxLabel: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  docList: { gap: 8 },
  docRow: {
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  docIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docBody: { flex: 1, gap: 2 },
  docTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  docSubReady: {
    ...typography.bodySm,
    color: colors.darkTertiary,
  },
  docSubMuted: {
    ...typography.bodySm,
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
