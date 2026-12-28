import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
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
import { usePartnerState } from '../context/PartnerStateContext';
import {
  sendPartnerMessageDoc,
  subscribePartnerBookingMessages,
  type PartnerCloudChatMessage,
} from '../lib/partnerApi';
import type { PartnerStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<PartnerStackParamList, 'PartnerChat'>;

const QUICK_REPLIES = [
  { label: 'Chair is ready!', msg: 'Your chair is ready now. Please walk in!' },
  { label: 'Share 4-digit OTP', msg: 'Please share your 4-digit Kora check-in OTP at reception.' },
  { label: '5 mins delay', msg: 'Running 5 mins behind schedule, thank you for your patience.' },
];

function formatCreatedAt(ts: unknown): string {
  const sec = (ts as { seconds?: number } | undefined)?.seconds;
  const dt = sec ? new Date(sec * 1000) : new Date();
  let hours = dt.getHours();
  const minutes = String(dt.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
}

export function PartnerChatScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { chatThreads, bookings, markThreadRead } = usePartnerState();
  const scrollRef = useRef<{ scrollToEnd: (opts?: { animated?: boolean }) => void } | null>(null);

  const thread =
    chatThreads.find(
      (t) => t.id === (route.params?.bookingId || route.params?.threadId)
    ) || chatThreads[0];

  const activeBookingId =
    route.params?.bookingId || route.params?.threadId || thread?.id || '';
  const matchedBk = bookings.find((b) => b.id === activeBookingId);

  const customerName =
    route.params?.customerName || matchedBk?.customerName || thread?.customerName || 'Guest';
  const bookingCode =
    route.params?.bookingCode || matchedBk?.code || thread?.bookingCode || '#KRA';
  const serviceSummary =
    route.params?.serviceSummary ||
    (matchedBk
      ? `${matchedBk.service} · ${matchedBk.stylist} · ${matchedBk.timeSlot}`
      : thread?.serviceSummary || 'Salon Booking');
  const initials =
    thread?.initials ||
    customerName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('') ||
    'KG';

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<PartnerCloudChatMessage[]>([]);

  useEffect(() => {
    if (!activeBookingId) return;
    markThreadRead(activeBookingId);
    const unsub = subscribePartnerBookingMessages(activeBookingId, (rows) => {
      setMessages(rows);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
    });
    return () => unsub();
  }, [activeBookingId]);

  const handleSend = async (overrideText?: string) => {
    const val = (overrideText ?? input).trim();
    if (!val || !activeBookingId || sending) return;
    if (!overrideText) setInput('');
    setSending(true);
    try {
      await sendPartnerMessageDoc(activeBookingId, val);
    } finally {
      setSending(false);
    }
  };

  return (
    <GlowBackground variant="home">
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Top Customer Header */}
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(spacing.gutterMd, insets.top + 8) },
          ]}
        >
          <View style={styles.headerLeft}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityLabel="Back to Messages"
              style={styles.iconBtn}
            >
              <MaterialIcons name="arrow-back" size={20} color={colors.darkOnSurface} />
            </Pressable>

            <View style={styles.avatarWrap}>
              <View style={styles.headerInitialsBox}>
                <Text style={styles.headerInitialsText}>{initials}</Text>
              </View>
              <View style={styles.onlineDot} />
            </View>

            <View style={styles.headerTextWrap}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                {customerName}
              </Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                Live Customer Chat
              </Text>
            </View>
          </View>
        </View>

        {/* Booking Context Strip */}
        <View style={styles.contextStrip}>
          <View style={styles.contextLeft}>
            <View style={styles.codeChip}>
              <Text style={styles.codeChipText}>{bookingCode}</Text>
            </View>
            <Text style={styles.contextInfo} numberOfLines={1}>
              {serviceSummary}
            </Text>
          </View>
          {activeBookingId ? (
            <Pressable
              onPress={() => navigation.navigate('PartnerCheckin', { bookingId: activeBookingId })}
            >
              <Text style={styles.checkinLink}>Check In</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Live Firestore Chat Thread */}
        <ScrollView
          ref={scrollRef as React.RefObject<never>}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.thread,
            { paddingBottom: 152 + Math.max(0, insets.bottom) },
          ]}
        >
          <View style={styles.dayPill}>
            <Text style={styles.dayPillText}>End-to-End Live Studio Chat</Text>
          </View>

          {messages.length === 0 ? (
            <View style={styles.emptyNotice}>
              <Text style={styles.emptyNoticeText}>
                Send a message to {customerName}. It syncs in real time with the customer&apos;s Kora app.
              </Text>
            </View>
          ) : (
            messages.map((msg) => {
              const isOutgoing = msg.senderRole === 'stylist';
              const timeStr = formatCreatedAt(msg.createdAt);
              if (isOutgoing) {
                return (
                  <View key={msg.id} style={styles.studioMsgWrap}>
                    <View style={styles.studioBubble}>
                      <Text style={styles.studioBubbleText}>{msg.text}</Text>
                      <Text style={styles.studioTime}>{timeStr}</Text>
                    </View>
                  </View>
                );
              }
              return (
                <View key={msg.id} style={styles.customerMsgWrap}>
                  <View style={styles.msgAvatarFallback}>
                    <Text style={styles.msgInitials}>{initials}</Text>
                  </View>
                  <View style={styles.customerBubble}>
                    <Text style={styles.customerBubbleText}>{msg.text}</Text>
                    <Text style={styles.customerTime}>{timeStr}</Text>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>

        {/* Bottom Quick Replies & Composer */}
        <View
          style={[
            styles.composerOuter,
            { paddingBottom: Math.max(10, insets.bottom + 6) },
          ]}
        >
          <View style={styles.composerBar}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.quickRow}
            >
              {QUICK_REPLIES.map((qr) => (
                <Pressable
                  key={qr.label}
                  onPress={() => {
                    void handleSend(qr.msg);
                  }}
                  style={styles.quickChip}
                >
                  <Text style={styles.quickChipText}>{qr.label}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.inputRow}>
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder={`Message ${customerName.split(' ')[0]}...`}
                placeholderTextColor={colors.darkOnSurfaceVariant}
                returnKeyType="send"
                onSubmitEditing={() => {
                  void handleSend();
                }}
                style={styles.input}
              />
              <Pressable
                onPress={() => {
                  void handleSend();
                }}
                disabled={sending || !activeBookingId}
                accessibilityLabel="Send message"
                style={styles.sendBtn}
              >
                <MaterialIcons
                  name="send"
                  size={20}
                  color={colors.darkSurfaceContainerLowest}
                />
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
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
    paddingBottom: 10,
    backgroundColor: 'rgba(18, 15, 14, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.6)',
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWrap: { position: 'relative' },
  headerInitialsBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInitialsText: {
    ...typography.labelLg,
    color: colors.darkPrimary,
  },
  onlineDot: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 12,
    height: 12,
    borderRadius: radii.sm,
    backgroundColor: colors.darkTertiary,
    borderWidth: 2,
    borderColor: colors.darkSurfaceContainerLowest,
  },
  headerTextWrap: { flex: 1 },
  headerTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  headerSub: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkTertiary,
  },
  contextStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 10,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.6)',
  },
  contextLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  codeChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  codeChipText: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkPrimary,
  },
  contextInfo: {
    flex: 1,
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
  },
  checkinLink: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
    textDecorationLine: 'underline',
  },
  thread: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: 16,
    gap: 14,
  },
  dayPill: {
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  dayPillText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurfaceVariant,
  },
  emptyNotice: {
    padding: 16,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  emptyNoticeText: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    textAlign: 'center',
  },
  studioMsgWrap: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
  },
  studioBubble: {
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkOnSurface,
  },
  studioBubbleText: {
    ...typography.bodyMd,
    color: colors.darkSurfaceContainerLowest,
  },
  studioTime: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: 'rgba(18, 15, 14, 0.65)',
    marginTop: 4,
    textAlign: 'right',
  },
  customerMsgWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    maxWidth: '85%',
  },
  msgAvatarFallback: {
    width: 28,
    height: 28,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  msgInitials: {
    ...typography.labelSm,
    color: colors.darkPrimary,
  },
  customerBubble: {
    flexShrink: 1,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  customerBubbleText: {
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  customerTime: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
    marginTop: 4,
  },
  composerOuter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  composerBar: {
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    borderRadius: radii.lg,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  quickRow: {
    gap: 8,
  },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  quickChipText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
