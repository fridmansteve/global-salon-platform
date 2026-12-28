import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { PartnerSubHeader } from '../components/PartnerSubHeader';
import { usePartnerState } from '../context/PartnerStateContext';
import type { PartnerStackParamList } from '../navigation/types';
import { colors, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<PartnerStackParamList, 'PartnerReviews'>;
type FilterMode = 'all' | 'unreplied' | '5star';

export function PartnerReviewsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { reviews, replyToReview } = usePartnerState();

  const [filter, setFilter] = useState<FilterMode>('all');
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const unrepliedCount = useMemo(
    () => reviews.filter((r) => !r.reply).length,
    [reviews]
  );

  const visibleReviews = useMemo(() => {
    if (filter === 'unreplied') return reviews.filter((r) => !r.reply);
    if (filter === '5star') return reviews.filter((r) => r.rating === 5);
    return reviews;
  }, [filter, reviews]);

  const handleReply = (id: string) => {
    const val = (drafts[id] || '').trim();
    if (!val) return;
    replyToReview(id, val);
    setDrafts((prev) => ({ ...prev, [id]: '' }));
  };

  return (
    <GlowBackground variant="home">
      <PartnerSubHeader
        title="Reviews & Ratings"
        subtitle="248 Verified Bookings"
        onBack={() => navigation.goBack()}
        rightBadge={{ label: '4.9 ★', tone: 'primary' }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {(
            [
              { key: 'all', label: `All (${reviews.length})` },
              { key: 'unreplied', label: `Needs Reply (${unrepliedCount})` },
              { key: '5star', label: '5 ★ Only' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setFilter(tab.key)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </PartnerSubHeader>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 48 + insets.bottom },
        ]}
      >
        {/* Rating Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryLeft}>
            <Text style={styles.summaryScore}>4.9</Text>
            <Text style={styles.summaryStars}>★★★★★</Text>
            <Text style={styles.summaryReply}>96% Reply</Text>
          </View>

          <View style={styles.summaryBars}>
            <View style={styles.barRow}>
              <Text style={styles.barNum}>5</Text>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: '88%', backgroundColor: colors.darkPrimary }]} />
              </View>
            </View>
            <View style={styles.barRow}>
              <Text style={styles.barNum}>4</Text>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: '9%', backgroundColor: colors.darkTertiary }]} />
              </View>
            </View>
            <View style={styles.barRow}>
              <Text style={styles.barNum}>3</Text>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: '3%', backgroundColor: colors.darkOutline }]} />
              </View>
            </View>
          </View>
        </View>

        {/* Reviews List */}
        <View style={styles.list}>
          {visibleReviews.map((rev) => {
            const isFive = rev.rating === 5;
            return (
              <View key={rev.id} style={styles.reviewCard}>
                <View style={styles.reviewTop}>
                  <View style={styles.reviewInfo}>
                    <Text style={styles.customerName} numberOfLines={1}>
                      {rev.customerName}
                    </Text>
                    <Text style={styles.reviewMeta}>{rev.meta}</Text>
                  </View>
                  <View
                    style={[
                      styles.ratingBadge,
                      isFive ? styles.ratingBadgePrimary : styles.ratingBadgeTertiary,
                    ]}
                  >
                    <Text
                      style={[
                        styles.ratingText,
                        { color: isFive ? colors.darkPrimary : colors.darkTertiary },
                      ]}
                    >
                      {rev.rating.toFixed(1)} ★
                    </Text>
                  </View>
                </View>

                <Text style={styles.commentText}>{rev.comment}</Text>

                {rev.reply ? (
                  <View style={styles.replyDisplay}>
                    <Text style={styles.replyHeading}>Studio Reply</Text>
                    <Text style={styles.replyBody}>{rev.reply}</Text>
                  </View>
                ) : (
                  <View style={styles.replyRow}>
                    <TextInput
                      value={drafts[rev.id] || ''}
                      onChangeText={(txt: string) =>
                        setDrafts((prev) => ({ ...prev, [rev.id]: txt }))
                      }
                      placeholder="Write a thank-you reply..."
                      placeholderTextColor={colors.darkOnSurfaceVariant}
                      style={styles.replyInput}
                    />
                    <Pressable
                      onPress={() => handleReply(rev.id)}
                      style={styles.replyBtn}
                    >
                      <Text style={styles.replyBtnText}>Reply</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  filterChipActive: {
    backgroundColor: colors.darkOnSurface,
    borderColor: colors.darkOnSurface,
  },
  filterText: {
    ...typography.labelSm,
    color: colors.darkOnSurfaceVariant,
  },
  filterTextActive: {
    color: colors.darkSurfaceContainerLowest,
  },
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: spacing.gutterLg,
  },
  summaryCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  summaryLeft: {
    alignItems: 'center',
    paddingRight: 16,
    borderRightWidth: 1,
    borderRightColor: 'rgba(59, 52, 48, 0.6)',
  },
  summaryScore: {
    ...typography.headlineLg,
    color: colors.darkOnSurface,
  },
  summaryStars: {
    ...typography.labelSm,
    color: colors.darkPrimary,
  },
  summaryReply: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  summaryBars: {
    flex: 1,
    gap: 6,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  barNum: {
    ...typography.monoMd,
    color: colors.darkOnSurfaceVariant,
    width: 16,
  },
  barTrack: {
    flex: 1,
    height: 6,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: radii.sm,
  },
  list: {
    gap: 12,
  },
  reviewCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 10,
  },
  reviewTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  reviewInfo: {
    flex: 1,
    minWidth: 0,
  },
  customerName: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  reviewMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  ratingBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  ratingBadgePrimary: {
    backgroundColor: 'rgba(228, 153, 125, 0.15)',
    borderColor: 'rgba(228, 153, 125, 0.30)',
  },
  ratingBadgeTertiary: {
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  ratingText: {
    ...typography.monoMd,
  },
  commentText: {
    ...typography.bodyMd,
    color: colors.darkOnSurface,
  },
  replyDisplay: {
    padding: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 2,
  },
  replyHeading: {
    ...typography.labelSm,
    color: colors.darkPrimary,
  },
  replyBody: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  replyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 2,
  },
  replyInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodySm,
    color: colors.darkOnSurface,
  },
  replyBtn: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  replyBtnText: {
    ...typography.labelSm,
    color: colors.darkSurfaceContainerLowest,
  },
});
