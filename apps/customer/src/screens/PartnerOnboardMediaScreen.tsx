import React, { useState } from 'react';
import {
  Image,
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
  PARTNER_PHOTO_MAP,
  STUDIO_PHOTO_CHOICES,
  type PartnerPhotoPresetKey,
} from '../data/partnerOnboardingData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PartnerOnboardMedia'>;

const SAMPLE_CARDS: { key: PartnerPhotoPresetKey; caption: string }[] = [
  { key: 'indiranagar', caption: 'Bright chairs' },
  { key: 'koramangala', caption: 'Clean mirrors' },
  { key: 'jayanagar', caption: 'Reception desk' },
  { key: 'hero_spa', caption: 'Wash & spa' },
];

export function PartnerOnboardMediaScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { partnerOnboarding, updatePartnerOnboarding } = useAppState();
  const [tipsVisible, setTipsVisible] = useState(true);

  const cycleSlotPhoto = (slot: 'interiorKey' | 'receptionKey' | 'washKey') => {
    const current = partnerOnboarding.photos[slot];
    const idx = STUDIO_PHOTO_CHOICES.findIndex((c) => c.key === current);
    const nextKey =
      STUDIO_PHOTO_CHOICES[(idx + 1) % STUDIO_PHOTO_CHOICES.length].key;
    updatePartnerOnboarding({
      photos: {
        ...partnerOnboarding.photos,
        [slot]: nextKey,
        ...(slot === 'washKey' ? { washAdded: true } : {}),
      },
    });
  };

  return (
    <GlowBackground>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.flex}>
          <PartnerOnboardHeader
            title="Photos & Reception"
            subtitle="Studio Gallery & Contact"
            badgeText="3 / 7"
            progressPercent={42.9}
            onBack={() => navigation.goBack()}
            backAccessibilityLabel="Back to Step 2"
          />

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: 108 + Math.max(0, insets.bottom) },
            ]}
          >
            {/* Sample Photos & Tips */}
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <View style={styles.rowIconTitle}>
                  <MaterialIcons name="photo-library" size={20} color={colors.darkPrimary} />
                  <Text style={styles.cardTitle}>Sample Photos &amp; Tips</Text>
                </View>
                <Pressable onPress={() => setTipsVisible((v) => !v)}>
                  <Text style={styles.toggleTipsText}>
                    {tipsVisible ? 'Hide' : 'Show Tips'}
                  </Text>
                </Pressable>
              </View>

              {tipsVisible && (
                <View style={styles.tipsBody}>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.sampleRow}
                  >
                    {SAMPLE_CARDS.map((card) => (
                      <View key={card.key} style={styles.sampleItem}>
                        <Image
                          source={PARTNER_PHOTO_MAP[card.key]}
                          style={styles.sampleImg}
                        />
                        <Text style={styles.sampleCaption} numberOfLines={1}>
                          {card.caption}
                        </Text>
                      </View>
                    ))}
                  </ScrollView>

                  <View style={styles.tipList}>
                    <View style={styles.tipRow}>
                      <MaterialIcons name="check" size={15} color={colors.darkTertiary} />
                      <Text style={styles.tipText}>
                        Shoot horizontally in daylight or warm studio lighting.
                      </Text>
                    </View>
                    <View style={styles.tipRow}>
                      <MaterialIcons name="check" size={15} color={colors.darkTertiary} />
                      <Text style={styles.tipText}>
                        Avoid text overlays, logos, or collage frames.
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </View>

            {/* Upload Salon Images (Min 3) */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>UPLOAD SALON IMAGES (MIN 3)</Text>

              <View style={styles.slotCard}>
                <View style={styles.slotLeft}>
                  <Image
                    source={PARTNER_PHOTO_MAP[partnerOnboarding.photos.interiorKey]}
                    style={styles.slotThumb}
                  />
                  <View style={styles.slotText}>
                    <Text style={styles.slotTitle} numberOfLines={1}>
                      Styling Chairs &amp; Interior
                    </Text>
                    <Text style={styles.slotStatus}>Uploaded · Cover Photo</Text>
                  </View>
                </View>
                <Pressable
                  onPress={() => cycleSlotPhoto('interiorKey')}
                  style={styles.replaceBtn}
                >
                  <Text style={styles.replaceText}>Replace</Text>
                </Pressable>
              </View>

              <View style={styles.slotCard}>
                <View style={styles.slotLeft}>
                  <Image
                    source={PARTNER_PHOTO_MAP[partnerOnboarding.photos.receptionKey]}
                    style={styles.slotThumb}
                  />
                  <View style={styles.slotText}>
                    <Text style={styles.slotTitle} numberOfLines={1}>
                      Reception &amp; Waiting
                    </Text>
                    <Text style={styles.slotStatus}>Uploaded · High Res</Text>
                  </View>
                </View>
                <Pressable
                  onPress={() => cycleSlotPhoto('receptionKey')}
                  style={styles.replaceBtn}
                >
                  <Text style={styles.replaceText}>Replace</Text>
                </Pressable>
              </View>

              <Pressable
                onPress={() => cycleSlotPhoto('washKey')}
                style={styles.slot3Dashed}
              >
                {partnerOnboarding.photos.washAdded && (
                  <Image
                    source={PARTNER_PHOTO_MAP[partnerOnboarding.photos.washKey]}
                    style={styles.slotThumb}
                  />
                )}
                <MaterialIcons
                  name="add-photo-alternate"
                  size={22}
                  color={colors.darkPrimary}
                />
                <Text style={styles.slot3Label}>
                  {partnerOnboarding.photos.washAdded
                    ? 'Wash / Spa Photo Added · Tap to Swap'
                    : 'Upload Wash / Spa Area Photo'}
                </Text>
              </Pressable>
            </View>

            {/* Reception Number */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>SALON RECEPTION NUMBER</Text>
              <View style={styles.card}>
                <View style={styles.phoneRow}>
                  <View style={styles.prefixBox}>
                    <Text style={styles.prefixText}>+91</Text>
                  </View>
                  <TextInput
                    value={partnerOnboarding.receptionPhone}
                    onChangeText={(val) =>
                      updatePartnerOnboarding({
                        receptionPhone: val.replace(/\D/g, '').slice(0, 10),
                      })
                    }
                    keyboardType="phone-pad"
                    maxLength={10}
                    placeholder="Reception desk or mobile"
                    placeholderTextColor={colors.darkOutline}
                    style={styles.phoneInput}
                  />
                </View>

                <Pressable
                  onPress={() =>
                    updatePartnerOnboarding({
                      whatsappAlerts: !partnerOnboarding.whatsappAlerts,
                    })
                  }
                  style={styles.checkRow}
                >
                  <View
                    style={[
                      styles.checkbox,
                      partnerOnboarding.whatsappAlerts && styles.checkboxActive,
                    ]}
                  >
                    {partnerOnboarding.whatsappAlerts && (
                      <MaterialIcons
                        name="check"
                        size={13}
                        color={colors.darkSurfaceContainerLowest}
                      />
                    )}
                  </View>
                  <Text style={styles.checkLabel}>
                    Enable WhatsApp booking alerts on this number
                  </Text>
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
              onPress={() => navigation.navigate('PartnerOnboardEmail')}
              style={styles.ctaBtn}
            >
              <Text style={styles.ctaText}>Continue to Email Verification</Text>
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
  rowIconTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  toggleTipsText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkPrimary,
  },
  tipsBody: { gap: 12 },
  sampleRow: { gap: 8 },
  sampleItem: { width: 112, gap: 4 },
  sampleImg: {
    width: 112,
    height: 80,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  sampleCaption: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  tipList: { gap: 6 },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tipText: {
    flex: 1,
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
  slotCard: {
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  slotLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  slotThumb: {
    width: 64,
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  slotText: { flex: 1, minWidth: 0 },
  slotTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  slotStatus: {
    ...typography.bodySm,
    color: colors.darkTertiary,
  },
  replaceBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  replaceText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  slot3Dashed: {
    padding: 16,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  slot3Label: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  prefixBox: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  prefixText: {
    ...typography.monoMd,
    color: colors.darkOnSurface,
  },
  phoneInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.monoMd,
    color: colors.darkOnSurface,
  },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: {
    backgroundColor: colors.darkPrimary,
    borderColor: colors.darkPrimary,
  },
  checkLabel: {
    flex: 1,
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
