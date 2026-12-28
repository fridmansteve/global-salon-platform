import React, { useMemo, useState } from 'react';
import {
  Image,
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
import { PartnerSubHeader } from '../components/PartnerSubHeader';
import { usePartnerState } from '../context/PartnerStateContext';
import type { PartnerStackParamList } from '../navigation/types';
import { colors, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<PartnerStackParamList, 'PartnerMessages'>;

export function PartnerMessagesScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { chatThreads, markThreadRead } = usePartnerState();
  const [query, setQuery] = useState('');

  const unreadTotal = useMemo(
    () => chatThreads.reduce((sum, t) => sum + t.unreadCount, 0),
    [chatThreads]
  );

  const visibleThreads = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chatThreads;
    return chatThreads.filter(
      (t) =>
        t.customerName.toLowerCase().includes(q) ||
        t.bookingCode.toLowerCase().includes(q) ||
        t.serviceSummary.toLowerCase().includes(q)
    );
  }, [chatThreads, query]);

  return (
    <GlowBackground variant="home">
      <PartnerSubHeader
        title="Customer Chats"
        subtitle="Live Booking Threads"
        onBack={() => navigation.goBack()}
        rightBadge={{
          label: `${unreadTotal} New`,
          tone: 'primary',
        }}
      >
        <View style={styles.searchWrap}>
          <MaterialIcons
            name="search"
            size={18}
            color={colors.darkOnSurfaceVariant}
            style={styles.searchIcon}
          />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search customer or #KRA ID..."
            placeholderTextColor={colors.darkOnSurfaceVariant}
            style={styles.searchInput}
          />
        </View>
      </PartnerSubHeader>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 48 + insets.bottom },
        ]}
      >
        {visibleThreads.length === 0 ? (
          <View style={styles.emptyBox}>
            <MaterialIcons name="chat-bubble-outline" size={28} color={colors.darkOnSurfaceVariant} />
            <Text style={styles.emptyTitle}>No customer conversations yet</Text>
            <Text style={styles.emptySub}>
              Live chat threads appear here automatically when customers book an appointment.
            </Text>
          </View>
        ) : (
          visibleThreads.map((thr) => {
            const hasUnread = thr.unreadCount > 0;
            return (
              <Pressable
                key={thr.id}
                onPress={() => {
                  markThreadRead(thr.id);
                  navigation.navigate('PartnerChat', {
                    threadId: thr.id,
                    bookingId: thr.id,
                    customerName: thr.customerName,
                    bookingCode: thr.bookingCode,
                    serviceSummary: thr.serviceSummary,
                  });
                }}
                style={[styles.threadCard, hasUnread && styles.threadCardUnread]}
              >
                <View style={styles.threadLeft}>
                  <View style={styles.avatarWrap}>
                    {thr.avatar ? (
                      <Image source={thr.avatar} style={styles.avatarImg} />
                    ) : (
                      <View style={styles.avatarInitials}>
                        <Text
                          style={[
                            styles.initialsText,
                            {
                              color: hasUnread
                                ? colors.darkPrimary
                                : colors.darkOnSurfaceVariant,
                            },
                          ]}
                        >
                          {thr.initials}
                        </Text>
                      </View>
                    )}
                    {thr.online ? <View style={styles.onlineDot} /> : null}
                  </View>

                  <View style={styles.infoCol}>
                    <View style={styles.nameRow}>
                      <Text style={styles.customerName} numberOfLines={1}>
                        {thr.customerName}
                      </Text>
                      <Text
                        style={[
                          styles.bookingCode,
                          {
                            color: hasUnread
                              ? colors.darkPrimary
                              : colors.darkOnSurfaceVariant,
                          },
                        ]}
                      >
                        {thr.bookingCode}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.lastMsg,
                        {
                          color: hasUnread
                            ? colors.darkOnSurface
                            : colors.darkOnSurfaceVariant,
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {thr.lastMessage}
                    </Text>
                  </View>
                </View>

                <View style={styles.rightCol}>
                  <Text style={styles.timeLabel}>{thr.timeLabel}</Text>
                  {hasUnread ? (
                    <View style={styles.unreadPill}>
                      <Text style={styles.unreadPillText}>{thr.unreadCount}</Text>
                    </View>
                  ) : null}
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  searchWrap: {
    position: 'relative',
    justifyContent: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: 12,
    zIndex: 2,
  },
  searchInput: {
    width: '100%',
    paddingLeft: 38,
    paddingRight: 14,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: 10,
  },
  emptyBox: {
    padding: 24,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  emptySub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    textAlign: 'center',
  },
  threadCard: {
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
  threadCardUnread: {
    borderColor: 'rgba(228, 153, 125, 0.40)',
  },
  threadLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatarImg: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  avatarInitials: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsText: {
    ...typography.titleMd,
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
  infoCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  customerName: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
    flexShrink: 1,
  },
  bookingCode: {
    ...typography.monoMd,
  },
  lastMsg: {
    ...typography.bodySm,
  },
  rightCol: {
    alignItems: 'flex-end',
    gap: 4,
  },
  timeLabel: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  unreadPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: colors.darkPrimary,
  },
  unreadPillText: {
    ...typography.labelSm,
    color: colors.darkSurfaceContainerLowest,
  },
});
