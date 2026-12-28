import React, { useRef, useState } from 'react';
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
import * as Location from 'expo-location';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { PartnerOnboardHeader } from '../components/PartnerOnboardHeader';
import { useAppState } from '../context/AppStateContext';
import {
  OTHER_BOOKING_PLATFORMS,
  type PartnerSalonType,
} from '../data/partnerOnboardingData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PartnerOnboardType'>;

const SALON_TYPES: {
  id: PartnerSalonType;
  label: string;
  sub: string;
  icon: keyof typeof MaterialIcons.glyphMap;
}[] = [
  { id: 'mens', label: "Men's", sub: 'Grooming', icon: 'face' },
  { id: 'womens', label: "Women's", sub: 'Beauty & Spa', icon: 'spa' },
  { id: 'unisex', label: 'Unisex', sub: 'All-inclusive', icon: 'groups' },
];

export function PartnerOnboardTypeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    partnerOnboarding,
    updatePartnerOnboarding,
    updatePartnerAddress,
    togglePartnerPlatform,
  } = useAppState();
  const [locating, setLocating] = useState(false);
  const buildingRef = useRef<{ focus: () => void } | null>(null);

  const handleFetchGps = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const places = await Location.reverseGeocodeAsync({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        const first = places[0];
        if (first) {
          updatePartnerAddress({
            street: [first.street, first.name].filter(Boolean).join(', ') || '100 Feet Road, near Indiranagar Metro',
            area: first.district || first.subregion || 'Indiranagar',
            pin: first.postalCode || '560038',
            city: [first.city || 'Bengaluru', first.region || 'Karnataka'].filter(Boolean).join(', '),
            gpsPinned: true,
          });
          setLocating(false);
          buildingRef.current?.focus();
          return;
        }
      }
    } catch {
      // Fallback gracefully to studio default GPS coordinates
    }
    updatePartnerAddress({
      street: '100 Feet Road, near Indiranagar Metro',
      area: 'Indiranagar',
      pin: '560038',
      city: 'Bengaluru, Karnataka',
      gpsPinned: true,
    });
    setLocating(false);
    buildingRef.current?.focus();
  };

  const handleManual = () => {
    updatePartnerAddress({ gpsPinned: false });
    buildingRef.current?.focus();
  };

  const handleContinue = () => {
    if (!partnerOnboarding.salonName.trim()) {
      updatePartnerOnboarding({ salonName: 'Atelier Hair Studio' });
    }
    navigation.navigate('PartnerOnboardCatalog');
  };

  return (
    <GlowBackground>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.flex}>
          <PartnerOnboardHeader
            title="Partner Onboarding"
            subtitle="Salon Type & Location"
            badgeText="1 / 7"
            progressPercent={14.3}
            onBack={() => navigation.goBack()}
            backAccessibilityLabel="Back to Terms"
          />

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: 108 + Math.max(0, insets.bottom) },
            ]}
          >
            {/* Salon Name */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>SALON NAME</Text>
              <TextInput
                value={partnerOnboarding.salonName}
                onChangeText={(salonName) => updatePartnerOnboarding({ salonName })}
                placeholder="e.g., Atelier Hair Studio"
                placeholderTextColor={colors.darkOnSurfaceVariant}
                style={styles.inputLg}
              />
            </View>

            {/* Salon Type */}
            <View style={styles.section}>
              <View style={styles.rowBetween}>
                <Text style={styles.sectionLabel}>SALON TYPE</Text>
                <Text style={styles.helperSmall}>Select one</Text>
              </View>
              <View style={styles.typeGrid}>
                {SALON_TYPES.map((t) => {
                  const active = partnerOnboarding.salonType === t.id;
                  return (
                    <Pressable
                      key={t.id}
                      onPress={() => updatePartnerOnboarding({ salonType: t.id })}
                      style={[
                        styles.typeCard,
                        active && styles.typeCardActive,
                      ]}
                    >
                      <View
                        style={[
                          styles.typeIconBox,
                          active && styles.typeIconBoxActive,
                        ]}
                      >
                        <MaterialIcons
                          name={t.icon}
                          size={20}
                          color={active ? colors.darkPrimary : colors.darkOnSurface}
                        />
                      </View>
                      <Text style={styles.typeTitle} numberOfLines={1}>
                        {t.label}
                      </Text>
                      <Text
                        style={[styles.typeSub, active && styles.typeSubActive]}
                        numberOfLines={1}
                      >
                        {t.sub}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Salon Location */}
            <View style={styles.section}>
              <View style={styles.rowBetween}>
                <Text style={styles.sectionLabel}>SALON LOCATION</Text>
                {partnerOnboarding.address.gpsPinned && (
                  <View style={styles.gpsBadge}>
                    <MaterialIcons name="check-circle" size={13} color={colors.darkTertiary} />
                    <Text style={styles.gpsBadgeText}>GPS Pinned</Text>
                  </View>
                )}
              </View>

              <View style={styles.twoColRow}>
                <Pressable onPress={handleFetchGps} style={styles.gpsBtn}>
                  <MaterialIcons
                    name={locating ? 'sync' : 'my-location'}
                    size={18}
                    color={colors.darkSurfaceContainerLowest}
                  />
                  <Text style={styles.gpsBtnText}>
                    {locating
                      ? 'Locating...'
                      : partnerOnboarding.address.gpsPinned
                      ? 'GPS Updated'
                      : 'Fetch GPS'}
                  </Text>
                </Pressable>

                <Pressable onPress={handleManual} style={styles.manualBtn}>
                  <MaterialIcons
                    name="edit-location-alt"
                    size={18}
                    color={colors.darkOnSurface}
                  />
                  <Text style={styles.manualBtnText}>Enter Manually</Text>
                </Pressable>
              </View>

              <View style={styles.infoNote}>
                <MaterialIcons name="info" size={18} color={colors.darkPrimary} />
                <Text style={styles.infoNoteText}>
                  Even when location is fetched automatically, please enter your exact building/shop number and floor for field verification.
                </Text>
              </View>

              <View style={styles.card}>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Building / Shop No. &amp; Floor *</Text>
                  <TextInput
                    ref={(el) => {
                      buildingRef.current = el as unknown as { focus: () => void } | null;
                    }}
                    value={partnerOnboarding.address.building}
                    onChangeText={(building) => updatePartnerAddress({ building })}
                    placeholder="e.g., Shop 12, Ground Floor"
                    placeholderTextColor={colors.darkOutline}
                    style={styles.fieldInput}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Street / Landmark *</Text>
                  <TextInput
                    value={partnerOnboarding.address.street}
                    onChangeText={(street) => updatePartnerAddress({ street })}
                    placeholder="Street name & landmark"
                    placeholderTextColor={colors.darkOutline}
                    style={styles.fieldInput}
                  />
                </View>

                <View style={styles.twoColRow}>
                  <View style={[styles.field, styles.flex]}>
                    <Text style={styles.fieldLabel}>Area / Locality *</Text>
                    <TextInput
                      value={partnerOnboarding.address.area}
                      onChangeText={(area) => updatePartnerAddress({ area })}
                      placeholder="Area"
                      placeholderTextColor={colors.darkOutline}
                      style={styles.fieldInput}
                    />
                  </View>

                  <View style={[styles.field, styles.flex]}>
                    <Text style={styles.fieldLabel}>Pincode *</Text>
                    <TextInput
                      value={partnerOnboarding.address.pin}
                      onChangeText={(val) =>
                        updatePartnerAddress({ pin: val.replace(/\D/g, '').slice(0, 6) })
                      }
                      keyboardType="number-pad"
                      maxLength={6}
                      placeholder="560038"
                      placeholderTextColor={colors.darkOutline}
                      style={[styles.fieldInput, styles.monoInput]}
                    />
                  </View>
                </View>

                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>City &amp; State *</Text>
                  <TextInput
                    value={partnerOnboarding.address.city}
                    onChangeText={(city) => updatePartnerAddress({ city })}
                    placeholder="City, State"
                    placeholderTextColor={colors.darkOutline}
                    style={styles.fieldInput}
                  />
                </View>
              </View>
            </View>

            {/* Other Booking Platforms */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>OTHER BOOKING PLATFORMS</Text>
              <View style={styles.card}>
                <Text style={styles.questionTitle}>
                  Are you partnered with any other booking platform?
                </Text>

                <View style={styles.twoColRow}>
                  <Pressable
                    onPress={() => updatePartnerOnboarding({ hasOtherPlatform: true })}
                    style={[
                      styles.toggleBtn,
                      partnerOnboarding.hasOtherPlatform
                        ? styles.toggleBtnActive
                        : styles.toggleBtnIdle,
                    ]}
                  >
                    <Text
                      style={[
                        styles.toggleText,
                        partnerOnboarding.hasOtherPlatform
                          ? styles.toggleTextActive
                          : styles.toggleTextIdle,
                      ]}
                    >
                      Yes, currently listed
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => updatePartnerOnboarding({ hasOtherPlatform: false })}
                    style={[
                      styles.toggleBtn,
                      !partnerOnboarding.hasOtherPlatform
                        ? styles.toggleBtnActive
                        : styles.toggleBtnIdle,
                    ]}
                  >
                    <Text
                      style={[
                        styles.toggleText,
                        !partnerOnboarding.hasOtherPlatform
                          ? styles.toggleTextActive
                          : styles.toggleTextIdle,
                      ]}
                    >
                      No, Kora only
                    </Text>
                  </Pressable>
                </View>

                {partnerOnboarding.hasOtherPlatform && (
                  <View style={styles.platformsWrap}>
                    <Text style={styles.helperSmall}>
                      Select platforms you use (helps us sync or migrate your menu):
                    </Text>
                    <View style={styles.chipsWrap}>
                      {OTHER_BOOKING_PLATFORMS.map((p) => {
                        const active = partnerOnboarding.otherPlatforms.includes(p);
                        return (
                          <Pressable
                            key={p}
                            onPress={() => togglePartnerPlatform(p)}
                            style={[styles.chip, active && styles.chipActive]}
                          >
                            <Text style={[styles.chipText, active && styles.chipTextActive]}>
                              {p}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                )}
              </View>
            </View>
          </ScrollView>

          <View
            style={[
              styles.footer,
              { paddingBottom: Math.max(12, insets.bottom + 8) },
            ]}
          >
            <Pressable onPress={handleContinue} style={styles.ctaBtn}>
              <Text style={styles.ctaText}>Continue to Services &amp; Stylists</Text>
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
  section: { gap: 10 },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionLabel: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    letterSpacing: 0.9,
    color: colors.darkOnSurfaceVariant,
  },
  helperSmall: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  inputLg: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodyLg,
    color: colors.darkOnSurface,
  },
  typeGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  typeCard: {
    flex: 1,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    gap: 8,
  },
  typeCardActive: {
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 2,
    borderColor: colors.darkPrimary,
  },
  typeIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeIconBoxActive: {
    backgroundColor: 'rgba(228, 153, 125, 0.15)',
    borderColor: 'rgba(228, 153, 125, 0.3)',
  },
  typeTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  typeSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  typeSubActive: { color: colors.darkPrimary },
  gpsBadge: {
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
  gpsBadgeText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkTertiary,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 8,
  },
  gpsBtn: {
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
  gpsBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
  manualBtn: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  manualBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  infoNote: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  infoNoteText: {
    flex: 1,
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
  field: { gap: 4 },
  fieldLabel: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurfaceVariant,
  },
  fieldInput: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  monoInput: {
    fontFamily: fonts.monoMedium,
  },
  questionTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleBtnActive: {
    backgroundColor: colors.darkOnSurface,
  },
  toggleBtnIdle: {
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  toggleText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
  },
  toggleTextActive: { color: colors.darkSurfaceContainerLowest },
  toggleTextIdle: { color: colors.darkOnSurface },
  platformsWrap: {
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 52, 48, 0.6)',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  chipActive: {
    backgroundColor: 'rgba(228, 153, 125, 0.15)',
    borderColor: colors.darkPrimary,
  },
  chipText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  chipTextActive: {
    color: colors.darkPrimary,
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
