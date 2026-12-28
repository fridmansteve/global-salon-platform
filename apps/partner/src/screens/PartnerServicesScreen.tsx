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
import type { PartnerServiceItem, ServiceCategory } from '../data/partnerData';
import type { PartnerStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<PartnerStackParamList, 'PartnerServices'>;
type FilterCat = 'all' | ServiceCategory;

export function PartnerServicesScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { services, toggleServiceActive, updateServicePrice, addCustomService } =
    usePartnerState();

  const [category, setCategory] = useState<FilterCat>('all');
  const [editingSvc, setEditingSvc] = useState<PartnerServiceItem | null>(null);
  const [priceInput, setPriceInput] = useState('');

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newDuration, setNewDuration] = useState('45');
  const [newCat, setNewCat] = useState<ServiceCategory>('hair');

  const liveCount = useMemo(
    () => services.filter((s) => s.active).length,
    [services]
  );

  const visibleServices = useMemo(() => {
    if (category === 'all') return services;
    return services.filter((s) => s.category === category);
  }, [category, services]);

  const openPriceModal = (svc: PartnerServiceItem) => {
    setEditingSvc(svc);
    setPriceInput(String(svc.price));
  };

  const handleSavePrice = () => {
    if (!editingSvc) return;
    const parsed = parseInt(priceInput, 10);
    if (!parsed || parsed < 50) return;
    updateServicePrice(editingSvc.id, parsed);
    setEditingSvc(null);
  };

  const handleCreateService = () => {
    const parsedPrice = parseInt(newPrice, 10);
    const parsedDur = Math.max(10, parseInt(newDuration, 10) || 45);
    if (!newName.trim() || !parsedPrice || parsedPrice < 50) return;
    addCustomService(newName, newCat, parsedPrice, parsedDur);
    setNewName('');
    setNewPrice('');
    setNewDuration('45');
    setAddModalOpen(false);
  };

  return (
    <GlowBackground variant="home">
      <PartnerSubHeader
        title="Services & Pricing"
        subtitle={`${liveCount} Live Services`}
        onBack={() => navigation.goBack()}
        rightButton={{ label: '+ Add', onPress: () => setAddModalOpen(true) }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {(
            [
              { key: 'all', label: `All (${services.length})` },
              { key: 'hair', label: 'Hair' },
              { key: 'grooming', label: 'Grooming' },
              { key: 'facial', label: 'Spa & Facial' },
            ] as const
          ).map((tab) => {
            const active = category === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setCategory(tab.key)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </PartnerSubHeader>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 48 + insets.bottom },
        ]}
      >
        <View style={styles.noticeCard}>
          <MaterialIcons name="sync" size={18} color={colors.darkTertiary} />
          <Text style={styles.noticeText}>
            Service additions, price updates, and active toggles sync instantly to the Kora Customer app.
          </Text>
        </View>

        {visibleServices.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.serviceName}>No services configured yet</Text>
            <Text style={styles.serviceMeta}>
              Tap + Add above to publish your studio services and prices.
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {visibleServices.map((svc) => (
              <View key={svc.id} style={styles.serviceCard}>
                <View style={styles.serviceLeft}>
                  {svc.image ? (
                    <Image source={svc.image} style={styles.serviceImg} />
                  ) : (
                    <View style={styles.serviceIconBox}>
                      <MaterialIcons
                        name={svc.icon}
                        size={22}
                        color={svc.active ? colors.darkPrimary : colors.darkOnSurfaceVariant}
                      />
                    </View>
                  )}
                  <View style={styles.serviceInfo}>
                    <Text style={styles.serviceName} numberOfLines={1}>
                      {svc.name}
                    </Text>
                    <Text style={styles.serviceMeta}>
                      ₹{svc.price.toLocaleString('en-IN')} · {svc.duration}
                    </Text>
                  </View>
                </View>

                <View style={styles.serviceActions}>
                  <Pressable
                    onPress={() => openPriceModal(svc)}
                    style={styles.setPriceBtn}
                  >
                    <Text style={styles.setPriceText}>Set ₹</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => toggleServiceActive(svc.id)}
                    style={[
                      styles.toggleBtn,
                      svc.active ? styles.toggleBtnActive : styles.toggleBtnOff,
                    ]}
                  >
                    <Text
                      style={[
                        styles.toggleText,
                        svc.active ? styles.toggleTextActive : styles.toggleTextOff,
                      ]}
                    >
                      {svc.active ? 'Active' : 'Off'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Edit Price Modal */}
      <Modal
        visible={!!editingSvc}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingSvc(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleCol}>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  {editingSvc?.name || 'Set Studio Price'}
                </Text>
                <Text style={styles.modalSub}>
                  {editingSvc?.duration}
                </Text>
              </View>
              <Pressable onPress={() => setEditingSvc(null)} style={styles.closeBtn}>
                <MaterialIcons name="close" size={18} color={colors.darkOnSurface} />
              </Pressable>
            </View>

            <View style={styles.priceInputWrap}>
              <Text style={styles.rupeePrefix}>₹</Text>
              <TextInput
                value={priceInput}
                onChangeText={setPriceInput}
                keyboardType="number-pad"
                style={styles.priceInput}
              />
            </View>

            <Pressable onPress={handleSavePrice} style={styles.saveBtn}>
              <Text style={styles.saveBtnText}>Update Studio Price</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Add Service Modal */}
      <Modal
        visible={addModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setAddModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Studio Service</Text>
              <Pressable onPress={() => setAddModalOpen(false)} style={styles.closeBtn}>
                <MaterialIcons name="close" size={18} color={colors.darkOnSurface} />
              </Pressable>
            </View>

            <TextInput
              value={newName}
              onChangeText={setNewName}
              placeholder="Service name (e.g., Signature Fade)"
              placeholderTextColor={colors.darkOnSurfaceVariant}
              style={styles.textInput}
            />

            <View style={styles.filterRow}>
              {(['hair', 'grooming', 'facial'] as const).map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setNewCat(c)}
                  style={[styles.filterChip, newCat === c && styles.filterChipActive]}
                >
                  <Text style={[styles.filterText, newCat === c && styles.filterTextActive]}>
                    {c.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.dualRow}>
              <View style={[styles.priceInputWrap, { flex: 1 }]}>
                <Text style={styles.rupeePrefix}>₹</Text>
                <TextInput
                  value={newPrice}
                  onChangeText={setNewPrice}
                  placeholder="Price"
                  placeholderTextColor={colors.darkOnSurfaceVariant}
                  keyboardType="number-pad"
                  style={styles.priceInput}
                />
              </View>
              <View style={[styles.priceInputWrap, { flex: 1 }]}>
                <TextInput
                  value={newDuration}
                  onChangeText={setNewDuration}
                  placeholder="Mins"
                  placeholderTextColor={colors.darkOnSurfaceVariant}
                  keyboardType="number-pad"
                  style={styles.priceInput}
                />
                <Text style={styles.rupeePrefix}>m</Text>
              </View>
            </View>

            <Pressable onPress={handleCreateService} style={styles.saveBtn}>
              <Text style={styles.saveBtnText}>Publish Live Service</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: 'row',
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  filterChipActive: {
    backgroundColor: colors.darkOnSurface,
    borderColor: colors.darkOnSurface,
  },
  filterText: {
    ...typography.labelSm,
    color: colors.darkOnSurfaceVariant,
  },
  filterTextActive: {
    color: colors.darkSurfaceContainerLowest,
  },
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: 12,
  },
  noticeCard: {
    padding: 12,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  noticeText: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  emptyCard: {
    padding: 20,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 4,
  },
  list: {
    gap: 10,
  },
  serviceCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  serviceLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  serviceImg: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  serviceIconBox: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceInfo: {
    flex: 1,
    minWidth: 0,
  },
  serviceName: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  serviceMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  serviceActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  setPriceBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  setPriceText: {
    ...typography.labelSm,
    color: colors.darkPrimary,
  },
  toggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  toggleBtnActive: {
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  toggleBtnOff: {
    backgroundColor: colors.darkSurfaceContainer,
    borderColor: colors.darkOutlineVariant,
  },
  toggleText: {
    ...typography.labelSm,
  },
  toggleTextActive: {
    color: colors.darkTertiary,
  },
  toggleTextOff: {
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
    gap: 8,
  },
  modalTitleCol: {
    flex: 1,
    minWidth: 0,
  },
  modalTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  modalSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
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
  textInput: {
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
  dualRow: {
    flexDirection: 'row',
    gap: 8,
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
    fontFamily: fonts.monoMedium,
    fontSize: 15,
    color: colors.darkPrimary,
  },
  priceInput: {
    flex: 1,
    fontFamily: fonts.monoMedium,
    fontSize: 15,
    color: colors.darkOnSurface,
    padding: 0,
  },
  saveBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
  },
  saveBtnText: {
    ...typography.labelMd,
    color: colors.darkSurfaceContainerLowest,
  },
});
