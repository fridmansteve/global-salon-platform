import React, { useRef, useState } from 'react';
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
import { GlowBackground } from '../components/GlowBackground';
import { PartnerOnboardHeader } from '../components/PartnerOnboardHeader';
import { useAppState } from '../context/AppStateContext';
import {
  PARTNER_PHOTO_MAP,
  STYLIST_AVATAR_CHOICES,
  type PartnerPhotoPresetKey,
  type PartnerServiceItem,
} from '../data/partnerOnboardingData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PartnerOnboardCatalog'>;

export function PartnerOnboardCatalogScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    partnerOnboarding,
    togglePartnerService,
    setPartnerServicePrice,
    addPartnerStylist,
  } = useAppState();

  const [editingService, setEditingService] = useState<PartnerServiceItem | null>(null);
  const [priceDraft, setPriceDraft] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [avatarIdx, setAvatarIdx] = useState(0);
  const [avatarPicked, setAvatarPicked] = useState(false);
  const nameRef = useRef<{ focus: () => void } | null>(null);

  const selectedCount = partnerOnboarding.services.filter((s) => s.selected).length;

  const openPriceModal = (service: PartnerServiceItem) => {
    setEditingService(service);
    setPriceDraft(String(service.price));
  };

  const handleSavePrice = () => {
    if (!editingService) return;
    const val = parseInt(priceDraft.replace(/\D/g, ''), 10);
    if (!val || val < 50) return;
    setPartnerServicePrice(editingService.id, val);
    setEditingService(null);
  };

  const handleCyclePhoto = () => {
    setAvatarPicked(true);
    setAvatarIdx((prev) => (prev + 1) % STYLIST_AVATAR_CHOICES.length);
  };

  const handleAddStylist = () => {
    const cleanName = newName.trim();
    if (!cleanName) {
      nameRef.current?.focus();
      return;
    }
    const choice: PartnerPhotoPresetKey =
      STYLIST_AVATAR_CHOICES[avatarIdx]?.key || 'facial';
    addPartnerStylist({
      name: cleanName,
      role: newRole.trim() || 'Salon Stylist',
      photoKey: choice,
    });
    setNewName('');
    setNewRole('');
    setAvatarPicked(false);
  };

  return (
    <GlowBackground>
      <View style={styles.root}>
        <PartnerOnboardHeader
          title="Services & Stylists"
          subtitle="Menu & Team Setup"
          badgeText="2 / 7"
          progressPercent={28.6}
          onBack={() => navigation.goBack()}
          backAccessibilityLabel="Back to Step 1"
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 108 + Math.max(0, insets.bottom) },
          ]}
        >
          {/* Kora Service Catalog */}
          <View style={styles.section}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionLabel}>KORA SERVICE CATALOG</Text>
              <Text style={styles.countPrimary}>{selectedCount} selected</Text>
            </View>
            <Text style={styles.helperText}>
              Select services you offer and set your studio price. Durations are standardized by Kora.
            </Text>

            <View style={styles.grid}>
              {partnerOnboarding.services.map((svc) => (
                <View
                  key={svc.id}
                  style={[styles.svcCard, svc.selected && styles.svcCardSelected]}
                >
                  <Pressable
                    onPress={() => togglePartnerService(svc.id)}
                    style={styles.svcTop}
                  >
                    <View style={styles.svcTitleRow}>
                      <Text style={styles.svcName} numberOfLines={1}>
                        {svc.name}
                      </Text>
                      <MaterialIcons
                        name={svc.selected ? 'check-circle' : 'add-circle-outline'}
                        size={16}
                        color={svc.selected ? colors.darkPrimary : colors.darkOnSurfaceVariant}
                      />
                    </View>
                    <Text style={styles.svcMeta} numberOfLines={1}>
                      ₹{svc.price.toLocaleString('en-IN')} · {svc.duration}
                    </Text>
                  </Pressable>

                  {svc.selected && (
                    <Pressable
                      onPress={() => openPriceModal(svc)}
                      style={styles.setPriceBtn}
                    >
                      <Text style={styles.setPriceText}>Set Price</Text>
                    </Pressable>
                  )}
                </View>
              ))}
            </View>
          </View>

          {/* Stylists & Profile Photos */}
          <View style={styles.section}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionLabel}>STYLISTS &amp; PROFILE PHOTOS</Text>
              <Text style={styles.countTeal}>
                {partnerOnboarding.stylists.length} added
              </Text>
            </View>

            <View style={styles.listGap}>
              {partnerOnboarding.stylists.map((sty) => (
                <View key={sty.id} style={styles.stylistCard}>
                  <View style={styles.stylistLeft}>
                    <Image
                      source={PARTNER_PHOTO_MAP[sty.photoKey]}
                      style={styles.stylistImg}
                    />
                    <View style={styles.stylistInfo}>
                      <Text style={styles.stylistName} numberOfLines={1}>
                        {sty.name}
                      </Text>
                      <Text style={styles.stylistRole} numberOfLines={1}>
                        {sty.role}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.photoOkBadge}>
                    <Text style={styles.photoOkText}>Photo OK</Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Add Another Stylist */}
            <View style={styles.addCard}>
              <Text style={styles.addTitle}>Add Another Stylist</Text>
              <View style={styles.addRow}>
                <Pressable onPress={handleCyclePhoto} style={styles.photoPickerBox}>
                  {avatarPicked ? (
                    <Image
                      source={
                        PARTNER_PHOTO_MAP[
                          STYLIST_AVATAR_CHOICES[avatarIdx].key
                        ]
                      }
                      style={styles.pickerPreview}
                    />
                  ) : (
                    <MaterialIcons
                      name="add-a-photo"
                      size={20}
                      color={colors.darkOnSurfaceVariant}
                    />
                  )}
                </Pressable>

                <View style={styles.addInputs}>
                  <TextInput
                    ref={(el) => {
                      nameRef.current = el as unknown as { focus: () => void } | null;
                    }}
                    value={newName}
                    onChangeText={setNewName}
                    placeholder="Stylist full name"
                    placeholderTextColor={colors.darkOutline}
                    style={styles.addInput}
                  />
                  <TextInput
                    value={newRole}
                    onChangeText={setNewRole}
                    placeholder="Role (e.g., Hair Stylist)"
                    placeholderTextColor={colors.darkOutline}
                    style={styles.addInput}
                  />
                </View>
              </View>

              <Pressable onPress={handleAddStylist} style={styles.addBtn}>
                <Text style={styles.addBtnText}>+ Add Stylist to Team</Text>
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
            onPress={() => navigation.navigate('PartnerOnboardMedia')}
            style={styles.ctaBtn}
          >
            <Text style={styles.ctaText}>Continue to Salon Photos</Text>
            <MaterialIcons
              name="arrow-forward"
              size={18}
              color={colors.darkSurfaceContainerLowest}
            />
          </Pressable>
        </View>

        {/* Set Price Modal */}
        <Modal
          visible={Boolean(editingService)}
          transparent
          animationType="fade"
          onRequestClose={() => setEditingService(null)}
        >
          <View style={styles.modalOverlay}>
            <Pressable
              style={styles.modalBackdrop}
              onPress={() => setEditingService(null)}
            />
            <View style={styles.modalSheet}>
              <View style={styles.rowBetween}>
                <View style={styles.modalTitleWrap}>
                  <Text style={styles.modalTitle}>
                    {editingService?.name || 'Set Studio Price'}
                  </Text>
                  <Text style={styles.modalSub}>
                    Recommended: {editingService?.recommendedRange} ·{' '}
                    {editingService?.duration}
                  </Text>
                </View>
                <Pressable
                  onPress={() => setEditingService(null)}
                  style={styles.modalClose}
                >
                  <MaterialIcons name="close" size={18} color={colors.darkOnSurface} />
                </Pressable>
              </View>

              <View style={styles.priceInputWrap}>
                <Text style={styles.rupeePrefix}>₹</Text>
                <TextInput
                  value={priceDraft}
                  onChangeText={(val) => setPriceDraft(val.replace(/\D/g, ''))}
                  keyboardType="number-pad"
                  style={styles.priceInput}
                  autoFocus
                />
              </View>

              <Pressable onPress={handleSavePrice} style={styles.savePriceBtn}>
                <Text style={styles.savePriceText}>Save Price</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      </View>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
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
    gap: 8,
  },
  sectionLabel: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    letterSpacing: 0.9,
    color: colors.darkOnSurfaceVariant,
  },
  countPrimary: {
    ...typography.monoMd,
    color: colors.darkPrimary,
  },
  countTeal: {
    ...typography.monoMd,
    color: colors.darkTertiary,
  },
  helperText: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  svcCard: {
    width: '48.5%',
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 8,
  },
  svcCardSelected: {
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 2,
    borderColor: colors.darkPrimary,
  },
  svcTop: { gap: 4 },
  svcTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  svcName: {
    flex: 1,
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  svcMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  setPriceBtn: {
    paddingVertical: 5,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
  },
  setPriceText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkPrimary,
  },
  listGap: { gap: 8 },
  stylistCard: {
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
  stylistLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  stylistImg: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  stylistInfo: { flex: 1, minWidth: 0 },
  stylistName: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  stylistRole: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  photoOkBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.3)',
  },
  photoOkText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkTertiary,
  },
  addCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 12,
  },
  addTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  photoPickerBox: {
    width: 56,
    height: 56,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pickerPreview: { width: '100%', height: '100%' },
  addInputs: { flex: 1, gap: 8 },
  addInput: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  addBtn: {
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
  },
  addBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 15, 14, 0.88)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: spacing.gutterMd,
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalSheet: {
    width: '100%',
    maxWidth: 360,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    padding: 16,
    gap: 12,
  },
  modalTitleWrap: { flex: 1 },
  modalTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  modalSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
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
  priceInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  rupeePrefix: {
    ...typography.monoMd,
    color: colors.darkPrimary,
  },
  priceInput: {
    flex: 1,
    ...typography.monoMd,
    color: colors.darkOnSurface,
    padding: 0,
  },
  savePriceBtn: {
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
  },
  savePriceText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
});
