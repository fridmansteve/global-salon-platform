import React, { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { GlowBackground } from "../components/GlowBackground";
import { listCustomerBookings, type CustomerBookingRecord } from "@deaol/backend/catalog";
import type { RootStackParamList } from "../navigation/types";
import { colors, radii, spacing, typography } from "../theme/tokens";

type Props = NativeStackScreenProps<RootStackParamList, "BookingCancelled">;

function money(minor: number, currency: string) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(minor / 100);
}

export function BookingCancelledScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const bookingId = route.params?.bookingId;
  const [record, setRecord] = useState<CustomerBookingRecord | null>(null);
  const [loading, setLoading] = useState(Boolean(bookingId));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!bookingId) {
      setLoading(false);
      return () => { active = false; };
    }
    void listCustomerBookings().then((rows) => {
      if (active) setRecord(rows.find((item) => item.id === bookingId) ?? null);
    }).catch((e) => {
      if (active) setError(e instanceof Error ? e.message : "Booking details could not be loaded.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [bookingId]);

  const dateLabel = record
    ? new Date(record.starts_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: record.branch?.timezone || record.timezone || "Asia/Kolkata" })
    : null;

  return (
    <GlowBackground variant="home">
      <ScrollView contentContainerStyle={[s.root, { paddingTop: Math.max(spacing.gutterLg, insets.top + 8), paddingBottom: 32 + insets.bottom }]}>
        <View style={s.header}>
          <Pressable onPress={() => navigation.navigate("Bookings")} accessibilityLabel="Back to bookings" style={s.iconBtn}>
            <MaterialIcons name="arrow-back" size={20} color={colors.darkOnSurface} />
          </Pressable>
          <Text style={s.headerTitle}>Booking update</Text>
          <View style={s.iconBtn}><MaterialIcons name="support-agent" size={20} color={colors.darkOnSurface} /></View>
        </View>

        <View style={s.hero}>
          <View style={s.heroIcon}><MaterialIcons name="event-busy" size={30} color={colors.darkError} /></View>
          <Text style={s.title}>Booking cancelled</Text>
          <Text style={s.subtitle}>Your booking cancellation has been recorded.</Text>
          {bookingId ? <Text style={s.reference}>Booking reference · {bookingId}</Text> : null}
        </View>

        {loading ? <ActivityIndicator color={colors.darkPrimary} size="large" /> : null}
        {error ? <Text style={s.error}>{error}</Text> : null}
        {record ? (
          <View style={s.card}>
            <Text style={s.sectionTitle}>Cancellation summary</Text>
            <View style={s.row}><Text style={s.muted}>Salon</Text><Text style={s.value}>{record.salon?.display_name || "Salon"}</Text></View>
            <View style={s.row}><Text style={s.muted}>Location</Text><Text style={s.value}>{[record.branch?.locality, record.branch?.city].filter(Boolean).join(", ") || "—"}</Text></View>
            <View style={s.row}><Text style={s.muted}>Original appointment</Text><Text style={s.value}>{dateLabel || "—"}</Text></View>
            <View style={s.row}><Text style={s.muted}>Services</Text><Text style={s.value}>{record.items.map((item) => item.service_name_snapshot).join(", ") || "—"}</Text></View>
            <View style={s.row}><Text style={s.muted}>Booking total</Text><Text style={s.value}>{money(record.total_minor, record.currency)}</Text></View>
            <View style={s.row}><Text style={s.muted}>Cancelled on</Text><Text style={s.value}>{record.cancelled_at ? new Date(record.cancelled_at).toLocaleString("en-IN") : "—"}</Text></View>
            <View style={s.row}><Text style={s.muted}>Reason</Text><Text style={s.value}>{record.cancellation_reason || "Not provided"}</Text></View>
          </View>
        ) : null}

        <View style={s.notice}>
          <MaterialIcons name="info-outline" size={20} color={colors.darkPrimary} />
          <Text style={s.noticeText}>This screen does not confirm a refund. Refund eligibility and processing must be verified with the payment provider. If you paid online, contact support for the latest payment-specific update.</Text>
        </View>

        <Pressable onPress={() => navigation.navigate("LiveChatSupport", { bookingId })} style={s.primaryBtn}>
          <Text style={s.primaryText}>Contact support</Text>
        </Pressable>
        <Pressable onPress={() => navigation.navigate("Bookings")} style={s.secondaryBtn}>
          <Text style={s.secondaryText}>Back to bookings</Text>
        </Pressable>
      </ScrollView>
    </GlowBackground>
  );
}

const s = StyleSheet.create({
  root: { flexGrow: 1, paddingHorizontal: spacing.pageMargin, gap: 18 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { ...typography.titleMd, color: colors.darkOnSurface },
  iconBtn: { width: 40, height: 40, borderRadius: radii.md, backgroundColor: colors.darkSurfaceContainerLow, alignItems: "center", justifyContent: "center" },
  hero: { alignItems: "center", paddingVertical: 24, gap: 10 },
  heroIcon: { width: 68, height: 68, borderRadius: 34, backgroundColor: colors.darkSurfaceContainerLow, alignItems: "center", justifyContent: "center" },
  title: { ...typography.headlineLg, color: colors.darkOnSurface, textAlign: "center" },
  subtitle: { ...typography.bodyMd, color: colors.darkOnSurfaceVariant, textAlign: "center" },
  reference: { ...typography.labelSm, color: colors.darkOnSurfaceVariant, marginTop: 4 },
  card: { padding: 16, borderRadius: radii.lg, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant, gap: 14 },
  sectionTitle: { ...typography.titleMd, color: colors.darkOnSurface },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 16 },
  muted: { ...typography.bodySm, color: colors.darkOnSurfaceVariant, flex: 1 },
  value: { ...typography.bodySm, color: colors.darkOnSurface, flex: 1.3, textAlign: "right" },
  notice: { flexDirection: "row", gap: 10, padding: 14, borderRadius: radii.md, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant },
  noticeText: { ...typography.bodySm, color: colors.darkOnSurfaceVariant, flex: 1, lineHeight: 20 },
  error: { ...typography.bodySm, color: colors.darkError, textAlign: "center" },
  primaryBtn: { minHeight: 50, borderRadius: radii.md, backgroundColor: colors.darkPrimary, alignItems: "center", justifyContent: "center" },
  primaryText: { ...typography.labelLg, color: colors.darkSurfaceContainerLowest },
  secondaryBtn: { minHeight: 48, borderRadius: radii.md, borderWidth: 1, borderColor: colors.darkOutlineVariant, alignItems: "center", justifyContent: "center" },
  secondaryText: { ...typography.labelMd, color: colors.darkOnSurface },
});
