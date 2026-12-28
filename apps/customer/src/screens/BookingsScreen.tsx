import React, { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import QRCode from "react-native-qrcode-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { BottomNavDock, type DockTab } from "../components/BottomNavDock";
import { GlowBackground } from "../components/GlowBackground";
import { cancelBooking, issueBookingCheckinCode, listCustomerBookings, type CustomerBookingRecord } from "@deaol/backend/catalog";
import type { RootStackParamList } from "../navigation/types";
import { colors, radii, spacing, typography } from "../theme/tokens";

type Props = NativeStackScreenProps<RootStackParamList, "Bookings">;
type Tab = "ongoing" | "cancelled" | "completed";
function money(minor: number, currency: string) { return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(minor / 100); }
function localTime(value: string, timezone: string) { return new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: timezone }); }
function statusLabel(status: string) { return status.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()); }

export function BookingsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [records, setRecords] = useState<CustomerBookingRecord[]>([]);
  const [tab, setTab] = useState<Tab>("ongoing");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [codes, setCodes] = useState<Record<string, { code: string; qrToken: string; expiresAt: string }>>({});
  const [clock, setClock] = useState(Date.now());
  useEffect(() => { const timer = setInterval(() => setClock(Date.now()), 30_000); return () => clearInterval(timer); }, []);
  const [busyId, setBusyId] = useState<string | null>(null);
  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true); else setLoading(true);
    setError(null);
    try { setRecords(await listCustomerBookings()); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load your bookings."); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);
  // Re-fetch authoritative Supabase booking state whenever the customer returns
  // to this screen, and periodically while it remains visible. This keeps
  // cancellation, check-in and service timer status in sync across devices.
  useFocusEffect(useCallback(() => {
    void load();
    const refreshTimer = setInterval(() => { void load(true); }, 30_000);
    return () => clearInterval(refreshTimer);
  }, [load]));
  const filtered = records.filter((b) => {
    if (tab === "cancelled") return b.status === "cancelled" || b.status === "expired";
    if (tab === "completed") return b.status === "completed" || b.status === "no_show";
    return ["pending_payment", "confirmed", "in_progress"].includes(b.status);
  });
  const onCancel = (booking: CustomerBookingRecord) => Alert.alert("Cancel booking?", "This appointment will be cancelled if it is still eligible.", [
    { text: "Keep booking", style: "cancel" },
    { text: "Cancel booking", style: "destructive", onPress: async () => {
      setBusyId(booking.id);
      try { await cancelBooking({ bookingId: booking.id, reason: "Cancelled by customer" }); await load(true); }
      catch (e) { Alert.alert("Could not cancel", e instanceof Error ? e.message : "Please try again."); }
      finally { setBusyId(null); }
    } },
  ]);
  const onShowCode = async (booking: CustomerBookingRecord) => {
    const current = codes[booking.id];
    if (current && new Date(current.expiresAt).getTime() > Date.now()) return;
    setBusyId(booking.id);
    try {
      const result = await issueBookingCheckinCode(booking.id);
      setCodes((prev) => ({ ...prev, [booking.id]: { code: result.checkin_code, qrToken: result.checkin_qr_token, expiresAt: result.expires_at } }));
    } catch (e) { Alert.alert("Check-in code unavailable", e instanceof Error ? e.message : "Please try again."); }
    finally { setBusyId(null); }
  };
  const handleTab = (next: DockTab) => { if (next !== "Bookings") navigation.navigate(next); };
  return <GlowBackground variant="home"><View style={s.root}>
    <View style={[s.header, { paddingTop: Math.max(spacing.gutterLg, insets.top + 8) }]}>
      <Text style={s.title}>Your bookings</Text><Text style={s.subtitle}>Appointments and service updates</Text>
      <View style={s.tabs}>{(["ongoing", "cancelled", "completed"] as const).map((value) => <Pressable key={value} onPress={() => setTab(value)} style={[s.tab, tab === value && s.tabActive]}><Text style={[s.tabText, tab === value && s.tabTextActive]}>{value === "ongoing" ? "Ongoing" : value === "cancelled" ? "Cancelled" : "Completed"}</Text></Pressable>)}</View>
    </View>
    <ScrollView contentContainerStyle={[s.list, { paddingBottom: 112 + insets.bottom }]} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load(true)} tintColor={colors.darkPrimary} />}>
      {loading ? <ActivityIndicator color={colors.darkPrimary} size="large" /> : null}
      {error ? <View style={s.empty}><Text style={s.error}>{error}</Text><Pressable onPress={() => void load()}><Text style={s.link}>Try again</Text></Pressable></View> : null}
      {!loading && !error && filtered.length === 0 ? <View style={s.empty}><MaterialIcons name="event-busy" size={36} color={colors.darkOutline} /><Text style={s.emptyTitle}>No {tab} bookings</Text><Text style={s.muted}>Your appointments will appear here.</Text></View> : null}
      {filtered.map((b) => {
        const timezone = b.branch?.timezone || b.timezone || "Asia/Kolkata";
        const elapsed = b.service_started_at ? Math.max(0, Math.floor((clock - new Date(b.service_started_at).getTime()) / 60000)) : 0;
        const code = codes[b.id];
        return <View key={b.id} style={s.card}>
          <View style={s.cardTop}><View style={{ flex: 1 }}><Text style={s.salon}>{b.salon?.display_name || "Salon"}</Text><Text style={s.location}>{[b.branch?.locality, b.branch?.city].filter(Boolean).join(", ")}</Text></View><View style={s.status}><Text style={s.statusText}>{statusLabel(b.status)}</Text></View></View>
          <View style={s.dateRow}><MaterialIcons name="calendar-month" size={16} color={colors.darkPrimary} /><Text style={s.date}>{localTime(b.starts_at, timezone)}</Text></View>
          <View style={s.rule} />
          {b.items.map((item) => <View key={item.id} style={s.item}><Text style={s.itemName}>{item.service_name_snapshot} · {item.duration_minutes} min</Text><Text style={s.itemPrice}>{money(item.unit_price_minor * item.quantity, item.currency || b.currency)}</Text></View>)}
          <View style={s.totalRow}><Text style={s.muted}>Total</Text><Text style={s.total}>{money(b.total_minor, b.currency)}</Text></View>
          {b.stylist ? <Text style={s.muted}>Stylist · {b.stylist.display_name}</Text> : null}
          {b.status === "in_progress" ? <View style={s.timer}><MaterialIcons name="timer" size={18} color={colors.darkTertiary} /><Text style={s.timerText}>Service in progress · {elapsed} min elapsed</Text></View> : null}
          {code && new Date(code.expiresAt).getTime() > Date.now() ? <View style={s.codeBox}><Text style={s.codeLabel}>SCAN TO CHECK IN</Text><QRCode value={JSON.stringify({ v: 1, booking_id: b.id, token: code.qrToken })} size={176} backgroundColor="#FFFFFF" color="#171412" /><Text style={s.codeLabel}>OR ENTER THIS 4-DIGIT OTP</Text><Text style={s.code}>{code.code}</Text><Text style={s.muted}>QR and OTP expire at {localTime(code.expiresAt, timezone)}</Text></View> : null}
          {b.status === "confirmed" ? <Pressable disabled={busyId === b.id} onPress={() => void onShowCode(b)} style={s.secondaryBtn}>{busyId === b.id ? <ActivityIndicator color={colors.darkOnSurface} /> : <Text style={s.btnText}>Show OTP & QR code</Text>}</Pressable> : null}
          {b.status === "confirmed" || b.status === "pending_payment" ? <Pressable disabled={busyId === b.id} onPress={() => onCancel(b)} style={s.cancelBtn}><Text style={s.cancelText}>{busyId === b.id ? "Please wait…" : "Cancel booking"}</Text></Pressable> : null}
          {b.payment_status ? <Text style={s.payment}>Payment · {statusLabel(b.payment_status)}</Text> : null}
        </View>;
      })}
    </ScrollView><BottomNavDock activeTab="Bookings" onSelect={handleTab} />
  </View></GlowBackground>;
}
const s = StyleSheet.create({
  root: { flex: 1 }, header: { paddingHorizontal: spacing.pageMargin, paddingBottom: 14, backgroundColor: "rgba(18,15,14,0.94)", borderBottomWidth: 1, borderBottomColor: colors.darkOutlineVariant },
  title: { ...typography.titleLg, color: colors.darkOnSurface }, subtitle: { ...typography.bodySm, color: colors.darkOnSurfaceVariant, marginTop: 3 },
  tabs: { flexDirection: "row", gap: 8, marginTop: 16 }, tab: { flex: 1, paddingVertical: 10, borderRadius: radii.md, alignItems: "center", backgroundColor: colors.darkSurfaceContainerLow },
  tabActive: { backgroundColor: colors.darkPrimary }, tabText: { ...typography.labelMd, color: colors.darkOnSurfaceVariant }, tabTextActive: { color: colors.darkSurfaceContainerLowest },
  list: { padding: spacing.pageMargin, gap: 14 }, card: { padding: 16, borderRadius: radii.lg, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant, gap: 10 },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 10 }, salon: { ...typography.titleMd, color: colors.darkOnSurface }, location: { ...typography.bodySm, color: colors.darkOnSurfaceVariant, marginTop: 2 },
  status: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: radii.full, backgroundColor: colors.darkSurfaceContainer }, statusText: { ...typography.labelSm, color: colors.darkPrimary },
  dateRow: { flexDirection: "row", alignItems: "center", gap: 8 }, date: { ...typography.bodyMd, color: colors.darkOnSurface }, rule: { height: 1, backgroundColor: colors.darkOutlineVariant, marginVertical: 2 },
  item: { flexDirection: "row", justifyContent: "space-between", gap: 8 }, itemName: { ...typography.bodySm, color: colors.darkOnSurfaceVariant, flex: 1 }, itemPrice: { ...typography.labelMd, color: colors.darkOnSurface },
  totalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, total: { ...typography.titleMd, color: colors.darkOnSurface }, muted: { ...typography.bodySm, color: colors.darkOnSurfaceVariant },
  timer: { flexDirection: "row", gap: 8, alignItems: "center", padding: 11, borderRadius: radii.md, backgroundColor: "rgba(140,211,204,0.10)" }, timerText: { ...typography.labelMd, color: colors.darkTertiary },
  codeBox: { alignItems: "center", padding: 14, borderRadius: radii.md, backgroundColor: "rgba(233,198,178,0.10)" }, codeLabel: { ...typography.labelSm, color: colors.darkPrimary, letterSpacing: 1 }, code: { fontSize: 34, letterSpacing: 5, fontWeight: "700", color: colors.darkOnSurface, marginVertical: 4 },
  secondaryBtn: { minHeight: 44, borderRadius: radii.md, alignItems: "center", justifyContent: "center", backgroundColor: colors.darkPrimary, padding: 10 }, btnText: { ...typography.labelLg, color: colors.darkSurfaceContainerLowest },
  cancelBtn: { alignItems: "center", padding: 9 }, cancelText: { ...typography.labelMd, color: colors.darkError }, payment: { ...typography.bodySm, color: colors.darkOnSurfaceVariant },
  empty: { alignItems: "center", gap: 10, paddingVertical: 52 }, emptyTitle: { ...typography.titleMd, color: colors.darkOnSurface }, error: { ...typography.bodyMd, color: colors.darkError, textAlign: "center" }, link: { ...typography.labelMd, color: colors.darkPrimary },
});
