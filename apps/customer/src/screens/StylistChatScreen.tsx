import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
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
  sendStylistMessageDoc,
  subscribeStylistMessages,
} from '../lib/koraApi';
import { ANANYA_AVATAR_URI, MEERA_AVATAR_URI } from '../data/accountData';
import { ROHAN_AVATAR_URI } from '../data/finalScreensData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'StylistChat'>;

interface ChatMessage {
  id: string;
  from: 'stylist' | 'user';
  text: string;
  time: string;
}

const QUICK_REPLIES = [
  'I am at the reception',
  'Running 10 mins late',
  'Can we add beard trim?',
];

function formatNowTime(): string {
  const now = new Date();
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
}

export function StylistChatScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { booking } = useAppState();
  const scrollRef = useRef<{ scrollToEnd: (opts?: { animated?: boolean }) => void } | null>(null);

  const stylistName = route.params?.stylistName || booking.stylistName || 'Ananya Sharma';
  const firstName = stylistName.split(' ')[0];
  const bookingId = route.params?.bookingId || booking.bookingId || '';
  const bookingCode = bookingId ? `#${bookingId.replace(/^#/, '')}` : `#${booking.bookingCode}`;
  const salonName = route.params?.salonName || booking.salonName || 'Partner Studio';

  const avatarUri = stylistName.toLowerCase().includes('rohan')
    ? ROHAN_AVATAR_URI
    : stylistName.toLowerCase().includes('meera')
    ? MEERA_AVATAR_URI
    : ANANYA_AVATAR_URI;

  const stylistRole = stylistName.toLowerCase().includes('rohan')
    ? 'Master Barber · Live Chat'
    : stylistName.toLowerCase().includes('meera')
    ? 'Lead Aesthetician · Live Chat'
    : 'Senior Stylist · Live Chat';

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const scrollToEnd = () => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);
  };

  useEffect(() => {
    if (!bookingId) return;
    const unsub = subscribeStylistMessages(bookingId, (rows) => {
      setMessages(
        rows.map((r) => {
          const sec = (r.createdAt as { seconds?: number } | undefined)?.seconds;
          const dt = sec ? new Date(sec * 1000) : new Date();
          let h = dt.getHours();
          const m = String(dt.getMinutes()).padStart(2, '0');
          const ap = h >= 12 ? 'PM' : 'AM';
          h = h % 12 || 12;
          return {
            id: r.id,
            from: r.senderRole === 'customer' ? 'user' : 'stylist',
            text: r.text,
            time: `${String(h).padStart(2, '0')}:${m} ${ap}`,
          };
        })
      );
      scrollToEnd();
    });
    return () => unsub();
  }, [bookingId]);

  const dispatchMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || !bookingId || sending) return;
    setSending(true);
    try {
      await sendStylistMessageDoc(bookingId, clean);
      scrollToEnd();
    } finally {
      setSending(false);
    }
  };

  const sendQuick = (text: string) => {
    void dispatchMessage(text);
  };

  const handleSend = () => {
    const val = input.trim();
    if (!val) return;
    setInput('');
    void dispatchMessage(val);
  };

  return (
    <GlowBackground variant="home">
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Top Stylist Header */}
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(spacing.gutterMd, insets.top + 8) },
          ]}
        >
          <View style={styles.headerLeft}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityLabel="Back"
              style={styles.iconBtn}
            >
              <MaterialIcons name="arrow-back" size={20} color={colors.darkOnSurface} />
            </Pressable>

            <View style={styles.avatarWrap}>
              <Image source={avatarUri} style={styles.headerAvatar} />
              <View style={styles.onlineDot} />
            </View>

            <View style={styles.headerTextWrap}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                {stylistName}
              </Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                {stylistRole}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => Linking.openURL('tel:+919845012345').catch(() => {})}
            accessibilityLabel={`Call ${stylistName}`}
            style={styles.iconBtn}
          >
            <MaterialIcons name="call" size={19} color={colors.darkOnSurface} />
          </Pressable>
        </View>

        {/* Booking Context Strip */}
        <View style={styles.contextStrip}>
          <View style={styles.contextLeft}>
            <View style={styles.codeChip}>
              <Text style={styles.codeChipText}>{bookingCode}</Text>
            </View>
            <Text style={styles.contextInfo} numberOfLines={1}>
              {salonName} · 03:30 PM
            </Text>
          </View>
          <Pressable onPress={() => navigation.navigate('BookingConfirmation')}>
            <Text style={styles.detailsLink}>Details</Text>
          </Pressable>
        </View>

        {/* Chat Thread */}
        <ScrollView
          ref={scrollRef as React.RefObject<never>}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.thread,
            { paddingBottom: 152 + Math.max(0, insets.bottom) },
          ]}
        >
          <View style={styles.dayPill}>
            <Text style={styles.dayPillText}>Today · 03:12 PM</Text>
          </View>

          {messages.map((msg) => {
            const isUser = msg.from === 'user';
            if (isUser) {
              return (
                <View key={msg.id} style={styles.userMsgWrap}>
                  <View style={styles.userBubble}>
                    <Text style={styles.userBubbleText}>{msg.text}</Text>
                    <Text style={styles.userTime}>{msg.time}</Text>
                  </View>
                </View>
              );
            }
            return (
              <View key={msg.id} style={styles.stylistMsgWrap}>
                <Image source={avatarUri} style={styles.msgAvatar} />
                <View style={styles.stylistBubble}>
                  <Text style={styles.stylistBubbleText}>{msg.text}</Text>
                  <Text style={styles.stylistTime}>{msg.time}</Text>
                </View>
              </View>
            );
          })}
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
                  onPress={() => sendQuick(label)}
                  style={styles.quickChip}
                >
                  <Text style={styles.quickChipText}>{label}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.inputRow}>
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder={`Message ${firstName}...`}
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
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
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
  detailsLink: {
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
  stylistMsgWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    maxWidth: '86%',
  },
  msgAvatar: {
    width: 28,
    height: 28,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  stylistBubble: {
    flexShrink: 1,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  stylistBubbleText: {
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  stylistTime: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
    marginTop: 4,
  },
  userMsgWrap: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
  },
  userBubble: {
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkOnSurface,
  },
  userBubbleText: {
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
