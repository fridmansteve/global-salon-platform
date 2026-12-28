import React, { useMemo, useState } from 'react';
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
import { PartnerSubHeader } from '../components/PartnerSubHeader';
import { usePartnerState } from '../context/PartnerStateContext';
import type { PartnerStackParamList } from '../navigation/types';
import { colors, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<PartnerStackParamList, 'PartnerStylists'>;

export function PartnerStylistsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { stylists, toggleStylistDuty, addStylist } = usePartnerState();

  const [modalOpen, setModalOpen] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [roleInput, setRoleInput] = useState('');

  const onDutyCount = useMemo(
    () => stylists.filter((s) => s.onDuty).length,
    [stylists]
  );

  const handleAdd = () => {
    if (!nameInput.trim()) return;
    addStylist(nameInput, roleInput);
    setNameInput('');
    setRoleInput('');
    setModalOpen(false);
  };

  return (
    <GlowBackground variant="home">
      <PartnerSubHeader
        title="Stylists & Shifts"
        subtitle={`${onDutyCount} Active Today`}
        onBack={() => navigation.goBack()}
        rightButton={{ label: '+ Add', onPress: () => setModalOpen(true) }}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 48 + insets.bottom },
        ]}
      >
        {stylists.length === 0 && (
          <View style={styles.card}>
            <Text style={styles.name}>No stylists added yet</Text>
            <Text style={styles.role}>
              Tap + Add above to roster your studio stylists so customers can pick chairs at checkout.
            </Text>
          </View>
        )}
        {stylists.map((st) => {
          const badgeStyle =
            st.statusTone === 'primary'
              ? {
                  bg: 'rgba(228, 153, 125, 0.15)',
                  border: 'rgba(228, 153, 125, 0.30)',
                  text: colors.darkPrimary,
                }
              : st.statusTone === 'tertiary'
              ? {
                  bg: 'rgba(140, 211, 204, 0.15)',
                  border: 'rgba(140, 211, 204, 0.30)',
                  text: colors.darkTertiary,
                }
              : {
                  bg: colors.darkSurfaceContainer,
                  border: colors.darkOutlineVariant,
                  text: colors.darkOnSurfaceVariant,
                };

          return (
            <View key={st.id} style={styles.card}>
              <View style={styles.topRow}>
                <View style={styles.identity}>
                  {st.avatar ? (
                    <Image source={st.avatar} style={styles.avatar} />
                  ) : (
                    <View style={styles.avatarFallback}>
                      <MaterialIcons name="person" size={22} color={colors.darkPrimary} />
                    </View>
                  )}
                  <View style={styles.infoCol}>
                    <Text style={styles.name} numberOfLines={1}>
                      {st.name}
                    </Text>
                    <Text style={styles.role} numberOfLines={1}>
                      {st.role}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.statusPill,
                    { backgroundColor: badgeStyle.bg, borderColor: badgeStyle.border },
                  ]}
                >
                  <Text style={[styles.statusText, { color: badgeStyle.text }]}>
                    {st.statusLabel}
                  </Text>
                </View>
              </View>

              <View style={styles.bottomRow}>
                <Text style={styles.shiftText}>{st.shift}</Text>
                <Pressable
                  onPress={() => toggleStylistDuty(st.id)}
                  style={[
                    styles.dutyBtn,
                    st.onDuty ? styles.dutyBtnOn : styles.dutyBtnOff,
                  ]}
                >
                  <Text
                    style={[
                      styles.dutyText,
                      st.onDuty ? styles.dutyTextOn : styles.dutyTextOff,
                    ]}
                  >
                    {st.onDuty ? 'On Duty' : 'Off Duty'}
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        })}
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
              <Text style={styles.modalTitle}>Add Stylist</Text>
              <Pressable onPress={() => setModalOpen(false)} style={styles.closeBtn}>
                <MaterialIcons name="close" size={18} color={colors.darkOnSurface} />
              </Pressable>
            </View>

            <TextInput
              value={nameInput}
              onChangeText={setNameInput}
              placeholder="Stylist full name"
              placeholderTextColor={colors.darkOnSurfaceVariant}
              style={styles.input}
            />
            <TextInput
              value={roleInput}
              onChangeText={setRoleInput}
              placeholder="Specialty (e.g., Colourist)"
              placeholderTextColor={colors.darkOnSurfaceVariant}
              style={styles.input}
            />

            <Pressable onPress={handleAdd} style={styles.submitBtn}>
              <Text style={styles.submitBtnText}>Add to Team</Text>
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
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  identity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  avatarFallback: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCol: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  role: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  statusText: {
    ...typography.labelSm,
  },
  bottomRow: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 52, 48, 0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  shiftText: {
    ...typography.monoMd,
    color: colors.darkOnSurfaceVariant,
  },
  dutyBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  dutyBtnOn: {
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  dutyBtnOff: {
    backgroundColor: colors.darkSurfaceContainer,
    borderColor: colors.darkOutlineVariant,
  },
  dutyText: {
    ...typography.labelSm,
  },
  dutyTextOn: {
    color: colors.darkTertiary,
  },
  dutyTextOff: {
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
