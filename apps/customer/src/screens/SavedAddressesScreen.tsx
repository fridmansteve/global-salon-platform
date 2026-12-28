import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  createCustomerAddress,
  deleteCustomerAddress,
  listCustomerAddresses,
  setCustomerDefaultAddress,
  type CustomerAddress,
} from '@deaol/backend/catalog';
import { GlowBackground } from '../components/GlowBackground';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'SavedAddresses'>;

export function SavedAddressesScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [fullAddress, setFullAddress] = useState('');

  const loadAddresses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setAddresses(await listCustomerAddresses());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load your saved addresses.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void loadAddresses(); }, [loadAddresses]));

  const setDefault = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      await setCustomerDefaultAddress(id);
      await loadAddresses();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update the default address.');
    } finally {
      setBusyId(null);
    }
  };

  const removeAddress = (id: string) => {
    Alert.alert('Delete address?', 'This saved address will be removed from your account.', [
      { text: 'Keep address', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        setBusyId(id);
        setError(null);
        try {
          await deleteCustomerAddress(id);
          await loadAddresses();
        } catch (e) {
          setError(e instanceof Error ? e.message : 'Could not delete this address.');
        } finally {
          setBusyId(null);
        }
      }},
    ]);
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      await createCustomerAddress({ label, formattedAddress: fullAddress });
      setLabel('');
      setFullAddress('');
      setModalOpen(false);
      await loadAddresses();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save this address.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <GlowBackground variant="home">
      <View style={styles.root}>
        <View style={[styles.header, { paddingTop: Math.max(spacing.gutterMd, insets.top + 8) }]}>
          <View style={styles.headerLeft}>
            <Pressable onPress={() => navigation.goBack()} accessibilityLabel="Back to Profile" style={styles.backBtn}>
              <MaterialIcons name="arrow-back" size={18} color={colors.darkOnSurface} />
            </Pressable>
            <Text style={styles.headerTitle}>Saved Addresses</Text>
          </View>
          <Pressable onPress={() => setModalOpen(true)} style={styles.addBtn}>
            <Text style={styles.addBtnText}>+ Add New</Text>
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 32 + Math.max(0, insets.bottom) }]}>
          {error && <View style={styles.errorCard}><Text style={styles.errorText}>{error}</Text><Pressable onPress={loadAddresses}><Text style={styles.retryText}>Retry</Text></Pressable></View>}
          {loading ? (
            <View style={styles.stateCard}><ActivityIndicator color={colors.darkPrimary} /><Text style={styles.stateText}>Loading your addresses…</Text></View>
          ) : addresses.length === 0 ? (
            <View style={styles.stateCard}>
              <MaterialIcons name="location-on" size={28} color={colors.darkOnSurfaceVariant} />
              <Text style={styles.emptyTitle}>No saved addresses yet</Text>
              <Text style={styles.stateText}>Add a home, work or another address to make future bookings easier.</Text>
              <Pressable onPress={() => setModalOpen(true)} style={styles.emptyCta}><Text style={styles.emptyCtaText}>Add your first address</Text></Pressable>
            </View>
          ) : addresses.map((addr) => (
            <View key={addr.id} style={[styles.card, addr.is_default && styles.cardActive]}>
              <View style={styles.cardTop}>
                <View style={styles.titleRow}>
                  <View style={[styles.iconBox, addr.is_default && styles.iconBoxActive]}>
                    <MaterialIcons name="location-on" size={18} color={addr.is_default ? colors.darkSurfaceContainerLowest : colors.darkOnSurface} />
                  </View>
                  <Text style={styles.addrLabel}>{addr.label}</Text>
                  {addr.is_default && <View style={styles.defaultPill}><Text style={styles.defaultPillText}>Default</Text></View>}
                </View>
                {addr.is_default ? (
                  <MaterialIcons name="check-circle" size={20} color={colors.darkPrimary} />
                ) : (
                  <Pressable disabled={busyId === addr.id} onPress={() => void setDefault(addr.id)} style={styles.setDefBtn}>
                    {busyId === addr.id ? <ActivityIndicator size="small" color={colors.darkOnSurface} /> : <Text style={styles.setDefText}>Set Default</Text>}
                  </Pressable>
                )}
              </View>
              <Text style={styles.addrText}>{addr.formatted_address}</Text>
              <Pressable disabled={busyId === addr.id} onPress={() => removeAddress(addr.id)} style={styles.deleteBtn}>
                <MaterialIcons name="delete-outline" size={16} color={colors.darkOnSurfaceVariant} />
                <Text style={styles.deleteText}>Delete address</Text>
              </Pressable>
            </View>
          ))}
          <Pressable onPress={() => navigation.navigate('LocationPermission')} style={styles.gpsRow}>
            <View style={styles.gpsLeft}><MaterialIcons name="my-location" size={20} color={colors.darkPrimary} /><Text style={styles.gpsText}>Use current GPS location</Text></View>
            <MaterialIcons name="chevron-right" size={20} color={colors.darkOnSurfaceVariant} />
          </Pressable>
        </ScrollView>

        <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
          <View style={styles.modalOverlay}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setModalOpen(false)} />
            <View style={styles.modalSheet}>
              <View style={styles.modalHead}>
                <Text style={styles.modalTitle}>Add Address</Text>
                <Pressable onPress={() => setModalOpen(false)} style={styles.modalClose}><MaterialIcons name="close" size={18} color={colors.darkOnSurface} /></Pressable>
              </View>
              <View style={{ gap: 6 }}>
                <Text style={styles.modalLabel}>Label</Text>
                <TextInput value={label} onChangeText={setLabel} maxLength={60} placeholder="e.g. Home, Work" placeholderTextColor={colors.darkOnSurfaceVariant} style={styles.modalInput} />
              </View>
              <View style={{ gap: 6 }}>
                <Text style={styles.modalLabel}>Full Address</Text>
                <TextInput value={fullAddress} onChangeText={setFullAddress} maxLength={500} multiline placeholder="Street, area, Bengaluru" placeholderTextColor={colors.darkOnSurfaceVariant} style={[styles.modalInput, { minHeight: 76, textAlignVertical: 'top' }]} />
              </View>
              <Pressable disabled={saving || label.trim().length < 1 || fullAddress.trim().length < 5} onPress={() => void handleSave()} style={[styles.saveBtn, (saving || label.trim().length < 1 || fullAddress.trim().length < 5) && { opacity: 0.5 }]}>
                {saving ? <ActivityIndicator color={colors.darkSurfaceContainerLowest} /> : <Text style={styles.saveBtnText}>Save Address</Text>}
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.pageMargin, paddingBottom: 14, backgroundColor: 'rgba(18, 15, 14, 0.95)', borderBottomWidth: 1, borderBottomColor: 'rgba(59, 52, 48, 0.6)' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: { width: 36, height: 36, borderRadius: radii.md, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...typography.headlineMd, color: colors.darkOnSurface },
  addBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: radii.md, backgroundColor: colors.darkOnSurface },
  addBtnText: { fontFamily: fonts.bold, fontSize: 12, color: colors.darkSurfaceContainerLowest },
  scrollContent: { paddingHorizontal: spacing.pageMargin, paddingTop: spacing.gutterMd, gap: spacing.gutterMd },
  card: { padding: spacing.gutterMd, borderRadius: radii.lg, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant, gap: 10 },
  cardActive: { backgroundColor: colors.darkSurfaceContainer, borderColor: 'rgba(228, 153, 125, 0.5)' },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  iconBox: { width: 32, height: 32, borderRadius: radii.md, backgroundColor: colors.darkSurfaceContainer, borderWidth: 1, borderColor: colors.darkOutlineVariant, alignItems: 'center', justifyContent: 'center' },
  iconBoxActive: { backgroundColor: colors.darkOnSurface, borderColor: colors.darkOnSurface },
  addrLabel: { fontFamily: fonts.bold, fontSize: 16, color: colors.darkOnSurface },
  defaultPill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: radii.sm, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant },
  defaultPillText: { fontFamily: fonts.bold, fontSize: 11, color: colors.darkTertiary },
  setDefBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: radii.md, backgroundColor: colors.darkSurfaceContainer, borderWidth: 1, borderColor: colors.darkOutlineVariant },
  setDefText: { fontFamily: fonts.bold, fontSize: 11, color: colors.darkOnSurface },
  addrText: { ...typography.bodySm, fontFamily: fonts.medium, color: colors.darkOnSurfaceVariant, lineHeight: 18 },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', paddingTop: 4 },
  deleteText: { ...typography.labelSm, color: colors.darkOnSurfaceVariant },
  gpsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: radii.lg, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant },
  gpsLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  gpsText: { fontFamily: fonts.bold, fontSize: 15, color: colors.darkOnSurface },
  stateCard: { padding: 24, borderRadius: radii.lg, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant, alignItems: 'center', gap: 10 },
  stateText: { ...typography.bodySm, color: colors.darkOnSurfaceVariant, textAlign: 'center' },
  emptyTitle: { ...typography.titleMd, color: colors.darkOnSurface },
  emptyCta: { marginTop: 4, paddingHorizontal: 16, paddingVertical: 9, borderRadius: radii.md, backgroundColor: colors.darkOnSurface },
  emptyCtaText: { ...typography.labelSm, fontFamily: fonts.bold, color: colors.darkSurfaceContainerLowest },
  errorCard: { padding: 12, borderRadius: radii.md, backgroundColor: colors.darkSurfaceContainer, borderWidth: 1, borderColor: colors.darkError, gap: 6 },
  errorText: { ...typography.bodySm, color: colors.darkError },
  retryText: { ...typography.labelSm, fontFamily: fonts.bold, color: colors.darkPrimary },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(18, 15, 14, 0.82)', alignItems: 'center', justifyContent: 'center', padding: spacing.gutterMd },
  modalSheet: { width: '100%', maxWidth: 340, borderRadius: radii.lg, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant, padding: 20, gap: 14 },
  modalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { ...typography.titleLg, color: colors.darkOnSurface },
  modalClose: { width: 32, height: 32, borderRadius: radii.md, backgroundColor: colors.darkSurfaceContainer, borderWidth: 1, borderColor: colors.darkOutlineVariant, alignItems: 'center', justifyContent: 'center' },
  modalLabel: { ...typography.labelMd, color: colors.darkOnSurfaceVariant },
  modalInput: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: radii.md, backgroundColor: colors.darkSurfaceContainer, borderWidth: 1, borderColor: colors.darkOutlineVariant, color: colors.darkOnSurface, ...typography.bodyMd },
  saveBtn: { paddingVertical: 12, borderRadius: radii.md, backgroundColor: colors.darkOnSurface, alignItems: 'center', justifyContent: 'center' },
  saveBtnText: { ...typography.labelLg, color: colors.darkSurfaceContainerLowest },
});
