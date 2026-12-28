import React, { useMemo } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { PartnerBottomNav } from '../components/PartnerBottomNav';
import { usePartnerState } from '../context/PartnerStateContext';
import { IMG_HERO_GLOW, IMG_SALON_INDIRANAGAR } from '../data/localImages';
import type { PartnerStackParamList } from '../navigation/types';
import { colors, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<PartnerStackParamList, 'PartnerHome'>;

export function PartnerHomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    studioName,
    studioOnline,
    toggleStudioOnline,
    bookings,
    completeBooking,
    settleAndCompleteBooking,
    services,
    stylists,
    promos,
    chatThreads,
  } = usePartnerState();

  const activeSession = useMemo(
    () => bookings.find((b) => b.status === 'in_chair') || null,
    [bookings]
  );

  const upNextBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.status === 'waiting' || b.status === 'upcoming')
        .slice(0, 3),
    [bookings]
  );

  const stats = useMemo(() => {
    const valid = bookings.filter((b) => b.status !== 'cancelled');
    const gross = valid.reduce((sum, b) => sum + (b.price || 0), 0);
    const settled = valid
      .filter((b) => b.rawPaymentStatus === 'paid' || b.status === 'completed')
      .reduce((sum, b) => sum + (b.price || 0), 0);
    const queueCount = valid.filter(
      (b) => b.status === 'waiting' || b.status === 'upcoming'
    ).length;
    const inChairCount = valid.filter((b) => b.status === 'in_chair').length;
    const totalChairs = Math.max(1, stylists.filter((s) => s.onDuty).length);
    return {
      gross,
      settled,
      totalCount: valid.length,
      queueCount,
      inChairCount,
      totalChairs,
    };
  }, [bookings, stylists]);

  const unreadTotal = chatThreads.reduce((sum, t) => sum + t.unreadCount, 0);
  const activeServicesCount = services.filter((s) => s.active).length;
  const onDutyStylistsCount = stylists.filter((s) => s.onDuty).length;
  const runningPromosCount = promos.filter((p) => p.live).length;

  return (
    <GlowBackground variant="home">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(spacing.gutterLg, insets.top + 10),
            paddingBottom: 112 + insets.bottom,
          },
        ]}
      >
        {/* Top Studio Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.navigate('PartnerStudio')}
            style={styles.studioIdentity}
          >
            <Image source={IMG_SALON_INDIRANAGAR} style={styles.studioLogo} />
            <View style={styles.studioTitleCol}>
              <Text style={styles.studioName} numberOfLines={1}>
                {studioName}
              </Text>
              <View style={styles.statusRow}>
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: studioOnline ? colors.darkTertiary : colors.darkError },
                  ]}
                />
                <Text
                  style={[
                    styles.statusText,
                    { color: studioOnline ? colors.darkTertiary : colors.darkError },
                  ]}
                  numberOfLines={1}
                >
                  {studioOnline ? 'Live · Accepting Bookings' : 'Paused · Walk-ins Only'}
                </Text>
              </View>
            </View>
          </Pressable>

          <View style={styles.headerActions}>
            <Pressable
              onPress={toggleStudioOnline}
              accessibilityLabel="Toggle studio online status"
              style={[
                styles.headerActionBtn,
                studioOnline ? styles.onlineBtnActive : styles.onlineBtnPaused,
              ]}
            >
              <MaterialIcons
                name="power-settings-new"
                size={18}
                color={studioOnline ? colors.darkTertiary : colors.darkError}
              />
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('PartnerMessages')}
              accessibilityLabel="Customer chats"
              style={styles.headerActionBtn}
            >
              <MaterialIcons name="chat-bubble" size={18} color={colors.darkOnSurface} />
              {unreadTotal > 0 ? <View style={styles.unreadDot} /> : null}
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('PartnerCheckin')}
              accessibilityLabel="Check-in customer"
              style={styles.headerActionBtn}
            >
              <MaterialIcons name="qr-code-2" size={19} color={colors.darkOnSurface} />
            </Pressable>
          </View>
        </View>

        {/* Live Studio KPI Strip */}
        <View style={styles.kpiRow}>
          <Pressable
            onPress={() => navigation.navigate('PartnerPayouts')}
            style={styles.kpiCard}
          >
            <Text style={styles.kpiLabel}>Bookings Vol</Text>
            <Text style={styles.kpiValue}>₹{stats.gross.toLocaleString('en-IN')}</Text>
            <Text style={[styles.kpiMeta, { color: colors.darkTertiary }]}>
              ₹{stats.settled.toLocaleString('en-IN')} settled
            </Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('PartnerBookings')}
            style={styles.kpiCard}
          >
            <Text style={styles.kpiLabel}>Bookings</Text>
            <Text style={styles.kpiValue}>{stats.totalCount}</Text>
            <Text style={[styles.kpiMeta, { color: colors.darkPrimary }]}>
              {stats.queueCount} in queue
            </Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('PartnerStylists')}
            style={styles.kpiCard}
          >
            <Text style={styles.kpiLabel}>Chairs Live</Text>
            <Text style={styles.kpiValue}>
              {stats.inChairCount} / {stats.totalChairs}
            </Text>
            <Text style={[styles.kpiMeta, { color: colors.darkOnSurfaceVariant }]}>
              {Math.max(0, stats.totalChairs - stats.inChairCount)} free now
            </Text>
          </Pressable>
        </View>

        {/* Quick Customer Check-In Bar */}
        <View style={styles.checkinCard}>
          <View style={styles.checkinLeft}>
            <View style={styles.checkinIconBox}>
              <MaterialIcons name="qr-code-scanner" size={20} color={colors.darkPrimary} />
            </View>
            <View style={styles.checkinTextCol}>
              <Text style={styles.checkinTitle} numberOfLines={1}>
                Customer Arrived?
              </Text>
              <Text style={styles.checkinSub} numberOfLines={1}>
                Scan guest QR or enter 4-digit OTP to start chair
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => navigation.navigate('PartnerCheckin')}
            style={styles.checkinBtn}
          >
            <Text style={styles.checkinBtnText}>Check In</Text>
          </Pressable>
        </View>

        {/* Live Active Chair Session */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>ACTIVE CHAIR SESSION</Text>
            <Pressable onPress={() => navigation.navigate('PartnerBookings')}>
              <Text style={styles.sectionLink}>View Queue</Text>
            </Pressable>
          </View>

          {activeSession ? (
            <View style={styles.activeSessionCard}>
              <View style={styles.sessionTop}>
                <View style={styles.sessionIdentity}>
                  <Image source={IMG_HERO_GLOW} style={styles.sessionAvatar} />
                  <View style={styles.sessionTextCol}>
                    <Text style={styles.sessionCustomer} numberOfLines={1}>
                      {activeSession.customerName}
                    </Text>
                    <Text style={styles.sessionMeta} numberOfLines={1}>
                      {activeSession.service} · Stylist {activeSession.stylist}
                    </Text>
                  </View>
                </View>
                <View style={styles.timerChip}>
                  <Text style={styles.timerChipText}>{activeSession.code}</Text>
                </View>
              </View>

              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: '65%' }]} />
              </View>

              <View style={styles.sessionBottom}>
                <Text style={styles.sessionPaidText}>
                  {activeSession.chair || 'Chair 01'} · ₹
                  {activeSession.price.toLocaleString('en-IN')} · {activeSession.paymentStatus}
                </Text>
                <Pressable
                  onPress={() => {
                    if (
                      activeSession.paymentMode === 'salon' &&
                      activeSession.rawPaymentStatus === 'pending'
                    ) {
                      settleAndCompleteBooking(activeSession.id);
                    } else {
                      completeBooking(activeSession.id);
                    }
                  }}
                  style={styles.completeBtn}
                >
                  <Text style={styles.completeBtnText}>
                    {activeSession.paymentMode === 'salon' &&
                    activeSession.rawPaymentStatus === 'pending'
                      ? 'Collect & Complete'
                      : 'Mark Complete'}
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No guest currently on chair</Text>
              <Text style={styles.emptySub}>
                Verify a waiting guest&apos;s QR pass or 4-digit OTP to start their session.
              </Text>
            </View>
          )}
        </View>

        {/* Up Next Today */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>UP NEXT TODAY</Text>
            <Pressable onPress={() => navigation.navigate('PartnerBookings')}>
              <Text style={styles.sectionLink}>All ({stats.totalCount})</Text>
            </Pressable>
          </View>

          {upNextBookings.length > 0 ? (
            <View style={styles.upNextList}>
              {upNextBookings.map((bk) => (
                <View key={bk.id} style={styles.upNextCard}>
                  <View style={styles.upNextLeft}>
                    <View style={styles.timeBox}>
                      <Text style={[styles.timeBoxText, { color: colors.darkPrimary }]}>
                        {bk.timeSlot}
                      </Text>
                    </View>
                    <View style={styles.upNextTextCol}>
                      <Text style={styles.upNextCustomer} numberOfLines={1}>
                        {bk.customerName}
                      </Text>
                      <Text style={styles.upNextMeta} numberOfLines={1}>
                        {bk.service} · {bk.stylist} · ₹{bk.price.toLocaleString('en-IN')} (
                        {bk.paymentMode === 'salon' && bk.rawPaymentStatus === 'pending'
                          ? 'Pay at Salon'
                          : bk.paymentStatus}
                        )
                      </Text>
                    </View>
                  </View>
                  <Pressable
                    onPress={() => navigation.navigate('PartnerCheckin', { bookingId: bk.id })}
                    style={styles.upNextBtn}
                  >
                    <Text style={styles.upNextBtnText}>Check In</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>Queue is clear right now</Text>
              <Text style={styles.emptySub}>
                New bookings made in the Kora Customer app appear here in real time.
              </Text>
            </View>
          )}
        </View>

        {/* Manage Studio Grid */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>MANAGE STUDIO</Text>
          <View style={styles.manageGrid}>
            <Pressable
              onPress={() => navigation.navigate('PartnerServices')}
              style={styles.manageTile}
            >
              <View style={styles.manageIconBox}>
                <MaterialIcons name="content-cut" size={20} color={colors.darkPrimary} />
              </View>
              <View style={styles.manageTextCol}>
                <Text style={styles.manageTitle} numberOfLines={1}>
                  Services
                </Text>
                <Text style={styles.manageSub} numberOfLines={1}>
                  {activeServicesCount} active
                </Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('PartnerStylists')}
              style={styles.manageTile}
            >
              <View style={styles.manageIconBox}>
                <MaterialIcons name="groups" size={20} color={colors.darkTertiary} />
              </View>
              <View style={styles.manageTextCol}>
                <Text style={styles.manageTitle} numberOfLines={1}>
                  Stylists
                </Text>
                <Text style={styles.manageSub} numberOfLines={1}>
                  {onDutyStylistsCount} on duty
                </Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('PartnerPayouts')}
              style={styles.manageTile}
            >
              <View style={styles.manageIconBox}>
                <MaterialIcons
                  name="account-balance-wallet"
                  size={20}
                  color={colors.darkOnSurface}
                />
              </View>
              <View style={styles.manageTextCol}>
                <Text style={styles.manageTitle} numberOfLines={1}>
                  Payouts
                </Text>
                <Text style={styles.manageSub} numberOfLines={1}>
                  T+1 Bank
                </Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('PartnerPromos')}
              style={styles.manageTile}
            >
              <View style={styles.manageIconBox}>
                <MaterialIcons name="local-offer" size={20} color={colors.darkPrimary} />
              </View>
              <View style={styles.manageTextCol}>
                <Text style={styles.manageTitle} numberOfLines={1}>
                  Promos
                </Text>
                <Text style={styles.manageSub} numberOfLines={1}>
                  {runningPromosCount} running
                </Text>
              </View>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <PartnerBottomNav
        active="PartnerHome"
        onNavigate={(tab) => navigation.navigate(tab)}
      />
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    gap: spacing.gutterLg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  studioIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  studioLogo: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  studioTitleCol: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  studioName: {
    ...typography.headlineMd,
    color: colors.darkOnSurface,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: radii.sm,
  },
  statusText: {
    ...typography.labelSm,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 4,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  headerActionBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  onlineBtnActive: {
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderColor: 'rgba(140, 211, 204, 0.40)',
  },
  onlineBtnPaused: {
    backgroundColor: 'rgba(255, 180, 171, 0.15)',
    borderColor: 'rgba(255, 180, 171, 0.40)',
  },
  unreadDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: radii.sm,
    backgroundColor: colors.darkPrimary,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 8,
  },
  kpiCard: {
    flex: 1,
    padding: 12,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 4,
  },
  kpiLabel: {
    ...typography.labelSm,
    color: colors.darkOnSurfaceVariant,
  },
  kpiValue: {
    ...typography.titleLg,
    color: colors.darkOnSurface,
  },
  kpiMeta: {
    ...typography.bodySm,
  },
  checkinCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.30)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  checkinLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  checkinIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: 'rgba(228, 153, 125, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.30)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkinTextCol: {
    flex: 1,
    minWidth: 0,
  },
  checkinTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  checkinSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  checkinBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  checkinBtnText: {
    ...typography.labelSm,
    color: colors.darkSurfaceContainerLowest,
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
  sectionLink: {
    ...typography.labelSm,
    color: colors.darkPrimary,
  },
  activeSessionCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 12,
  },
  emptyCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 4,
  },
  emptyTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  emptySub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  sessionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sessionIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  sessionAvatar: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  sessionTextCol: {
    flex: 1,
    minWidth: 0,
  },
  sessionCustomer: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  sessionMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  timerChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  timerChipText: {
    ...typography.monoMd,
    color: colors.darkTertiary,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainerLow,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.darkTertiary,
    borderRadius: radii.sm,
  },
  sessionBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 2,
  },
  sessionPaidText: {
    flex: 1,
    ...typography.monoMd,
    color: colors.darkOnSurfaceVariant,
  },
  completeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  completeBtnText: {
    ...typography.labelSm,
    color: colors.darkSurfaceContainerLowest,
  },
  upNextList: {
    gap: 8,
  },
  upNextCard: {
    padding: 14,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  upNextLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  timeBox: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  timeBoxText: {
    ...typography.monoMd,
  },
  upNextTextCol: {
    flex: 1,
    minWidth: 0,
  },
  upNextCustomer: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  upNextMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  upNextBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  upNextBtnText: {
    ...typography.labelSm,
    color: colors.darkOnSurface,
  },
  manageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  manageTile: {
    width: '48%',
    flexGrow: 1,
    padding: 14,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  manageIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  manageTextCol: {
    flex: 1,
    minWidth: 0,
  },
  manageTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  manageSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
});
