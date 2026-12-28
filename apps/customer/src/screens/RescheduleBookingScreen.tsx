import React, { useMemo, useState } from 'react';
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
import { useAppState } from '../context/AppStateContext';
import { ATELIER_IMG_URI } from '../data/accountData';
import { BOOKING_SERVICES } from '../data/bookingData';
import {
  RESCHEDULE_DATES,
  RESCHEDULE_REASONS,
  RESCHEDULE_SLOT_GROUPS,
  RESCHEDULE_STYLISTS,
} from '../data/finalScreensData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'RescheduleBooking'>;

export function RescheduleBookingScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { booking, rescheduleBooking } = useAppState();

  const [termsAccepted, setTermsAccepted] = useState(true);
  const [selectedReason, setSelectedReason] = useState(RESCHEDULE_REASONS[0]);
  const [selectedStylist, setSelectedStylist] = useState(
    booking.stylistName || RESCHEDULE_STYLISTS[0].fullName
  );
  const [selectedDate, setSelectedDate] = useState(RESCHEDULE_DATES[1].label);
  const [selectedSlot, setSelectedSlot] = useState('11:15 AM');

  const servicesSummary = useMemo(() => {
    const names = BOOKING_SERVICES.filter((s) =>
      booking.selectedServiceIds.includes(s.id)
    ).map((s) => s.shortName);
    return names.length > 0 ? names.join(' + ') : 'Haircut + Beard Sculpt';
  }, [booking.selectedServiceIds]);

  const handleConfirm = () => {
    if (!termsAccepted) return;
    rescheduleBooking({
      stylistName: selectedStylist,
      dateLabel: selectedDate,
      timeSlot: selectedSlot,
      reason: selectedReason,
    });
    navigation.navigate('BookingRescheduled');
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
              accessibilityLabel="Back to Booking Confirmation"
              style={styles.backBtn}
            >
              <MaterialIcons name="arrow-back" size={18} color={colors.darkOnSurface} />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                Reschedule Booking
              </Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                #KRA-849201 · {booking.salonName}
              </Text>
            </View>
          </View>
          <View style={styles.feeBadge}>
            <Text style={styles.feeBadgeText}>₹0 Fee</Text>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 112 + Math.max(0, insets.bottom) },
          ]}
        >
          {/* Current Booking Slot Recap */}
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.microUpper}>CURRENT SLOT</Text>
              <View style={styles.windowBadge}>
                <Text style={styles.windowBadgeText}>Free Window</Text>
              </View>
            </View>
            <View style={styles.recapRow}>
              <Image source={ATELIER_IMG_URI} style={styles.salonThumb} />
              <View style={{ flex: 1 }}>
                <Text style={styles.recapTitle} numberOfLines={1}>
                  {booking.dateLabel} · {booking.timeSlot}
                </Text>
                <Text style={styles.bodyMuted} numberOfLines={1}>
                  {servicesSummary} · {booking.stylistName}
                </Text>
              </View>
            </View>
          </View>

          {/* Rescheduling Terms & Conditions */}
          <View style={styles.card}>
            <View style={styles.policyHeader}>
              <MaterialIcons name="gavel" size={18} color={colors.darkPrimary} />
              <Text style={styles.cardTitle}>Rescheduling Terms & Conditions</Text>
            </View>

            <View style={styles.termsBox}>
              <Text style={styles.bullet}>
                • Free rescheduling up to <Text style={styles.boldWhite}>2 hours</Text> before
                your slot (max 2 reschedules per booking).
              </Text>
              <Text style={styles.bullet}>
                • Your <Text style={styles.boldWhite}>GLOW20</Text> &{' '}
                <Text style={styles.boldWhite}>10% Pay Now</Text> discounts carry over
                automatically.
              </Text>
              <Text style={styles.bullet}>
                • Changes within 2 hours of the slot are subject to chair availability and a{' '}
                <Text style={styles.boldWhite}>₹99</Text> fee.
              </Text>
            </View>

            <Pressable
              onPress={() => setTermsAccepted((v) => !v)}
              style={styles.consentRow}
            >
              <View
                style={[
                  styles.checkbox,
                  termsAccepted && styles.checkboxChecked,
                ]}
              >
                {termsAccepted && (
                  <MaterialIcons name="check" size={13} color={colors.darkOnPrimary} />
                )}
              </View>
              <Text style={styles.consentText}>
                I agree to Kora's rescheduling{' '}
                <Text
                  onPress={() => navigation.navigate('Legal', { initialTab: 'terms' })}
                  style={styles.termsLink}
                >
                  Terms & Conditions
                </Text>
                .
              </Text>
            </Pressable>
          </View>

          {/* Reason Chips */}
          <View style={styles.section}>
            <Text style={styles.microUpper}>REASON (OPTIONAL)</Text>
            <View style={styles.reasonsRow}>
              {RESCHEDULE_REASONS.map((reason) => {
                const active = selectedReason === reason;
                return (
                  <Pressable
                    key={reason}
                    onPress={() => setSelectedReason(reason)}
                    style={[styles.reasonChip, active && styles.reasonChipActive]}
                  >
                    <Text
                      style={[
                        styles.reasonText,
                        active && styles.reasonTextActive,
                      ]}
                    >
                      {reason}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Choose Stylist */}
          <View style={styles.section}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Choose Stylist</Text>
              <Text style={styles.sameRate}>Same rate</Text>
            </View>
            <View style={styles.stylistGrid}>
              {RESCHEDULE_STYLISTS.map((st) => {
                const active = selectedStylist === st.fullName;
                return (
                  <Pressable
                    key={st.id}
                    onPress={() => setSelectedStylist(st.fullName)}
                    style={[styles.stylistPill, active && styles.stylistPillActive]}
                  >
                    {st.avatarUri ? (
                      <Image source={st.avatarUri} style={styles.stylistAvatar} />
                    ) : (
                      <View style={styles.anyStylistIcon}>
                        <MaterialIcons name="groups" size={20} color={colors.darkOnSurface} />
                      </View>
                    )}
                    <View style={{ flex: 1 }}>
                      <Text style={styles.stylistShort} numberOfLines={1}>
                        {st.shortName}
                      </Text>
                      <Text
                        style={[
                          styles.stylistSub,
                          active && { color: colors.darkPrimary },
                        ]}
                        numberOfLines={1}
                      >
                        {st.subtitle}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Select New Date */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select New Date</Text>
            <View style={styles.dateRow}>
              {RESCHEDULE_DATES.map((d) => {
                const active = selectedDate === d.label;
                return (
                  <Pressable
                    key={d.label}
                    onPress={() => setSelectedDate(d.label)}
                    style={[styles.dateBtn, active && styles.dateBtnActive]}
                  >
                    <Text
                      style={[
                        styles.dateDay,
                        active && { color: colors.darkSurfaceContainerLowest },
                      ]}
                    >
                      {d.day}
                    </Text>
                    <Text
                      style={[
                        styles.dateNum,
                        active && { color: colors.darkSurfaceContainerLowest },
                      ]}
                    >
                      {d.num}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Slot Groups */}
          {RESCHEDULE_SLOT_GROUPS.map((group) => (
            <View key={group.title} style={styles.section}>
              <Text style={styles.microUpper}>{group.title}</Text>
              <View style={styles.slotsGrid}>
                {group.slots.map((slot) => {
                  const active = selectedSlot === slot.label;
                  if (slot.disabled) {
                    return (
                      <View key={slot.label} style={styles.slotDisabled}>
                        <Text style={styles.slotDisabledText}>{slot.label}</Text>
                      </View>
                    );
                  }
                  return (
                    <Pressable
                      key={slot.label}
                      onPress={() => setSelectedSlot(slot.label)}
                      style={[styles.slotBtn, active && styles.slotBtnActive]}
                    >
                      <Text
                        style={[
                          styles.slotText,
                          active && styles.slotTextActive,
                        ]}
                      >
                        {slot.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
        </ScrollView>

        {/* Sticky Bottom Confirmation Bar */}
        <View
          style={[
            styles.bottomOuter,
            { paddingBottom: Math.max(10, insets.bottom + 6) },
          ]}
        >
          <View style={styles.bottomBar}>
            <View style={{ flex: 1 }}>
              <Text style={styles.bottomMeta}>New slot · ₹0 Fee</Text>
              <Text style={styles.bottomSlot} numberOfLines={1}>
                {selectedDate} · {selectedSlot}
              </Text>
            </View>
            <Pressable
              onPress={handleConfirm}
              disabled={!termsAccepted}
              style={[
                styles.confirmBtn,
                !termsAccepted && { opacity: 0.4 },
              ]}
            >
              <Text style={styles.confirmBtnText}>Confirm Reschedule</Text>
            </Pressable>
          </View>
        </View>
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
    gap: 10,
    paddingHorizontal: spacing.gutterMd,
    paddingBottom: 12,
    backgroundColor: colors.darkSurfaceContainerLowest,
    borderBottomWidth: 1,
    borderBottomColor: colors.darkOutlineVariant,
  },
  headerLeft: {
    flex: 1,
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
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  headerSub: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
  },
  feeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  feeBadgeText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkTertiary,
  },
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  card: {
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  microUpper: {
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.darkOnSurfaceVariant,
  },
  windowBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  windowBadgeText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkTertiary,
  },
  recapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  salonThumb: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  recapTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  bodyMuted: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  policyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  termsBox: {
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 6,
  },
  bullet: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    lineHeight: 18,
  },
  boldWhite: {
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingTop: 2,
  },
  checkbox: {
    width: 18,
    height: 18,
    marginTop: 1,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.darkOutline,
    backgroundColor: colors.darkSurfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.darkPrimary,
    borderColor: colors.darkPrimary,
  },
  consentText: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    lineHeight: 18,
  },
  termsLink: {
    color: colors.darkPrimary,
    fontFamily: fonts.semiBold,
    textDecorationLine: 'underline',
  },
  section: { gap: 10 },
  sectionTitle: {
    ...typography.headlineMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  sameRate: {
    ...typography.labelSm,
    fontFamily: fonts.semiBold,
    color: colors.darkTertiary,
  },
  reasonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  reasonChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  reasonChipActive: {
    backgroundColor: colors.darkOnSurface,
    borderColor: colors.darkOnSurface,
  },
  reasonText: {
    ...typography.labelSm,
    fontFamily: fonts.semiBold,
    color: colors.darkOnSurfaceVariant,
  },
  reasonTextActive: {
    color: colors.darkSurfaceContainerLowest,
    fontFamily: fonts.bold,
  },
  stylistGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stylistPill: {
    width: '48.6%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  stylistPillActive: {
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 2,
    borderColor: colors.darkPrimary,
  },
  stylistAvatar: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
  },
  anyStylistIcon: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stylistShort: {
    ...typography.labelLg,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  stylistSub: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 6,
  },
  dateBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    gap: 2,
  },
  dateBtnActive: {
    backgroundColor: colors.darkOnSurface,
    borderColor: colors.darkOnSurface,
  },
  dateDay: {
    ...typography.labelSm,
    fontFamily: fonts.semiBold,
    color: colors.darkOnSurfaceVariant,
  },
  dateNum: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  slotsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  slotBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
  },
  slotBtnActive: {
    backgroundColor: colors.darkOnSurface,
    borderColor: colors.darkOnSurface,
  },
  slotText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  slotTextActive: {
    color: colors.darkSurfaceContainerLowest,
  },
  slotDisabled: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
  },
  slotDisabledText: {
    ...typography.labelMd,
    fontFamily: fonts.semiBold,
    color: colors.darkOutline,
    textDecorationLine: 'line-through',
  },
  bottomOuter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  bottomMeta: {
    ...typography.labelSm,
    fontFamily: fonts.semiBold,
    color: colors.darkTertiary,
  },
  bottomSlot: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  confirmBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  confirmBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
});
