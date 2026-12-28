import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { PartnerSubHeader } from '../components/PartnerSubHeader';
import { usePartnerState } from '../context/PartnerStateContext';
import { INITIAL_GALLERY_PHOTOS } from '../data/partnerData';
import type { PartnerStackParamList } from '../navigation/types';
import { colors, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<PartnerStackParamList, 'PartnerGallery'>;

const ALL_AMENITIES = [
  'Air Conditioned',
  'Free Wi-Fi',
  'Valet Parking',
  'Wheelchair Access',
  '6 Styling Chairs',
];

export function PartnerGalleryScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    studioName,
    studioPhone,
    studioAddress,
    coverPhotoId,
    setCoverPhotoId,
    amenities,
    toggleAmenity,
    saveStudioProfile,
  } = usePartnerState();

  const [nameInput, setNameInput] = useState(studioName);
  const [phoneInput, setPhoneInput] = useState(studioPhone);
  const [addrInput, setAddrInput] = useState(studioAddress);
  const [extraAdded, setExtraAdded] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);

  const visiblePhotos = extraAdded
    ? INITIAL_GALLERY_PHOTOS
    : INITIAL_GALLERY_PHOTOS.slice(0, 4);

  const activeCover =
    visiblePhotos.find((p) => p.id === coverPhotoId) || visiblePhotos[0];

  const handleSaveProfile = () => {
    saveStudioProfile(nameInput, phoneInput, addrInput);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2500);
  };

  return (
    <GlowBackground variant="home">
      <PartnerSubHeader
        title="Studio Info & Gallery"
        subtitle="Profile & Photos"
        onBack={() => navigation.goBack()}
        rightBadge={{ label: 'Unisex', tone: 'neutral' }}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 108 + insets.bottom },
        ]}
      >
        {/* Cover Photo Preview */}
        <View style={styles.coverWrap}>
          <Image source={activeCover.source} style={styles.coverImg} />
          <View style={styles.coverFooter}>
            <Text style={styles.coverLabel}>Primary Cover Photo</Text>
            <View style={styles.liveBadge}>
              <Text style={styles.liveBadgeText}>Live on App</Text>
            </View>
          </View>
        </View>

        {/* Gallery Grid */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>STUDIO PHOTOS (TAP TO SET COVER)</Text>
            <Pressable
              onPress={() => {
                setExtraAdded(true);
                setCoverPhotoId(INITIAL_GALLERY_PHOTOS[4].id);
              }}
            >
              <Text style={styles.uploadLink}>+ Upload</Text>
            </Pressable>
          </View>

          <View style={styles.grid}>
            {visiblePhotos.map((photo) => {
              const isCover = photo.id === activeCover.id;
              return (
                <Pressable
                  key={photo.id}
                  onPress={() => setCoverPhotoId(photo.id)}
                  style={[styles.gridTile, isCover && styles.gridTileSelected]}
                >
                  <Image source={photo.source} style={styles.gridImg} />
                  {isCover ? (
                    <View style={styles.coverTag}>
                      <Text style={styles.coverTagText}>Cover</Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Location & Reception */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>LOCATION &amp; RECEPTION</Text>
          <View style={styles.formCard}>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Studio Display Name</Text>
              <TextInput
                value={nameInput}
                onChangeText={setNameInput}
                style={styles.input}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Reception Phone</Text>
              <TextInput
                value={phoneInput}
                onChangeText={setPhoneInput}
                keyboardType="phone-pad"
                style={[styles.input, styles.monoInput]}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Building &amp; Street Address</Text>
              <TextInput
                value={addrInput}
                onChangeText={setAddrInput}
                multiline
                numberOfLines={2}
                style={[styles.input, styles.textArea]}
              />
            </View>
          </View>
        </View>

        {/* Studio Amenities */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>STUDIO AMENITIES</Text>
          <View style={styles.amenitiesWrap}>
            {ALL_AMENITIES.map((label) => {
              const active = amenities.includes(label);
              return (
                <Pressable
                  key={label}
                  onPress={() => toggleAmenity(label)}
                  style={[
                    styles.amenityChip,
                    active ? styles.amenityActive : styles.amenityInactive,
                  ]}
                >
                  <Text
                    style={[
                      styles.amenityText,
                      {
                        color: active
                          ? colors.darkPrimary
                          : colors.darkOnSurfaceVariant,
                      },
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {toastVisible ? (
          <View style={styles.toast}>
            <Text style={styles.toastText}>Studio profile &amp; gallery updated!</Text>
          </View>
        ) : null}
      </ScrollView>

      <View
        style={[
          styles.stickyFooter,
          { paddingBottom: Math.max(12, insets.bottom + 8) },
        ]}
      >
        <Pressable onPress={handleSaveProfile} style={styles.saveCta}>
          <Text style={styles.saveCtaText}>Save Studio Profile</Text>
        </Pressable>
      </View>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: spacing.gutterLg,
  },
  coverWrap: {
    borderRadius: radii.default,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    position: 'relative',
  },
  coverImg: {
    width: '100%',
    height: 160,
  },
  coverFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 12,
    backgroundColor: 'rgba(18, 15, 14, 0.90)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 52, 48, 0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  coverLabel: {
    ...typography.labelSm,
    color: colors.darkOnSurface,
  },
  liveBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  liveBadgeText: {
    ...typography.labelSm,
    color: colors.darkTertiary,
  },
  sectionBlock: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    ...typography.labelMd,
    letterSpacing: 0.8,
    color: colors.darkOnSurfaceVariant,
  },
  uploadLink: {
    ...typography.labelSm,
    color: colors.darkPrimary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  gridTile: {
    width: '48.5%',
    borderRadius: radii.default,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    position: 'relative',
  },
  gridTileSelected: {
    borderWidth: 2,
    borderColor: colors.darkPrimary,
  },
  gridImg: {
    width: '100%',
    height: 96,
  },
  coverTag: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(18, 15, 14, 0.90)',
  },
  coverTagText: {
    ...typography.labelSm,
    color: colors.darkPrimary,
  },
  formCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 12,
  },
  field: {
    gap: 4,
  },
  fieldLabel: {
    ...typography.labelSm,
    color: colors.darkOnSurfaceVariant,
  },
  input: {
    width: '100%',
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
    ...typography.monoMd,
  },
  textArea: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  amenitiesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amenityChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.md,
  },
  amenityActive: {
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 2,
    borderColor: colors.darkPrimary,
  },
  amenityInactive: {
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  amenityText: {
    ...typography.labelSm,
  },
  toast: {
    padding: 12,
    borderRadius: radii.default,
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.30)',
    alignItems: 'center',
  },
  toastText: {
    ...typography.labelMd,
    color: colors.darkTertiary,
  },
  stickyFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.gutterMd,
    paddingTop: 12,
    backgroundColor: 'rgba(18, 15, 14, 0.95)',
    borderTopWidth: 1,
    borderTopColor: colors.darkOutlineVariant,
  },
  saveCta: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
  },
  saveCtaText: {
    ...typography.labelLg,
    color: colors.darkSurfaceContainerLowest,
  },
});
