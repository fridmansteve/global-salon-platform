import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Linking,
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
import { useAppState } from '../context/AppStateContext';
import {
  LIVE_CHAT_BOOKINGS,
  LIVE_CHAT_CHIP_IDS,
} from '../data/finalScreensData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'LiveChatSupport'>;

interface ChatMessage {
  id: string;
  from: 'agent' | 'user';
  text: string;
  time: string;
}

const QUICK_REPLIES = [
  'Check-in OTP help',
  'Reschedule my slot',
  'Refund status',
  'Download GST invoice',
];

function formatNowTime(): string {
  const now = new Date();
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
}

function TypingDots() {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const makeAnim = (val: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(val, {
            toValue: -3,
            duration: 240,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(val, {
            toValue: 0,
            duration: 240,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.delay(450 - delay),
        ])
      );
    const a1 = makeAnim(dot1, 0);
    const a2 = makeAnim(dot2, 150);
    const a3 = makeAnim(dot3, 300);
    a1.start();
    a2.start();
    a3.start();
    return () => {
      a1.stop();
      a2.stop();
      a3.stop();
    };
  }, [dot1, dot2, dot3]);

  return (
    <View style={styles.agentRow}>
      <View style={styles.agentAvatar}>
        <MaterialIcons name="support-agent" size={16} color={colors.darkTertiary} />
      </View>
      <View style={styles.typingBubble}>
        {[dot1, dot2, dot3].map((v, idx) => (
          <Animated.View
            key={idx}
            style={[styles.typingDot, { transform: [{ translateY: v }] }]}
          />
        ))}
      </View>
    </View>
  );
}

