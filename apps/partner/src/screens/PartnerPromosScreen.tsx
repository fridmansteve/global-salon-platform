import React, { useState } from 'react';
import {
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
import { PartnerSubHeader } from '../components/PartnerSubHeader';
import { usePartnerState } from '../context/PartnerStateContext';
import type { PartnerStackParamList } from '../navigation/types';
import { colors, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<PartnerStackParamList, 'PartnerPromos'>;

export function PartnerPromosScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { promos, togglePromoLive, addPromo } = usePartnerState();

  const [modalOpen, setModalOpen] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [titleInput, setTitleInput] = useState('');

  const handlePublish = () => {
    if (!codeInput.trim() || !titleInput.trim()) return;
    addPromo(codeInput, titleInput);
    setCodeInput('');
    setTitleInput('');
    setModalOpen(false);
  };

  return (
    <GlowBackground variant="home">
      <PartnerSubHeader
        title="Studio Promos"
        subtitle="Boost Off-Peak Bookings"
        onBack={() => navigation.goBack()}
        rightButton={{ label: '+ Create', onPress: () => setModalOpen(true) }}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 48 + insets.bottom },
        ]}
      >
        {promos.map((pr) => (
          <View
            key={pr.id}
            style={[styles.card, pr.featured && styles.cardFeatured]}
          >
            <View style={styles.topRow}>
              <View
                style={[
                  styles.codePill,
                  pr.featured ? styles.codePillPrimary : styles.codePillDefault,
                ]}
              >
                <Text
                  style={[
                    styles.codeText,
                    { color: pr.featured ? colors.darkPrimary : colors.darkOnSurface },
                  ]}
                >
                  {pr.code}
                </Text>
              </View>

              <Pressable
                onPress={() => togglePromoLive(pr.id)}
                style={[
                  styles.toggleBtn,
                  pr.live ? styles.toggleBtnLive : styles.toggleBtnPaused,
                ]}
              >
                <Text
                  style={[
                    styles.toggleText,
                    { color: pr.live ? colors.darkTertiary : colors.darkOnSurfaceVariant },
                  ]}
                >
                  {pr.live ? 'Live' : 'Paused'}
                </Text>
              </Pressable>
            </View>

            <Text style={styles.promoTitle}>{pr.title}</Text>
            <Text style={styles.promoSub}>{pr.subtitle}</Text>
          </View>
        ))}
      </ScrollView>

      <Modal
        visible={modalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Studio Offer</Text>
              <Pressable onPress={() => setModalOpen(false)} style={styles.closeBtn}>
                <MaterialIcons name="close" size={18} color={colors.darkOnSurface} />
              </Pressable>
            </View>
            <TextInput
              value={codeInput}
              onChangeText={setCodeInput}
              placeholder="Promo Code (e.g., NEWYEAR25)"
              placeholderTextColor={colors.darkOnSurfaceVariant}
              autoCapitalize="characters"
              style={[styles.input, styles.monoInput]}
            />
            <TextInput
              value={titleInput}
              onChangeText={setTitleInput}
              placeholder="Offer title (e.g., 25% Off Hair Spa)"
              placeholderTextColor={colors.darkOnSurfaceVariant}
              style={styles.input}
            />
            <Pressable onPress={handlePublish} style={styles.submitBtn}>
              <Text style={styles.submitBtnText}>Publish Offer</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: 12,
  },
  card: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 10,
  },
  cardFeatured: {
    borderColor: 'rgba(228, 153, 125, 0.30)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  codePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  codePillPrimary: {
    backgroundColor: 'rgba(228, 153, 125, 0.15)',
    borderColor: 'rgba(228, 153, 125, 0.30)',
  },
  codePillDefault: {
    backgroundColor: colors.darkSurfaceContainer,
    borderColor: colors.darkOutlineVariant,
  },
  codeText: {
    ...typography.monoMd,
  },
  toggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  toggleBtnLive: {
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  toggleBtnPaused: {
    backgroundColor: colors.darkSurfaceContainer,
    borderColor: colors.darkOutlineVariant,
  },
  toggleText: {
    ...typography.labelSm,
  },
  promoTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  promoSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 15, 14, 0.90)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: spacing.gutterMd,
  },
  modalCard: {
    width: '100%',
    maxWidth: 358,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    padding: 16,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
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
  submitBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
  },
  submitBtnText: {
    ...typography.labelMd,
    color: colors.darkSurfaceContainerLowest,
  },
});
