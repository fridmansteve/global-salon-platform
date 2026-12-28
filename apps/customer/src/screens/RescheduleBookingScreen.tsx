import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { GlowBackground } from "../components/GlowBackground";
import { useAppState } from "../context/AppStateContext";
import type { RootStackParamList } from "../navigation/types";
import { colors, radii, spacing, typography } from "../theme/tokens";

type Props = NativeStackScreenProps<RootStackParamList, "RescheduleBooking">;

/**
 * Rescheduling is intentionally gated until a server-side availability and
 * booking-update command is deployed. Never offer invented slots or show a
 * local-only confirmation that could mislead a customer.
 */
export function RescheduleBookingScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { booking } = useAppState();
  const bookingId = booking.bookingId || undefined;

  return (
    <GlowBackground variant="home">
      <View style={[s.root, { paddingTop: Math.max(spacing.gutterLg, insets.top + 8), paddingBottom: Math.max(16, insets.bottom + 8) }]}>
        <View style={s.header}>
          <Pressable onPress={() => navigation.goBack()} accessibilityLabel="Go back" style={s.iconBtn}>
            <MaterialIcons name="arrow-back" size={20} color={colors.darkOnSurface} />
          </Pressable>
          <Text style={s.headerTitle}>Reschedule booking</Text>
          <View style={s.iconBtn}><MaterialIcons name="calendar-month" size={20} color={colors.darkOnSurface} /></View>
        </View>

        <View style={s.content}>
          <View style={s.heroIcon}>
            <MaterialIcons name="event-busy" size={34} color={colors.darkPrimary} />
          </View>
          <Text style={s.title}>Rescheduling isn't available yet</Text>
          <Text style={s.description}>We’re connecting live salon availability and server-confirmed booking changes. Until that is ready, we won’t show sample time slots or pretend your appointment has moved.</Text>
          {bookingId ? <Text style={s.reference}>Booking reference · {bookingId}</Text> : null}
          <View style={s.notice}>
            <MaterialIcons name="info-outline" size={20} color={colors.darkPrimary} />
            <Text style={s.noticeText}>Your existing appointment remains unchanged. Contact support if you need help changing it.</Text>
          </View>
        </View>

        <View style={s.actions}>
          <Pressable onPress={() => navigation.navigate("LiveChatSupport", { bookingId })} style={s.primaryBtn}>
            <MaterialIcons name="support-agent" size={18} color={colors.darkSurfaceContainerLowest} />
            <Text style={s.primaryText}>Contact support</Text>
          </Pressable>
          <Pressable onPress={() => navigation.goBack()} style={s.secondaryBtn}>
            <Text style={s.secondaryText}>Keep current appointment</Text>
          </Pressable>
        </View>
      </View>
    </GlowBackground>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: spacing.pageMargin, gap: 18 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { ...typography.titleMd, color: colors.darkOnSurface },
  iconBtn: { width: 40, height: 40, borderRadius: radii.md, backgroundColor: colors.darkSurfaceContainerLow, alignItems: "center", justifyContent: "center" },
  content: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  heroIcon: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.darkSurfaceContainerLow, alignItems: "center", justifyContent: "center" },
  title: { ...typography.headlineLg, color: colors.darkOnSurface, textAlign: "center" },
  description: { ...typography.bodyMd, color: colors.darkOnSurfaceVariant, textAlign: "center", lineHeight: 23 },
  reference: { ...typography.labelSm, color: colors.darkOnSurfaceVariant },
  notice: { flexDirection: "row", gap: 10, padding: 14, borderRadius: radii.md, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant },
  noticeText: { ...typography.bodySm, color: colors.darkOnSurfaceVariant, flex: 1, lineHeight: 20 },
  actions: { gap: 10 },
  primaryBtn: { minHeight: 50, borderRadius: radii.md, backgroundColor: colors.darkPrimary, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 },
  primaryText: { ...typography.labelLg, color: colors.darkSurfaceContainerLowest },
  secondaryBtn: { minHeight: 48, borderRadius: radii.md, borderWidth: 1, borderColor: colors.darkOutlineVariant, alignItems: "center", justifyContent: "center" },
  secondaryText: { ...typography.labelMd, color: colors.darkOnSurface },
});
