import React, { useState } from 'react';
import {
  Modal,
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
import { PartnerSubHeader } from '../components/PartnerSubHeader';
import { usePartnerState } from '../context/PartnerStateContext';
import type { PartnerStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<PartnerStackParamList, 'PartnerHours'>;

const OPEN_OPTIONS = ['09:00 AM', '10:00 AM', '11:00 AM'];
const CLOSE_OPTIONS = ['08:00 PM', '09:00 PM', '10:00 PM'];
const HOLIDAY_PRESETS = ['', '2026-12-31', '2027-01-01', '2027-01-26'];

export function PartnerHoursScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    acceptingBookings,
    toggleAcceptingBookings,
    schedule,
    toggleDayOpen,
    updateDayTime,
    copyMonToAll,
    lunchBreakEnabled,
    toggleLunchBreak,
    holidayClosure,
    setHolidayClosure,
    saveStudioSchedule,
  } = usePartnerState();

  const [savedToast, setSavedToast] = useState(false);
  const [timePicker, setTimePicker] = useState<{
    day: string;
    field: 'startTime' | 'endTime';
  } | null>(null);

  const handleSave = async () => {
    await saveStudioSchedule();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const cycleHoliday = () => {
    const idx = HOLIDAY_PRESETS.indexOf(holidayClosure);
    const next = HOLIDAY_PRESETS[(idx + 1) % HOLIDAY_PRESETS.length];
    setHolidayClosure(next);
  };

  return (
    <GlowBackground variant="home">
      <PartnerSubHeader
        title="Studio Hours"
        subtitle="Availability & Breaks"
        onBack={() => navigation.goBack()}
        rightBadge={{
          label: acceptingBookings ? 'Open' : 'Paused',
          tone: acceptingBookings ? 'tertiary' : 'error',
        }}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 108 + insets.bottom },
        ]}
      >
        {/* Accepting New Bookings */}
        <View style={styles.card}>
          <View style={styles.cardInfo}>
            <Text style={styles.cardTitle}>Accepting New Bookings</Text>
            <Text style={styles.cardSub}>
              {acceptingBookings
                ? 'Visible to customers on Kora'
                : 'Temporarily hidden from new bookings'}
            </Text>
          </View>
          <Pressable
            onPress={toggleAcceptingBookings}
            style={[
              styles.acceptBtn,
              acceptingBookings ? styles.acceptBtnLive : styles.acceptBtnPaused,
            ]}
          >
            <Text
              style={[
                styles.acceptBtnText,
                { color: acceptingBookings ? colors.darkTertiary : colors.darkError },
              ]}
            >
              {acceptingBookings ? 'Live' : 'Paused'}
            </Text>
          </Pressable>
        </View>

        {/* Weekly Schedule */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>WEEKLY SCHEDULE</Text>
            <Pressable onPress={copyMonToAll}>
              <Text style={styles.copyLink}>Copy Mon to All</Text>
            </Pressable>
          </View>

          <View style={styles.scheduleCard}>
            {schedule.map((row, idx) => (
              <View
                key={row.day}
                style={[styles.dayRow, idx > 0 && styles.dayRowBorder]}
              >
                <View style={styles.dayLeft}>
                  <Pressable
                    onPress={() => toggleDayOpen(row.day)}
                    style={[
                      styles.dayToggle,
                      row.open ? styles.dayToggleOpen : styles.dayToggleClosed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayToggleText,
                        { color: row.open ? colors.darkTertiary : colors.darkOnSurfaceVariant },
                      ]}
                    >
                      {row.open ? 'Open' : 'Closed'}
                    </Text>
                  </Pressable>
                  <Text style={styles.dayShort}>{row.short}</Text>
                </View>

                <View style={[styles.timesWrap, !row.open && styles.timesDisabled]}>
                  <Pressable
                    disabled={!row.open}
                    onPress={() => setTimePicker({ day: row.day, field: 'startTime' })}
                    style={styles.timePill}
                  >
                    <Text style={styles.timeText}>{row.startTime}</Text>
                  </Pressable>
                  <Text style={styles.dash}>–</Text>
                  <Pressable
                    disabled={!row.open}
                    onPress={() => setTimePicker({ day: row.day, field: 'endTime' })}
                    style={styles.timePill}
                  >
                    <Text style={styles.timeText}>{row.endTime}</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Breaks & Holiday Closures */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>BREAKS &amp; HOLIDAY CLOSURES</Text>
          <View style={styles.breaksCard}>
            <View style={styles.breakRow}>
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle}>Daily Staff Lunch Break</Text>
                <Text style={styles.breakMono}>01:30 PM – 02:15 PM</Text>
              </View>
              <Pressable
                onPress={toggleLunchBreak}
                style={[
                  styles.smallToggle,
                  lunchBreakEnabled ? styles.smallToggleOn : styles.smallToggleOff,
                ]}
              >
                <Text
                  style={[
                    styles.smallToggleText,
                    {
                      color: lunchBreakEnabled
                        ? colors.darkTertiary
                        : colors.darkOnSurfaceVariant,
                    },
                  ]}
                >
                  {lunchBreakEnabled ? 'Enabled' : 'Off'}
                </Text>
              </Pressable>
            </View>

            <View style={styles.holidayRow}>
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle}>Upcoming Holiday Closure</Text>
                <Text style={styles.cardSub}>
                  {holidayClosure ? `Closed on ${holidayClosure}` : 'None scheduled'}
                </Text>
              </View>
              <Pressable onPress={cycleHoliday} style={styles.dateBtn}>
                <Text style={styles.dateBtnText}>
                  {holidayClosure || 'Pick Date'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        {savedToast ? (
          <View style={styles.toast}>
            <Text style={styles.toastText}>Studio hours updated and synced to Kora!</Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Sticky Save CTA */}
      <View
        style={[
          styles.stickyFooter,
          { paddingBottom: Math.max(12, insets.bottom + 8) },
        ]}
      >
        <Pressable onPress={handleSave} style={styles.saveCta}>
          <Text style={styles.saveCtaText}>Save Studio Hours</Text>
        </Pressable>
      </View>

      {/* Time Option Picker Modal */}
      <Modal
        visible={!!timePicker}
        transparent
        animationType="fade"
        onRequestClose={() => setTimePicker(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {timePicker?.day} ·{' '}
                {timePicker?.field === 'startTime' ? 'Opening Time' : 'Closing Time'}
              </Text>
              <Pressable onPress={() => setTimePicker(null)} style={styles.closeBtn}>
                <MaterialIcons name="close" size={18} color={colors.darkOnSurface} />
              </Pressable>
            </View>

            <View style={styles.optionList}>
              {(timePicker?.field === 'startTime' ? OPEN_OPTIONS : CLOSE_OPTIONS).map(
                (opt) => (
                  <Pressable
                    key={opt}
                    onPress={() => {
                      if (timePicker) {
                        updateDayTime(timePicker.day, timePicker.field, opt);
                      }
                      setTimePicker(null);
                    }}
                    style={styles.optionRow}
                  >
                    <Text style={styles.optionText}>{opt}</Text>
                  </Pressable>
                )
              )}
            </View>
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
  card: {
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
  cardInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  cardTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  cardSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  acceptBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.md,
    borderWidth: 1,
  },
  acceptBtnLive: {
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  acceptBtnPaused: {
    backgroundColor: colors.darkSurfaceContainer,
    borderColor: colors.darkOutlineVariant,
  },
  acceptBtnText: {
    ...typography.labelMd,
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
  copyLink: {
    ...typography.labelSm,
    color: colors.darkPrimary,
  },
  scheduleCard: {
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    overflow: 'hidden',
  },
  dayRow: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  dayRowBorder: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 52, 48, 0.6)',
  },
  dayLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dayToggle: {
    width: 52,
    paddingVertical: 4,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
  },
  dayToggleOpen: {
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  dayToggleClosed: {
    backgroundColor: colors.darkSurfaceContainer,
    borderColor: colors.darkOutlineVariant,
  },
  dayToggleText: {
    ...typography.labelSm,
  },
  dayShort: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  timesWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timesDisabled: {
    opacity: 0.4,
  },
  timePill: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  timeText: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurface,
  },
  dash: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  breaksCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 12,
  },
  breakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  breakMono: {
    ...typography.monoMd,
    color: colors.darkOnSurfaceVariant,
  },
  smallToggle: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  smallToggleOn: {
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  smallToggleOff: {
    backgroundColor: colors.darkSurfaceContainer,
    borderColor: colors.darkOutlineVariant,
  },
  smallToggleText: {
    ...typography.labelSm,
  },
  holidayRow: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 52, 48, 0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  dateBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  dateBtnText: {
    ...typography.monoMd,
    color: colors.darkOnSurface,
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
    textAlign: 'center',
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
  optionList: {
    gap: 8,
  },
  optionRow: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
  },
  optionText: {
    ...typography.monoMd,
    color: colors.darkOnSurface,
  },
});
