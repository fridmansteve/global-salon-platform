import React, { useMemo, useState } from 'react';
import {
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
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'SupportTickets'>;
type TicketFilter = 'ALL' | 'OPEN' | 'RESOLVED';

export function SupportTicketsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { supportTickets, replySupportTicket, toggleSupportTicketStatus } = useAppState();

  const [filter, setFilter] = useState<TicketFilter>('ALL');
  const [search, setSearch] = useState('');
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const counts = useMemo(() => {
    const open = supportTickets.filter((t) => t.status === 'OPEN').length;
    const resolved = supportTickets.filter((t) => t.status === 'RESOLVED').length;
    return { all: supportTickets.length, open, resolved };
  }, [supportTickets]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return supportTickets.filter((t) => {
      if (filter !== 'ALL' && t.status !== filter) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        t.bookingId.toLowerCase().includes(q) ||
        t.topic.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q)
      );
    });
  }, [filter, search, supportTickets]);

  const activeTicket = useMemo(
    () => supportTickets.find((t) => t.id === activeTicketId) ?? null,
    [activeTicketId, supportTickets]
  );

  const handleSendReply = () => {
    if (!activeTicket) return;
    const msg = replyText.trim();
    if (!msg) return;
    replySupportTicket(activeTicket.id, msg);
    setReplyText('');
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
              accessibilityLabel="Go back"
              style={styles.backBtn}
            >
              <MaterialIcons name="arrow-back" size={18} color={colors.darkOnSurface} />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                Support Tickets
              </Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                Track & manage your requests
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => navigation.navigate('HelpSupport')}
            style={styles.newBtn}
          >
            <MaterialIcons name="add" size={15} color={colors.darkSurfaceContainerLowest} />
            <Text style={styles.newBtnText}>New</Text>
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 40 + Math.max(0, insets.bottom) },
          ]}
        >
          {/* Filter Tabs */}
          <View style={styles.tabsWrap}>
            {(
              [
                { key: 'ALL', label: `All (${counts.all})` },
                { key: 'OPEN', label: `Open (${counts.open})` },
                { key: 'RESOLVED', label: `Resolved (${counts.resolved})` },
              ] as const
            ).map((tab) => {
              const active = filter === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  onPress={() => setFilter(tab.key)}
                  style={[styles.tabBtn, active && styles.tabBtnActive]}
                >
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Search Input */}
          <View style={styles.searchWrap}>
            <MaterialIcons
              name="search"
              size={18}
              color={colors.darkOnSurfaceVariant}
              style={styles.searchIcon}
            />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search by #TKT, #KRA booking, or topic..."
              placeholderTextColor="rgba(199, 189, 183, 0.6)"
              style={styles.searchInput}
            />
          </View>

          {/* Ticket Cards */}
          {filtered.length > 0 ? (
            <View style={styles.list}>
              {filtered.map((tkt) => {
                const isOpen = tkt.status === 'OPEN';
                return (
                  <Pressable
                    key={tkt.id}
                    onPress={() => setActiveTicketId(tkt.id)}
                    style={styles.ticketCard}
                  >
                    <View style={styles.cardTop}>
                      <Text style={styles.idText}>
                        #{tkt.id} · #KRA-{tkt.bookingId}
                      </Text>
                      <View style={styles.statusBadge}>
                        {isOpen && <View style={styles.openDot} />}
                        <Text
                          style={[
                            styles.statusText,
                            { color: isOpen ? colors.darkPrimary : colors.darkTertiary },
                          ]}
                        >
                          {tkt.status}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.topicTitle}>{tkt.topic}</Text>
                    <Text style={styles.summaryText} numberOfLines={2}>
                      {tkt.summary}
                    </Text>

                    <View style={styles.cardFooter}>
                      <Text style={styles.metaText}>
                        Via {tkt.channel} · {tkt.updated}
                      </Text>
                      <View style={styles.threadLinkRow}>
                        <Text style={styles.threadLinkText}>View Thread</Text>
                        <MaterialIcons
                          name="chevron-right"
                          size={15}
                          color={colors.darkPrimary}
                        />
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <MaterialIcons
                name="confirmation-number"
                size={28}
                color={colors.darkOnSurfaceVariant}
              />
              <Text style={styles.emptyTitle}>No matching tickets</Text>
              <Text style={styles.emptySub}>
                Try clearing your search or raise a new support ticket.
              </Text>
              <Pressable
                onPress={() => navigation.navigate('HelpSupport')}
                style={styles.emptyCta}
              >
                <Text style={styles.emptyCtaText}>Raise a Ticket</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>

        {/* Ticket Detail Modal */}
        <Modal
          visible={!!activeTicket}
          transparent
          animationType="slide"
          onRequestClose={() => setActiveTicketId(null)}
        >
          <View style={styles.modalBackdrop}>
            <View
              style={[
                styles.modalSheet,
                { paddingBottom: Math.max(16, insets.bottom + 10) },
              ]}
            >
              {activeTicket && (
                <>
                  <View style={styles.modalHeader}>
                    <View style={{ flex: 1 }}>
                      <View style={styles.modalBadgesRow}>
                        <Text style={styles.modalId}>#{activeTicket.id}</Text>
                        <Text style={styles.modalBookingId}>
                          #KRA-{activeTicket.bookingId}
                        </Text>
                        <View style={styles.statusBadge}>
                          <Text
                            style={[
                              styles.statusText,
                              {
                                color:
                                  activeTicket.status === 'OPEN'
                                    ? colors.darkPrimary
                                    : colors.darkTertiary,
                              },
                            ]}
                          >
                            {activeTicket.status}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.modalTitle}>{activeTicket.topic}</Text>
                      <Text style={styles.modalMeta}>
                        Via {activeTicket.channel} · Updated {activeTicket.updated}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setActiveTicketId(null)}
                      style={styles.closeBtn}
                    >
                      <MaterialIcons name="close" size={18} color={colors.darkOnSurface} />
                    </Pressable>
                  </View>

                  <ScrollView
                    style={styles.timeline}
                    contentContainerStyle={{ gap: 10, paddingVertical: 6 }}
                  >
                    {activeTicket.messages.map((msg, i) => {
                      const isUser = msg.sender === 'user';
                      return (
                        <View
                          key={`${activeTicket.id}-${i}`}
                          style={[
                            styles.msgBubble,
                            isUser ? styles.msgUser : styles.msgAgent,
                          ]}
                        >
                          <Text
                            style={[
                              styles.msgSender,
                              {
                                color: isUser
                                  ? 'rgba(18, 15, 14, 0.72)'
                                  : colors.darkTertiary,
                              },
                            ]}
                          >
                            {isUser ? 'You' : 'Kora Concierge'} · {msg.time}
                          </Text>
                          <Text
                            style={[
                              styles.msgBody,
                              {
                                color: isUser
                                  ? colors.darkSurfaceContainerLowest
                                  : colors.darkOnSurface,
                              },
                            ]}
                          >
                            {msg.text}
                          </Text>
                        </View>
                      );
                    })}
                  </ScrollView>

                  <View style={styles.replyRow}>
                    <TextInput
                      value={replyText}
                      onChangeText={setReplyText}
                      placeholder="Add a reply to this ticket..."
                      placeholderTextColor={colors.darkOutline}
                      returnKeyType="send"
                      onSubmitEditing={handleSendReply}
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
                      <MaterialIcons
                        name="send"
                        size={18}
                        color={colors.darkSurfaceContainerLowest}
                      />
                    </Pressable>
                  </View>

                  <View style={styles.modalFooter}>
                    <Pressable
                      onPress={() => toggleSupportTicketStatus(activeTicket.id)}
                      style={styles.toggleBtn}
                    >
                      <Text style={styles.toggleBtnText}>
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
                      style={styles.liveChatBtn}
                    >
                      <Text style={styles.liveChatBtnText}>Live Chat</Text>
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
    gap: 10,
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
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  headerSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  newBtnText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  tabsWrap: {
    flexDirection: 'row',
    gap: 6,
    padding: 4,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: colors.darkOnSurface,
  },
  tabText: {
    ...typography.labelSm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
  },
  tabTextActive: {
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
  searchWrap: {
    position: 'relative',
    justifyContent: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: 12,
    zIndex: 1,
  },
  searchInput: {
    height: 44,
    paddingLeft: 38,
    paddingRight: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodySm,
    color: colors.darkOnSurface,
  },
  list: { gap: 12 },
  ticketCard: {
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 8,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  idText: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurfaceVariant,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  openDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.darkPrimary,
  },
  statusText: {
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  topicTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  summaryText: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 52, 48, 0.6)',
  },
  metaText: {
    ...typography.labelSm,
    color: colors.darkOnSurfaceVariant,
  },
  threadLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  threadLinkText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkPrimary,
  },
  emptyCard: {
    padding: 24,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  emptySub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    textAlign: 'center',
  },
  emptyCta: {
    marginTop: 4,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  emptyCtaText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 15, 14, 0.85)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '85%',
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.darkOutlineVariant,
    padding: 16,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.darkOutlineVariant,
  },
  modalBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  modalId: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurfaceVariant,
  },
  modalBookingId: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkPrimary,
  },
  modalTitle: {
    ...typography.titleMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
    marginTop: 4,
  },
  modalMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeline: {
    maxHeight: 240,
  },
  msgBubble: {
    maxWidth: '88%',
    padding: 10,
    borderRadius: radii.md,
    gap: 4,
  },
  msgUser: {
    alignSelf: 'flex-end',
    backgroundColor: colors.darkOnSurface,
  },
  msgAgent: {
    alignSelf: 'flex-start',
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  msgSender: {
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  msgBody: {
    ...typography.bodySm,
    lineHeight: 18,
  },
  replyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 52, 48, 0.6)',
  },
  replyInput: {
    flex: 1,
    height: 42,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodySm,
    color: colors.darkOnSurface,
  },
  replySendBtn: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 2,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
  },
  toggleBtnText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  liveChatBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
  },
  liveChatBtnText: {
    ...typography.labelSm,
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
});