export function LiveChatSupportScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { profile } = useAppState();
  const scrollRef = useRef<{ scrollToEnd: (opts?: { animated?: boolean }) => void } | null>(null);

  const initialId =
    route.params?.bookingId && LIVE_CHAT_BOOKINGS[route.params.bookingId]
      ? route.params.bookingId
      : '849201';

  const [currentBookingId, setCurrentBookingId] = useState(initialId);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const bookingInfo = LIVE_CHAT_BOOKINGS[currentBookingId] || LIVE_CHAT_BOOKINGS['849201'];

  const scrollToEnd = () => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);
  };

  const getSmartReply = (userText: string): string => {
    const lower = userText.toLowerCase();
    if (lower.includes('otp') || lower.includes('check-in')) {
      return `Your 4-digit check-in OTP for #KRA-${currentBookingId} is available on your Booking Confirmed page. Share it at ${bookingInfo.salon} reception to start your service timer.`;
    }
    if (lower.includes('reschedule') || lower.includes('slot')) {
      return `You can reschedule #KRA-${currentBookingId} for free up to 2 hours before your slot. Tap "Reschedule" in the card above or tell me your preferred time!`;
    }
    if (lower.includes('refund')) {
      return `For #KRA-${currentBookingId}, UPI & card refunds are processed within 3–5 business days, and Kora Wallet refunds are instant.`;
    }
    if (lower.includes('invoice') || lower.includes('gst')) {
      return `I’ve unlocked the 18% GST Tax Invoice for #KRA-${currentBookingId}. Tap "GST Invoice" above to view or download the PDF.`;
    }
    return `Got it! I’ve noted this for #KRA-${currentBookingId} (${bookingInfo.salon}) and will keep you updated right here.`;
  };

  const triggerReply = (userText: string) => {
    setTyping(true);
    scrollToEnd();
    setTimeout(() => {
      setTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          from: 'agent',
          text: getSmartReply(userText),
          time: formatNowTime(),
        },
      ]);
      scrollToEnd();
    }, 650);
  };

  const sendMessageText = (text: string, replySeed?: string) => {
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, from: 'user', text, time: formatNowTime() },
    ]);
    scrollToEnd();
    triggerReply(replySeed ?? text);
  };

  const handleSend = () => {
    const val = input.trim();
    if (!val) return;
    setInput('');
    sendMessageText(val);
  };

  const handleAttachReceipt = () => {
    sendMessageText(`Attached booking summary for #KRA-${currentBookingId}.`, 'invoice');
  };

  const openBookingView = () => {
    if (bookingInfo.target === 'BookingCompleted') {
      navigation.navigate('BookingCompleted', { bookingId: currentBookingId });
    } else if (bookingInfo.target === 'BookingCancelled') {
      navigation.navigate('BookingCancelled', { bookingId: currentBookingId });
    } else {
      navigation.navigate('BookingConfirmation');
    }
  };

  return (
    <GlowBackground variant="home">
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Support Header */}
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(spacing.gutterMd, insets.top + 8) },
          ]}
        >
          <View style={styles.headerLeft}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityLabel="Back to Help and Support"
              style={styles.iconBtn}
            >
              <MaterialIcons name="arrow-back" size={18} color={colors.darkOnSurface} />
            </Pressable>

            <View style={styles.avatarWrap}>
              <View style={styles.conciergeBox}>
                <MaterialIcons name="support-agent" size={21} color={colors.darkTertiary} />
              </View>
              <View style={styles.onlineDot} />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                Kora Concierge
              </Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                Live Support · ~2 min reply
              </Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            <Pressable
              onPress={() => Linking.openURL('tel:+918045689000').catch(() => {})}
              accessibilityLabel="Call Kora Concierge"
              style={styles.iconBtn}
            >
              <MaterialIcons name="call" size={18} color={colors.darkOnSurface} />
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate('SupportTickets')}
              accessibilityLabel="Support Tickets"
              style={styles.iconBtn}
            >
              <MaterialIcons
                name="confirmation-number"
                size={18}
                color={colors.darkPrimary}
              />
            </Pressable>
          </View>
        </View>

        {/* Booking Context Strip */}
        <View style={styles.contextStrip}>
          <View style={styles.contextLeft}>
            <View style={styles.codeChip}>
              <Text style={styles.codeChipText}>#KRA-{currentBookingId}</Text>
            </View>
            <Text style={styles.contextInfo} numberOfLines={1}>
              {bookingInfo.salon} · {bookingInfo.status}
            </Text>
          </View>
          <Pressable onPress={openBookingView}>
            <Text style={styles.viewLink}>View</Text>
          </Pressable>
        </View>

        {/* Switch Active Booking Strip */}
        <View style={styles.topicStripWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.topicStrip}
          >
            <Text style={styles.topicLabel}>Topic:</Text>
            {LIVE_CHAT_CHIP_IDS.map((bid) => {
              const active = bid === currentBookingId;
              return (
                <Pressable
                  key={bid}
                  onPress={() => setCurrentBookingId(bid)}
                  style={[styles.topicChip, active && styles.topicChipActive]}
                >
                  <Text
                    style={[
                      styles.topicChipText,
                      active && styles.topicChipTextActive,
                    ]}
                  >
                    #KRA-{bid}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Chat Thread */}
        <ScrollView
          ref={scrollRef as React.RefObject<never>}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.thread,
            { paddingBottom: 156 + Math.max(0, insets.bottom) },
          ]}
        >
          <View style={styles.dayPill}>
            <Text style={styles.dayPillText}>Today · Live Session</Text>
          </View>

          {/* Welcome Message */}
          <View style={styles.agentRow}>
            <View style={styles.agentAvatar}>
              <MaterialIcons name="support-agent" size={16} color={colors.darkTertiary} />
            </View>
            <View style={styles.agentBubble}>
              <Text style={styles.agentText}>
                Hi {profile.name || 'Steve'}! I’m Priya from Kora Concierge. I have your booking{' '}
                <Text style={styles.inlineCode}>#KRA-{currentBookingId}</Text> at{' '}
                {bookingInfo.salon} open. How can I help?
              </Text>
              <Text style={styles.agentTime}>Just now</Text>
            </View>
          </View>

          {/* Instant Self-Service Card */}
          <View style={styles.agentRow}>
            <View style={[styles.agentAvatar, { opacity: 0 }]} />
            <View style={styles.selfServiceCard}>
              <Text style={styles.microUpper}>INSTANT SELF-SERVICE</Text>
              <View style={styles.selfServiceGrid}>
                <Pressable
                  onPress={() => navigation.navigate('RescheduleBooking')}
                  style={styles.selfBtn}
                >
                  <MaterialIcons name="event-repeat" size={15} color={colors.darkPrimary} />
                  <Text style={styles.selfBtnText}>Reschedule</Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    navigation.navigate('Invoice', { bookingId: currentBookingId })
                  }
                  style={styles.selfBtn}
                >
                  <MaterialIcons name="receipt-long" size={15} color={colors.darkTertiary} />
                  <Text style={styles.selfBtnText}>GST Invoice</Text>
                </Pressable>
              </View>
            </View>
          </View>

          {/* Live Messages */}
          {messages.map((msg) => {
            if (msg.from === 'user') {
              return (
                <View key={msg.id} style={styles.userRow}>
                  <View style={styles.userBubble}>
                    <Text style={styles.userText}>{msg.text}</Text>
                    <Text style={styles.userTime}>{msg.time}</Text>
                  </View>
                </View>
              );
            }
            return (
              <View key={msg.id} style={styles.agentRow}>
                <View style={styles.agentAvatar}>
                  <MaterialIcons
                    name="support-agent"
                    size={16}
                    color={colors.darkTertiary}
                  />
                </View>
                <View style={styles.agentBubble}>
                  <Text style={styles.agentText}>{msg.text}</Text>
                  <Text style={styles.agentTime}>{msg.time}</Text>
                </View>
              </View>
            );
          })}

          {typing && <TypingDots />}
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
              {QUICK_REPLIES.map((label) => (
                <Pressable
                  key={label}
                  onPress={() => sendMessageText(label)}
                  style={styles.quickChip}
                >
                  <Text style={styles.quickChipText}>{label}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.inputRow}>
              <Pressable
                onPress={handleAttachReceipt}
                accessibilityLabel="Attach booking receipt"
                style={styles.attachBtn}
              >
                <MaterialIcons
                  name="attach-file"
                  size={19}
                  color={colors.darkOnSurfaceVariant}
                />
              </Pressable>
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder="Message Kora Concierge..."
                placeholderTextColor={colors.darkOnSurfaceVariant}
                returnKeyType="send"
                onSubmitEditing={handleSend}
                style={styles.input}
              />
              <Pressable
                onPress={handleSend}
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
    gap: 8,
    paddingHorizontal: spacing.gutterMd,
    paddingBottom: 12,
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWrap: { position: 'relative' },
  conciergeBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineDot: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.darkTertiary,
    borderWidth: 2,
    borderColor: colors.darkSurfaceContainerLowest,
  },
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
  viewLink: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
    textDecorationLine: 'underline',
  },
  topicStripWrap: {
    backgroundColor: 'rgba(18, 15, 14, 0.72)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.4)',
  },
  topicStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 8,
  },
  topicLabel: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurfaceVariant,
    marginRight: 4,
  },
  topicChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  topicChipActive: {
    backgroundColor: colors.darkOnSurface,
    borderColor: colors.darkOnSurface,
  },
  topicChipText: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
  },
  topicChipTextActive: {
    color: colors.darkSurfaceContainerLowest,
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
  agentRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    maxWidth: '90%',
  },
  agentAvatar: {
    width: 28,
    height: 28,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  agentBubble: {
    flexShrink: 1,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  agentText: {
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  inlineCode: {
    fontFamily: fonts.monoMedium,
    color: colors.darkPrimary,
  },
  agentTime: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
    marginTop: 4,
  },
  selfServiceCard: {
    flex: 1,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 8,
  },
  microUpper: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 0.9,
    color: colors.darkOnSurfaceVariant,
  },
  selfServiceGrid: {
    flexDirection: 'row',
    gap: 6,
  },
  selfBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  selfBtnText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  userRow: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
  },
  userBubble: {
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkOnSurface,
  },
  userText: {
    ...typography.bodyMd,
    color: colors.darkSurfaceContainerLowest,
  },
  userTime: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: 'rgba(18, 15, 14, 0.65)',
    marginTop: 4,
    textAlign: 'right',
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.darkTertiary,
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
  attachBtn: {
    width: 40,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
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
