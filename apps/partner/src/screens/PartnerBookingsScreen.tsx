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
import { PartnerBottomNav } from '../components/PartnerBottomNav';
import { usePartnerState } from '../context/PartnerStateContext';
import type { PartnerBooking } from '../data/partnerData';
import type { PartnerStackParamList } from '../navigation/types';
import { colors, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<PartnerStackParamList, 'PartnerBookings'>;
type BookingTab = 'queue' | 'upcoming' | 'completed';

export function PartnerBookingsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    bookings,
    stylists,
    reassignBookingStylist,
    startBookingChair,
    completeBooking,
    settleAndCompleteBooking,
  } = usePartnerState();

  const [tab, setTab] = useState<BookingTab>('queue');
  const [search, setSearch] = useState('');
  const [reassignTarget, setReassignTarget] = useState<PartnerBooking | null>(null);

  const counts = useMemo(() => {
    const queueCount = bookings.filter(
      (b) => b.status === 'in_chair' || b.status === 'waiting'
    ).length;
    const upcomingCount = bookings.filter((b) => b.status === 'upcoming').length;
    const completedCount = bookings.filter((b) => b.status === 'completed').length;
    return { queueCount, upcomingCount, completedCount };
  }, [bookings]);

  const visibleBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (b.status === 'cancelled') return false;
      const matchesTab = q
        ? true
        : tab === 'queue'
        ? b.status === 'in_chair' || b.status === 'waiting'
        : tab === 'upcoming'
        ? b.status === 'upcoming'
        : b.status === 'completed';
      const matchesSearch =
        !q ||
        b.customerName.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q) ||
        b.stylist.toLowerCase().includes(q) ||
        b.service.toLowerCase().includes(q);
      return matchesTab && matchesSearch;
    });
  }, [bookings, search, tab]);

  const handleAssignStylist = (stylistFullName: string) => {
    if (reassignTarget) {
      reassignBookingStylist(reassignTarget.id, stylistFullName);
      setReassignTarget(null);
    }
  };

  return (
    <GlowBackground variant="home">
      {/* Sticky Header */}
      <View
        style={[
          styles.header,
          { paddingTop: Math.max(spacing.gutterLg, insets.top + 10) },
        ]}
      >
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Bookings &amp; Queue</Text>
          <Pressable
            onPress={() => navigation.navigate('PartnerCheckin')}
            style={styles.checkinHeaderBtn}
          >
            <MaterialIcons
              name="qr-code-2"
              size={16}
              color={colors.darkSurfaceContainerLowest}
            />
            <Text style={styles.checkinHeaderText}>Check In</Text>
          </Pressable>
        </View>

        <View style={styles.searchWrap}>
          <MaterialIcons
            name="search"
            size={18}
            color={colors.darkOnSurfaceVariant}
            style={styles.searchIcon}
          />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search customer or #KRA ID..."
            placeholderTextColor={colors.darkOnSurfaceVariant}
            style={styles.searchInput}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {(
            [
              { key: 'queue', label: `Live Queue (${counts.queueCount})` },
              { key: 'upcoming', label: `Upcoming (${counts.upcomingCount})` },
              { key: 'completed', label: `Completed (${counts.completedCount})` },
            ] as const
          ).map((item) => {
            const active = tab === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => setTab(item.key)}
                style={[styles.tabPill, active ? styles.tabActive : styles.tabInactive]}
              >
                <Text
                  style={[
                    styles.tabText,
                    active ? styles.tabTextActive : styles.tabTextInactive,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: 112 + insets.bottom },
        ]}
      >
        {visibleBookings.length === 0 ? (
          <View style={styles.emptyBox}>
            <MaterialIcons name="event-available" size={28} color={colors.darkOnSurfaceVariant} />
            <Text style={styles.emptyTitle}>No bookings in this view</Text>
            <Text style={styles.emptySub}>
              Live customer bookings and check-ins appear automatically from Firestore.
            </Text>
          </View>
        ) : (
          visibleBookings.map((bk) => {
            const isInChair = bk.status === 'in_chair';
            const isWaiting = bk.status === 'waiting';
            const isCompleted = bk.status === 'completed';
            const needsCounterCollection =
              bk.paymentMode === 'salon' && bk.rawPaymentStatus === 'pending';

            const borderColor = isInChair
              ? 'rgba(140, 211, 204, 0.40)'
              : isWaiting
              ? 'rgba(228, 153, 125, 0.40)'
              : colors.darkOutlineVariant;

            return (
              <View key={bk.id} style={[styles.card, { borderColor }]}>
                <View style={styles.cardTop}>
                  <View style={styles.cardIdentity}>
                    {bk.avatar ? (
                      <Image source={bk.avatar} style={styles.cardAvatar} />
                    ) : null}
                    <View style={styles.cardTitleCol}>
                      <Text style={styles.customerName} numberOfLines={1}>
                        {bk.customerName}
                      </Text>
                      <Text style={styles.codeMeta} numberOfLines={1}>
                        {isInChair
                          ? `${bk.code} · ${bk.chair || 'Chair 01'}`
                          : `${bk.timeSlot} · ${bk.code}`}
                      </Text>
                    </View>
                  </View>

                  {isInChair ? (
                    <View style={styles.badgeTeal}>
                      <Text style={styles.badgeTealText}>In Chair</Text>
                    </View>
                  ) : isWaiting ? (
                    <View style={styles.badgePrimary}>
                      <Text style={styles.badgePrimaryText}>Confirmed</Text>
                    </View>
                  ) : isCompleted ? (
                    <View style={styles.badgeTeal}>
                      <Text style={styles.badgeTealText}>{bk.paymentStatus}</Text>
                    </View>
                  ) : (
                    <View style={styles.priceBadge}>
                      <Text style={styles.priceBadgeText}>
                        ₹{bk.price.toLocaleString('en-IN')}
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.cardMetaRow}>
                  <Text style={styles.cardServiceText} numberOfLines={1}>
                    {bk.service} · Stylist {bk.stylist}
                  </Text>
                  <Text
                    style={[
                      styles.cardPriceMono,
                      needsCounterCollection && { color: colors.darkPrimary },
                    ]}
                  >
                    ₹{bk.price.toLocaleString('en-IN')} · {bk.paymentStatus}
                  </Text>
                </View>

                {!isCompleted ? (
                  <View style={styles.actionsRow}>
                    <Pressable
                      onPress={() =>
                        navigation.navigate('PartnerChat', {
                          threadId: bk.id,
                          bookingId: bk.id,
                          customerName: bk.customerName,
                          bookingCode: bk.code,
                          serviceSummary: `${bk.service} · ${bk.stylist} · ${bk.timeSlot}`,
                        })
                      }
                      accessibilityLabel={`Chat with ${bk.customerName}`}
                      style={styles.chatBtn}
                    >
                      <MaterialIcons
                        name="chat-bubble-outline"
                        size={18}
                        color={colors.darkPrimary}
                      />
                    </Pressable>

                    {isInChair ? (
                      <>
                        <Pressable
                          onPress={() => setReassignTarget(bk)}
                          style={styles.secondaryActionBtn}
                        >
                          <Text style={styles.secondaryActionText}>Reassign</Text>
                        </Pressable>
                        <Pressable
                          onPress={() =>
                            needsCounterCollection
                              ? settleAndCompleteBooking(bk.id)
                              : completeBooking(bk.id)
                          }
                          style={styles.primaryActionBtn}
                        >
                          <Text style={styles.primaryActionText}>
                            {needsCounterCollection ? 'Collect & Complete' : 'Complete'}
                          </Text>
                        </Pressable>
                      </>
                    ) : isWaiting ? (
                      <>
                        <Pressable
                          onPress={() =>
                            navigation.navigate('PartnerCheckin', { bookingId: bk.id })
                          }
                          style={styles.secondaryActionBtn}
                        >
                          <Text style={styles.secondaryActionText}>Scan QR / OTP</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => startBookingChair(bk.id)}
                          style={styles.primaryActionBtn}
                        >
                          <Text style={styles.primaryActionText}>Start Service</Text>
                        </Pressable>
                      </>
                    ) : (
                      <>
                        <Pressable
                          onPress={() => setReassignTarget(bk)}
                          style={styles.secondaryActionBtn}
                        >
                          <Text style={styles.secondaryActionText}>Reassign</Text>
                        </Pressable>
                        <Pressable
                          onPress={() =>
                            navigation.navigate('PartnerCheckin', { bookingId: bk.id })
                          }
                          style={styles.primaryActionBtn}
                        >
                          <Text style={styles.primaryActionText}>Check In</Text>
                        </Pressable>
                      </>
                    )}
                  </View>
                ) : null}
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Reassign Stylist Modal (Live Stylists) */}
      <Modal
        visible={Boolean(reassignTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => setReassignTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} numberOfLines={1}>
                Reassign · {reassignTarget?.customerName}
              </Text>
              <Pressable
                onPress={() => setReassignTarget(null)}
                style={styles.modalCloseBtn}
              >
                <MaterialIcons name="close" size={18} color={colors.darkOnSurface} />
              </Pressable>
            </View>

            {stylists.length === 0 ? (
              <Text style={styles.emptySub}>Add stylists in Studio &gt; Stylists first.</Text>
            ) : (
              stylists.map((st) => (
                <Pressable
                  key={st.id}
                  onPress={() => handleAssignStylist(st.name)}
                  style={styles.stylistOption}
                >
                  <Text style={styles.stylistOptionName}>{st.name}</Text>
                  <Text
                    style={[
                      styles.stylistOptionStatus,
                      {
                        color: st.onDuty
                          ? colors.darkTertiary
                          : colors.darkOnSurfaceVariant,
                      },
                    ]}
                  >
                    {st.onDuty ? st.statusLabel : 'Off Duty'}
                  </Text>
                </Pressable>
              ))
            )}
          </View>
        </View>
      </Modal>

      <PartnerBottomNav
        active="PartnerBookings"
        onNavigate={(nextTab) => navigation.navigate(nextTab)}
      />
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.gutterMd,
    paddingBottom: 12,
    backgroundColor: 'rgba(18, 15, 14, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.6)',
    gap: 12,
    zIndex: 30,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerTitle: {
    ...typography.headlineMd,
    color: colors.darkOnSurface,
  },
  checkinHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  checkinHeaderText: {
    ...typography.labelSm,
    color: colors.darkSurfaceContainerLowest,
  },
  searchWrap: {
    position: 'relative',
    justifyContent: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: 12,
    zIndex: 2,
  },
  searchInput: {
    width: '100%',
    paddingLeft: 36,
    paddingRight: 14,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  tabsRow: {
    gap: 6,
  },
  tabPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.md,
  },
  tabActive: {
    backgroundColor: colors.darkOnSurface,
  },
  tabInactive: {
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  tabText: {
    ...typography.labelSm,
  },
  tabTextActive: {
    color: colors.darkSurfaceContainerLowest,
  },
  tabTextInactive: {
    color: colors.darkOnSurfaceVariant,
  },
  listContent: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: 12,
  },
  emptyBox: {
    padding: 24,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  emptySub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    textAlign: 'center',
  },
  card: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    gap: 10,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  cardAvatar: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  cardTitleCol: {
    flex: 1,
    minWidth: 0,
  },
  customerName: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  codeMeta: {
    ...typography.monoMd,
    color: colors.darkOnSurfaceVariant,
  },
  badgeTeal: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  badgeTealText: {
    ...typography.labelSm,
    color: colors.darkTertiary,
  },
  badgePrimary: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(228, 153, 125, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.30)',
  },
  badgePrimaryText: {
    ...typography.labelSm,
    color: colors.darkPrimary,
  },
  priceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  priceBadgeText: {
    ...typography.monoMd,
    color: colors.darkOnSurface,
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardServiceText: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  cardPriceMono: {
    ...typography.monoMd,
    color: colors.darkOnSurface,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 2,
  },
  chatBtn: {
    width: 40,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryActionBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryActionText: {
    ...typography.labelSm,
    color: colors.darkOnSurface,
  },
  primaryActionBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryActionText: {
    ...typography.labelSm,
    color: colors.darkSurfaceContainerLowest,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 15, 14, 0.90)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: spacing.gutterMd,
  },
  modalSheet: {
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
  modalTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
    flex: 1,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stylistOption: {
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stylistOptionName: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  stylistOptionStatus: {
    ...typography.labelSm,
  },
});
