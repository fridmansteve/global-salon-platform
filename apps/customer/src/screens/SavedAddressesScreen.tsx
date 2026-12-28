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
import { INITIAL_ADDRESSES, type SavedAddressItem } from '../data/accountData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'SavedAddresses'>;

export function SavedAddressesScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [addresses, setAddresses] = useState<SavedAddressItem[]>(INITIAL_ADDRESSES);
  const [modalOpen, setModalOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [fullAddress, setFullAddress] = useState('');

  const setDefault = (id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  };

  const handleSave = () => {
    const l = label.trim();
    const a = fullAddress.trim();
    if (!l || !a) return;
    setAddresses((prev) => [
      ...prev,
      { id: `addr-${Date.now()}`, label: l, address: a, icon: 'location-on', isDefault: false },
    ]);
    setLabel('');
    setFullAddress('');
    setModalOpen(false);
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
            <Text style={styles.headerTitle}>Saved Addresses</Text>
          </View>
          <Pressable onPress={() => setModalOpen(true)} style={styles.addBtn}>
            <Text style={styles.addBtnText}>+ Add New</Text>
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 32 + Math.max(0, insets.bottom) },
          ]}
        >
          {addresses.map((addr) => (
            <View
              key={addr.id}
              style={[styles.card, addr.isDefault && styles.cardActive]}
            >
              <View style={styles.cardTop}>
                <View style={styles.titleRow}>
                  <View
                    style={[
                      styles.iconBox,
                      addr.isDefault && styles.iconBoxActive,
                    ]}
                  >
                    <MaterialIcons
                      name={addr.icon}
                      size={18}
                      color={
                        addr.isDefault
                          ? colors.darkSurfaceContainerLowest
                          : colors.darkOnSurface
                      }
                    />
                  </View>
                  <Text style={styles.addrLabel}>{addr.label}</Text>
                  {addr.isDefault && (
                    <View style={styles.defaultPill}>
                      <Text style={styles.defaultPillText}>Default</Text>
                    </View>
                  )}
                </View>

                {addr.isDefault ? (
                  <MaterialIcons name="check-circle" size={20} color={colors.darkPrimary} />
                ) : (
                  <Pressable onPress={() => setDefault(addr.id)} style={styles.setDefBtn}>
                    <Text style={styles.setDefText}>Set Default</Text>
                  </Pressable>
                )}
              </View>

              <Text style={styles.addrText}>{addr.address}</Text>
            </View>
          ))}

          {/* GPS Shortcut */}
          <Pressable
            onPress={() => navigation.navigate('LocationPermission')}
            style={styles.gpsRow}
          >
            <View style={styles.gpsLeft}>
              <MaterialIcons name="my-location" size={20} color={colors.darkPrimary} />
              <Text style={styles.gpsText}>Use current GPS location</Text>
            </View>
            <MaterialIcons name="chevron-right" size={20} color={colors.darkOnSurfaceVariant} />
          </Pressable>
        </ScrollView>

        {/* Add Address Modal */}
        <Modal
          visible={modalOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setModalOpen(false)}
        >
          <View style={styles.modalOverlay}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setModalOpen(false)} />
            <View style={styles.modalSheet}>
              <View style={styles.modalHead}>
                <Text style={styles.modalTitle}>Add Address</Text>
                <Pressable onPress={() => setModalOpen(false)} style={styles.modalClose}>
                  <MaterialIcons name="close" size={18} color={colors.darkOnSurface} />
                </Pressable>
              </View>

              <View style={{ gap: 6 }}>
                <Text style={styles.modalLabel}>Label</Text>
                <TextInput
                  value={label}
                  onChangeText={setLabel}
                  placeholder="e.g. Gym, Parents"
                  placeholderTextColor={colors.darkOnSurfaceVariant}
                  style={styles.modalInput}
                />
              </View>

              <View style={{ gap: 6 }}>
                <Text style={styles.modalLabel}>Full Address</Text>
                <TextInput
                  value={fullAddress}
                  onChangeText={setFullAddress}
                  placeholder="Street, area, Bengaluru"
                  placeholderTextColor={colors.darkOnSurfaceVariant}
                  style={styles.modalInput}
                />
              </View>

              <Pressable onPress={handleSave} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>Save Address</Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: 14,
    backgroundColor: 'rgba(18, 15, 14, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.6)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
    ...typography.headlineMd,
    color: colors.darkOnSurface,
  },
  addBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  addBtnText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.darkSurfaceContainerLowest,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  card: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 10,
  },
  cardActive: {
    backgroundColor: colors.darkSurfaceContainer,
    borderColor: 'rgba(228, 153, 125, 0.5)',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxActive: {
    backgroundColor: colors.darkOnSurface,
    borderColor: colors.darkOnSurface,
  },
  addrLabel: { fontFamily: fonts.bold, fontSize: 16, color: colors.darkOnSurface },
  defaultPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  defaultPillText: { fontFamily: fonts.bold, fontSize: 11, color: colors.darkTertiary },
  setDefBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  setDefText: { fontFamily: fonts.bold, fontSize: 11, color: colors.darkOnSurface },
  addrText: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
    lineHeight: 18,
  },
  gpsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  gpsLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  gpsText: { fontFamily: fonts.bold, fontSize: 15, color: colors.darkOnSurface },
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
  modalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { ...typography.titleLg, color: colors.darkOnSurface },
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
  modalLabel: { ...typography.labelMd, color: colors.darkOnSurfaceVariant },
  modalInput: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    color: colors.darkOnSurface,
    ...typography.bodyMd,
  },
  saveBtn: {
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
  },
  saveBtnText: { ...typography.labelLg, color: colors.darkSurfaceContainerLowest },
});
