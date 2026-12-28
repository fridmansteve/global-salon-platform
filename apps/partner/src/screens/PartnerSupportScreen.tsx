import React, { useState } from 'react';
import {
  Linking,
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

type Props = NativeStackScreenProps<PartnerStackParamList, 'PartnerSupport'>;

const CATEGORIES = [
  'Payout & Settlement',
  'Booking Dispute',
  'Catalog Request',
  'Field Manager Visit',
  'General',
];

const QUICK_TOPICS = [
  {
    category: 'Payout & Settlement',
    title: 'Payout Delay',
    sub: 'UTR & T+1 issues',
    icon: 'payments' as const,
    color: colors.darkPrimary,
  },
  {
    category: 'Booking Dispute',
    title: 'Booking Dispute',
    sub: 'No-shows & refunds',
    icon: 'event-busy' as const,
    color: colors.darkTertiary,
  },
  {
    category: 'Catalog Request',
    title: 'Catalog Request',
    sub: 'Suggest new service',
    icon: 'category' as const,
    color: colors.darkPrimary,
  },
  {
    category: 'Field Manager Visit',
    title: 'Field Visit',
    sub: 'QR standee & photo',
    icon: 'person-pin-circle' as const,
    color: colors.darkTertiary,
  },
];

export function PartnerSupportScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { tickets, createTicket } = usePartnerState();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('General');
  const [subjectInput, setSubjectInput] = useState('');
  const [descInput, setDescInput] = useState('');

  const openModal = (category: string) => {
    setSelectedCategory(category);
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!subjectInput.trim()) return;
    createTicket(selectedCategory, subjectInput);
    setSubjectInput('');
    setDescInput('');
    setModalOpen(false);
  };

  return (
    <GlowBackground variant="home">
      <PartnerSubHeader
        title="Partner Support"
        subtitle="Dedicated Account Desk"
        onBack={() => navigation.goBack()}
        rightButton={{ label: '+ Ticket', onPress: () => openModal('General') }}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 48 + insets.bottom },
        ]}
      >
        {/* Priority Partner Helpline */}
        <View style={styles.helplineCard}>
          <View style={styles.helplineLeft}>
            <View style={styles.helplineIconBox}>
              <MaterialIcons name="support-agent" size={22} color={colors.darkPrimary} />
            </View>
            <View style={styles.helplineInfo}>
              <Text style={styles.helplineTitle} numberOfLines={1}>
                24/7 Partner Priority Desk
              </Text>
              <Text style={styles.helplineMono}>Avg response: &lt; 8 mins</Text>
            </View>
          </View>
          <Pressable
            onPress={() => Linking.openURL('tel:+918061234000').catch(() => {})}
            style={styles.callBtn}
          >
            <Text style={styles.callBtnText}>Call</Text>
          </Pressable>
        </View>

        {/* Report an Issue */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>REPORT AN ISSUE</Text>
          <View style={styles.topicGrid}>
            {QUICK_TOPICS.map((topic) => (
              <Pressable
                key={topic.title}
                onPress={() => openModal(topic.category)}
                style={styles.topicTile}
              >
                <MaterialIcons name={topic.icon} size={20} color={topic.color} />
                <Text style={styles.topicTitle}>{topic.title}</Text>
                <Text style={styles.topicSub}>{topic.sub}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Your Support Tickets */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>YOUR SUPPORT TICKETS</Text>
          <View style={styles.ticketList}>
            {tickets.map((tkt) => {
              const isResolved = tkt.status === 'Resolved';
              return (
                <View key={tkt.id} style={styles.ticketCard}>
                  <View style={styles.ticketInfo}>
                    <Text
                      style={[
                        styles.ticketCode,
                        {
                          color: isResolved
                            ? colors.darkOnSurfaceVariant
                            : colors.darkPrimary,
                        },
                      ]}
                    >
                      {tkt.code}
                    </Text>
                    <Text style={styles.ticketSubject} numberOfLines={1}>
                      {tkt.subject}
                    </Text>
                    <Text style={styles.ticketCat}>{tkt.category}</Text>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      isResolved ? styles.badgeResolved : styles.badgeOpen,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: isResolved ? colors.darkTertiary : colors.darkPrimary },
                      ]}
                    >
                      {tkt.status}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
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
              <Text style={styles.modalTitle}>Raise Partner Ticket</Text>
              <Pressable onPress={() => setModalOpen(false)} style={styles.closeBtn}>
                <MaterialIcons name="close" size={18} color={colors.darkOnSurface} />
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.catRow}
            >
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setSelectedCategory(cat)}
                    style={[styles.catChip, active && styles.catChipActive]}
                  >
                    <Text style={[styles.catText, active && styles.catTextActive]}>
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <TextInput
              value={subjectInput}
              onChangeText={setSubjectInput}
              placeholder="Short summary (e.g., Add Scalp Detox to catalog)"
              placeholderTextColor={colors.darkOnSurfaceVariant}
              style={styles.input}
            />
            <TextInput
              value={descInput}
              onChangeText={setDescInput}
              placeholder="Booking ID or details..."
              placeholderTextColor={colors.darkOnSurfaceVariant}
              multiline
              numberOfLines={2}
              style={[styles.input, styles.textArea]}
            />
            <Pressable onPress={handleSubmit} style={styles.submitBtn}>
              <Text style={styles.submitBtnText}>Submit Ticket</Text>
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
    gap: spacing.gutterLg,
  },
  helplineCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.40)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  helplineLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  helplineIconBox: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: 'rgba(228, 153, 125, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.30)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  helplineInfo: {
    flex: 1,
    minWidth: 0,
  },
  helplineTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  helplineMono: {
    ...typography.monoMd,
    color: colors.darkOnSurfaceVariant,
  },
  callBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  callBtnText: {
    ...typography.labelSm,
    color: colors.darkOnSurface,
  },
  sectionBlock: {
    gap: 10,
  },
  sectionTitle: {
    ...typography.labelMd,
    letterSpacing: 0.8,
    color: colors.darkOnSurfaceVariant,
  },
  topicGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  topicTile: {
    width: '48.5%',
    padding: 12,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 5,
  },
  topicTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  topicSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  ticketList: {
    gap: 8,
  },
  ticketCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  ticketInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  ticketCode: {
    ...typography.monoMd,
  },
  ticketSubject: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  ticketCat: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  badgeOpen: {
    backgroundColor: 'rgba(228, 153, 125, 0.15)',
    borderColor: 'rgba(228, 153, 125, 0.30)',
  },
  badgeResolved: {
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  statusText: {
    ...typography.labelSm,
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
  catRow: {
    gap: 6,
  },
  catChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  catChipActive: {
    backgroundColor: colors.darkOnSurface,
    borderColor: colors.darkOnSurface,
  },
  catText: {
    ...typography.labelSm,
    color: colors.darkOnSurfaceVariant,
  },
  catTextActive: {
    color: colors.darkSurfaceContainerLowest,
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
  textArea: {
    minHeight: 58,
    textAlignVertical: 'top',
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
