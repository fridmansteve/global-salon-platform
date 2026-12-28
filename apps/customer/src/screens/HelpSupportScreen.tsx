import React, { useMemo, useState } from 'react';
import {
  Linking,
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
import { useAppState } from '../context/AppStateContext';
import {
  HELP_BOOKINGS_META,
  HELP_FAQS,
  HELP_TOPICS,
  type SupportTicket,
} from '../data/accountData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'HelpSupport'>;

type UpdateChannel = 'Chat' | 'Call' | 'Email';

export function HelpSupportScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const {
    supportTickets,
    addSupportTicket,
    replySupportTicket,
    toggleSupportTicketStatus,
  } = useAppState();

  const initialBookingId = route.params?.bookingId ?? HELP_BOOKINGS_META[0].id;
  const [selectedBookingId, setSelectedBookingId] = useState(
    HELP_BOOKINGS_META.some((b) => b.id === initialBookingId)
      ? initialBookingId
      : HELP_BOOKINGS_META[0].id
  );
  const [selectedTopic, setSelectedTopic] = useState(HELP_TOPICS[0].label);
  const [issueText, setIssueText] = useState('');
  const [channel, setChannel] = useState<UpdateChannel>('Chat');
  const [banner, setBanner] = useState<string | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const selectedBooking = useMemo(
    () => HELP_BOOKINGS_META.find((b) => b.id === selectedBookingId) ?? HELP_BOOKINGS_META[0],
    [selectedBookingId]
  );

  const activeTicket = useMemo(
    () => supportTickets.find((t) => t.id === activeTicketId) ?? null,
    [supportTickets, activeTicketId]
  );

  const openCount = useMemo(
    () => supportTickets.filter((t) => t.status === 'OPEN').length,
    [supportTickets]
  );

  const handleSubmitTicket = () => {
    const desc = issueText.trim();
    if (!desc) return;
    const newTicket: SupportTicket = {
      id: `TKT-${Math.floor(5000 + Math.random() * 4999)}`,
      bookingId: selectedBooking.id,
      topic: selectedTopic,
      summary: desc,
      status: 'OPEN',
      channel,
      updated: 'Just now',
      messages: [
        { sender: 'user', text: desc, time: 'Just now' },
        {
          sender: 'agent',
          text: `We've received your request for #KRA-${selectedBooking.id}. Our concierge will update you via ${channel} within 60 minutes.`,
          time: 'Just now',
        },
      ],
    };
    addSupportTicket(newTicket);
    setIssueText('');
    setBanner(`Support ticket #${newTicket.id} raised for #KRA-${selectedBooking.id}.`);
  };

  const handleSendReply = () => {
    if (!activeTicket) return;
    const msg = replyText.trim();
    if (!msg) return;
    replySupportTicket(activeTicket.id, msg);
    setReplyText('');
  };

  const handleCallConcierge = () => {
    Linking.openURL('tel:+918045689000').catch(() => {
      setBanner('Concierge desk: +91 80 4568 9000');
    });
  };

  const getStatusColors = (status: string) => {
    if (status === 'CONFIRMED' || status === 'OPEN') {
      return { bg: 'rgba(228,153,125,0.16)', text: colors.darkPrimary };
    }
    if (status === 'STARTED' || status === 'COMPLETED' || status === 'RESOLVED') {
      return { bg: 'rgba(27,105,99,0.28)', text: colors.darkTertiary };
    }
    return { bg: 'rgba(255,180,171,0.14)', text: colors.darkError };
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
              accessibilityLabel="Back"
              style={styles.backBtn}
            >
              <MaterialIcons name="arrow-back" size={18} color={colors.darkOnSurface} />
            </Pressable>
            <View>
              <Text style={styles.headerTitle}>Help & Support</Text>
              <Text style={styles.headerSub}>60-min resolution assured</Text>
            </View>
          </View>
          <Pressable
            onPress={() => navigation.navigate('SupportTickets')}
            style={styles.ticketPill}
          >
            <Text style={styles.ticketPillText}>
              {openCount > 0 ? openCount : supportTickets.length} Ticket
              {(openCount > 0 ? openCount : supportTickets.length) === 1 ? '' : 's'}
            </Text>
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 36 + Math.max(0, insets.bottom) },
          ]}
        >
          {banner && (
            <View style={styles.banner}>
              <View style={styles.bannerLeft}>
                <MaterialIcons name="check-circle" size={16} color={colors.darkTertiary} />
                <Text style={styles.bannerText}>{banner}</Text>
              </View>
              <Pressable onPress={() => setBanner(null)}>
                <MaterialIcons name="close" size={16} color={colors.darkOnSurfaceVariant} />
              </Pressable>
            </View>
          )}

          {/* Select Booking */}
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionLabel}>SELECT BOOKING</Text>
              <Pressable
                onPress={() => navigation.navigate(selectedBooking.target)}
              >
                <Text style={styles.viewBookingLink}>View Booking</Text>
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.bookingChipsRow}
            >
              {HELP_BOOKINGS_META.map((b) => {
                const active = b.id === selectedBooking.id;
                return (
                  <Pressable
                    key={b.id}
                    onPress={() => setSelectedBookingId(b.id)}
                    style={[styles.bookingChip, active && styles.bookingChipActive]}
                  >
                    <Text
                      style={[
                        styles.bookingChipText,
                        active && styles.bookingChipTextActive,
                      ]}
                    >
                      #KRA-{b.id}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Selected Booking Card */}
            <View style={styles.bookingCard}>
              <View style={styles.bookingTopRow}>
                <View
                  style={[
                    styles.statusPill,
                    { backgroundColor: getStatusColors(selectedBooking.status).bg },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusPillText,
                      { color: getStatusColors(selectedBooking.status).text },
                    ]}
                  >
                    {selectedBooking.status}
                  </Text>
                </View>
                <Text style={styles.bookingDate}>{selectedBooking.datetime}</Text>
              </View>
              <View style={styles.bookingMainRow}>
                <View style={styles.bookingMainText}>
                  <Text style={styles.bookingSalon}>{selectedBooking.salon}</Text>
                  <Text style={styles.bookingService}>{selectedBooking.service}</Text>
                </View>
                <Text style={styles.bookingAmount}>{selectedBooking.amount}</Text>
              </View>
            </View>
          </View>

          {/* Topic Grid */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>WHAT DO YOU NEED HELP WITH?</Text>
            <View style={styles.topicsGrid}>
              {HELP_TOPICS.map((topic) => {
                const active = selectedTopic === topic.label;
                const iconColor =
                  topic.accent === 'primary' ? colors.darkPrimary : colors.darkTertiary;
                return (
                  <Pressable
                    key={topic.label}
                    onPress={() => setSelectedTopic(topic.label)}
                    style={[styles.topicCard, active && styles.topicCardActive]}
                  >
                    <MaterialIcons name={topic.icon} size={18} color={iconColor} />
                    <Text
                      style={[styles.topicLabel, active && { color: colors.darkOnSurface }]}
                      numberOfLines={2}
                    >
                      {topic.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Raise a Support Ticket Card */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardTitle}>Raise a Support Ticket</Text>
              <View style={styles.topicBadge}>
                <Text style={styles.topicBadgeText}>{selectedTopic}</Text>
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Describe your issue</Text>
              <TextInput
                value={issueText}
                onChangeText={setIssueText}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                placeholder={`Tell us what happened with #KRA-${selectedBooking.id}...`}
                placeholderTextColor={colors.darkOutline}
                style={styles.textArea}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Preferred Update</Text>
              <View style={styles.channelRow}>
                {(['Chat', 'Call', 'Email'] as UpdateChannel[]).map((ch) => {
                  const active = channel === ch;
                  return (
                    <Pressable
                      key={ch}
                      onPress={() => setChannel(ch)}
                      style={[styles.channelChip, active && styles.channelChipActive]}
                    >
                      <Text
                        style={[
                          styles.channelChipText,
                          active && styles.channelChipTextActive,
                        ]}
                      >
                        {ch}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Pressable
              onPress={handleSubmitTicket}
              disabled={!issueText.trim()}
              style={[styles.submitBtn, !issueText.trim() && { opacity: 0.45 }]}
            >
              <MaterialIcons name="send" size={16} color={colors.darkOnPrimary} />
              <Text style={styles.submitBtnText}>Submit Support Ticket</Text>
            </Pressable>
          </View>

          {/* Quick Concierge */}
          <View style={styles.conciergeRow}>
            <Pressable
              onPress={() =>
                navigation.navigate('LiveChatSupport', { bookingId: selectedBooking.id })
              }
              style={styles.conciergeCard}
            >
              <View style={[styles.conciergeIcon, { backgroundColor: 'rgba(27,105,99,0.25)' }]}>
                <MaterialIcons name="support-agent" size={20} color={colors.darkTertiary} />
              </View>
              <Text style={styles.conciergeTitle}>Live Chat</Text>
              <Text style={styles.conciergeSub}>Avg reply ~2 mins</Text>
            </Pressable>

            <Pressable onPress={handleCallConcierge} style={styles.conciergeCard}>
              <View style={[styles.conciergeIcon, { backgroundColor: 'rgba(228,153,125,0.16)' }]}>
                <MaterialIcons name="call" size={20} color={colors.darkPrimary} />
              </View>
              <Text style={styles.conciergeTitle}>Call Concierge</Text>
              <Text style={styles.conciergeSub}>8 AM – 11 PM IST</Text>
            </Pressable>
          </View>

          {/* Your Support Tickets */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>
              YOUR SUPPORT TICKETS ({supportTickets.length})
            </Text>
            <View style={styles.ticketList}>
              {supportTickets.map((ticket) => {
                const sc = getStatusColors(ticket.status);
                return (
                  <Pressable
                    key={ticket.id}
                    onPress={() => setActiveTicketId(ticket.id)}
                    style={styles.ticketCard}
                  >
                    <View style={styles.ticketTop}>
                      <View style={styles.ticketIdRow}>
                        <Text style={styles.ticketId}>#{ticket.id}</Text>
                        <Text style={styles.ticketBooking}>· #KRA-{ticket.bookingId}</Text>
                      </View>
                      <View style={[styles.statusPill, { backgroundColor: sc.bg }]}>
                        <Text style={[styles.statusPillText, { color: sc.text }]}>
                          {ticket.status}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.ticketTopic}>{ticket.topic}</Text>
                    <Text style={styles.ticketSummary} numberOfLines={2}>
                      {ticket.summary}
                    </Text>
                    <View style={styles.ticketFooter}>
                      <Text style={styles.ticketMeta}>
                        Via {ticket.channel} · {ticket.updated}
                      </Text>
                      <Text style={styles.ticketOpenLink}>View thread →</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* FAQ Accordion */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>FREQUENTLY ASKED QUESTIONS</Text>
            <View style={styles.faqList}>
              {HELP_FAQS.map((faq, idx) => {
                const open = openFaqIdx === idx;
                return (
                  <View key={faq.q} style={styles.faqCard}>
                    <Pressable
                      onPress={() => setOpenFaqIdx(open ? null : idx)}
                      style={styles.faqHeader}
                    >
                      <Text style={styles.faqQuestion}>{faq.q}</Text>
                      <MaterialIcons
                        name={open ? 'expand-less' : 'expand-more'}
                        size={20}
                        color={colors.darkOnSurfaceVariant}
                      />
                    </Pressable>
                    {open && <Text style={styles.faqAnswer}>{faq.a}</Text>}
                  </View>
                );
              })}
            </View>
          </View>
        </ScrollView>

        {/* Ticket Detail Modal */}
        <Modal
          visible={!!activeTicket}
          transparent
          animationType="slide"
          onRequestClose={() => setActiveTicketId(null)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalSheet}>
              {activeTicket && (
                <>
                  <View style={styles.modalHeader}>
                    <View>
                      <Text style={styles.modalTitle}>#{activeTicket.id}</Text>
                      <Text style={styles.modalSub}>
                        {activeTicket.topic} · #KRA-{activeTicket.bookingId}
                      </Text>
                    </View>
                    <Pressable onPress={() => setActiveTicketId(null)}>
                      <MaterialIcons
                        name="close"
                        size={22}
                        color={colors.darkOnSurfaceVariant}
                      />
                    </Pressable>
                  </View>

                  <ScrollView
                    style={styles.messagesScroll}
                    contentContainerStyle={styles.messagesContent}
                  >
                    {activeTicket.messages.map((m, i) => {
                      const isUser = m.sender === 'user';
                      return (
                        <View
                          key={`${activeTicket.id}-${i}`}
                          style={[
                            styles.msgBubble,
                            isUser ? styles.msgUser : styles.msgAgent,
                          ]}
                        >
                          <Text style={styles.msgSender}>
                            {isUser ? 'You' : 'Kora Concierge'}
                          </Text>
                          <Text style={styles.msgText}>{m.text}</Text>
                          <Text style={styles.msgTime}>{m.time}</Text>
                        </View>
                      );
                    })}
                  </ScrollView>

                  <View style={styles.replyRow}>
                    <TextInput
                      value={replyText}
                      onChangeText={setReplyText}
                      placeholder="Write a reply..."
                      placeholderTextColor={colors.darkOutline}
                      style={styles.replyInput}
                    />
                    <Pressable
                      onPress={handleSendReply}
                      disabled={!replyText.trim()}
                      style={[
                        styles.replySendBtn,
                        !replyText.trim() && { opacity: 0.45 },
                      ]}
                    >
                      <MaterialIcons name="send" size={16} color={colors.darkOnPrimary} />
                    </Pressable>
                  </View>

                  <View style={styles.modalFooterActions}>
                    <Pressable
                      onPress={() => toggleSupportTicketStatus(activeTicket.id)}
                      style={styles.toggleStatusBtn}
                    >
                      <Text style={styles.toggleStatusText}>
                        {activeTicket.status === 'OPEN'
                          ? 'Mark as Resolved'
                          : 'Reopen Ticket'}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        const bid = activeTicket.bookingId;
                        setActiveTicketId(null);
                        navigation.navigate('LiveChatSupport', { bookingId: bid });
                      }}
                      style={styles.escalateBtn}
                    >
                      <Text style={styles.escalateText}>Escalate to Chat</Text>
                    </Pressable>
                  </View>
                </>
              )}
            </View>
          </View>
        </Modal>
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
    paddingHorizontal: spacing.gutterMd,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59,52,48,0.6)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
    ...typography.titleLg,
    color: colors.darkOnSurface,
  },
  headerSub: {
    ...typography.bodySm,
    color: colors.darkTertiary,
  },
  ticketPill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: 'rgba(228,153,125,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(228,153,125,0.35)',
  },
  ticketPillText: {
    ...typography.labelMd,
    color: colors.darkPrimary,
    fontFamily: fonts.semiBold,
  },
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: 16,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(27,105,99,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(140,211,204,0.38)',
  },
  bannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  bannerText: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkOnSurface,
    fontFamily: fonts.medium,
  },
  section: { gap: 10 },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: colors.darkOnSurfaceVariant,
  },
  viewBookingLink: {
    ...typography.labelMd,
    color: colors.darkPrimary,
    fontFamily: fonts.semiBold,
  },
  bookingChipsRow: {
    gap: 8,
    paddingRight: 8,
  },
  bookingChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  bookingChipActive: {
    backgroundColor: 'rgba(228,153,125,0.16)',
    borderColor: colors.darkPrimary,
  },
  bookingChipText: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurfaceVariant,
  },
  bookingChipTextActive: {
    color: colors.darkPrimary,
  },
  bookingCard: {
    padding: 14,
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 10,
  },
  bookingTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
  },
  statusPillText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 0.6,
  },
  bookingDate: {
    ...typography.bodySm,
    color: colors.darkOutline,
  },
  bookingMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  bookingMainText: { flex: 1, gap: 2 },
  bookingSalon: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  bookingService: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  bookingAmount: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.darkOnSurface,
  },
  topicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  topicCard: {
    width: '48.6%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  topicCardActive: {
    borderColor: colors.darkPrimary,
    backgroundColor: 'rgba(228,153,125,0.12)',
  },
  topicLabel: {
    flex: 1,
    ...typography.labelMd,
    color: colors.darkOnSurfaceVariant,
  },
  card: {
    padding: 16,
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
    fontSize: 15,
  },
  topicBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(228,153,125,0.14)',
  },
  topicBadgeText: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.darkPrimary,
  },
  fieldGroup: { gap: 6 },
  fieldLabel: {
    ...typography.labelMd,
    color: colors.darkOnSurfaceVariant,
  },
  textArea: {
    minHeight: 90,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  channelRow: {
    flexDirection: 'row',
    gap: 8,
  },
  channelChip: {
    flex: 1,
    height: 38,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  channelChipActive: {
    backgroundColor: 'rgba(140,211,204,0.16)',
    borderColor: colors.darkTertiary,
  },
  channelChipText: {
    ...typography.labelMd,
    color: colors.darkOnSurfaceVariant,
  },
  channelChipTextActive: {
    color: colors.darkTertiary,
    fontFamily: fonts.semiBold,
  },
  submitBtn: {
    height: 46,
    borderRadius: radii.full,
    backgroundColor: colors.darkPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitBtnText: {
    ...typography.labelLg,
    color: colors.darkOnPrimary,
    fontFamily: fonts.bold,
  },
  conciergeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  conciergeCard: {
    flex: 1,
    padding: 14,
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 6,
  },
  conciergeIcon: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  conciergeTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
    fontSize: 15,
  },
  conciergeSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  ticketList: { gap: 10 },
  ticketCard: {
    padding: 14,
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 6,
  },
  ticketTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ticketIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ticketId: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurface,
  },
  ticketBooking: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOutline,
  },
  ticketTopic: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  ticketSummary: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  ticketFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  ticketMeta: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.darkOutline,
  },
  ticketOpenLink: {
    ...typography.labelSm,
    color: colors.darkPrimary,
    fontFamily: fonts.semiBold,
  },
  faqList: { gap: 8 },
  faqCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    overflow: 'hidden',
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 14,
  },
  faqQuestion: {
    flex: 1,
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  faqAnswer: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    lineHeight: 19,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(9,8,8,0.8)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '82%',
    padding: 18,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    backgroundColor: colors.darkSurfaceContainer,
    borderTopWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  modalTitle: {
    ...typography.titleLg,
    color: colors.darkOnSurface,
  },
  modalSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 2,
  },
  messagesScroll: {
    maxHeight: 280,
  },
  messagesContent: {
    gap: 10,
    paddingVertical: 4,
  },
  msgBubble: {
    padding: 12,
    borderRadius: radii.lg,
    gap: 3,
    maxWidth: '90%',
  },
  msgUser: {
    alignSelf: 'flex-end',
    backgroundColor: 'rgba(228,153,125,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(228,153,125,0.35)',
  },
  msgAgent: {
    alignSelf: 'flex-start',
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  msgSender: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 0.5,
    color: colors.darkPrimary,
  },
  msgText: {
    ...typography.bodySm,
    color: colors.darkOnSurface,
    lineHeight: 18,
  },
  msgTime: {
    fontFamily: fonts.regular,
    fontSize: 10,
    color: colors.darkOutline,
    marginTop: 2,
  },
  replyRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  replyInput: {
    flex: 1,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  replySendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.darkPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalFooterActions: {
    flexDirection: 'row',
    gap: 10,
  },
  toggleStatusBtn: {
    flex: 1,
    height: 42,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainerHigh,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleStatusText: {
    ...typography.labelMd,
    color: colors.darkOnSurface,
    fontFamily: fonts.semiBold,
  },
  escalateBtn: {
    flex: 1,
    height: 42,
    borderRadius: radii.full,
    backgroundColor: colors.darkTertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  escalateText: {
    ...typography.labelMd,
    color: colors.darkOnTertiary,
    fontFamily: fonts.bold,
  },
});
