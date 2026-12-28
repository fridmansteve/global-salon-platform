import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

interface PartnerOnboardHeaderProps {
  title: string;
  subtitle: string;
  badgeText: string;
  progressPercent: number;
  accent?: 'primary' | 'tertiary';
  onBack: () => void;
  backAccessibilityLabel?: string;
}

export function PartnerOnboardHeader({
  title,
  subtitle,
  badgeText,
  progressPercent,
  accent = 'primary',
  onBack,
  backAccessibilityLabel = 'Back',
}: PartnerOnboardHeaderProps) {
  const insets = useSafeAreaInsets();
  const isTeal = accent === 'tertiary';

  return (
    <View
      style={[
        styles.header,
        { paddingTop: Math.max(spacing.gutterLg, insets.top + 8) },
      ]}
    >
      <View style={styles.topRow}>
        <Pressable
          onPress={onBack}
          accessibilityLabel={backAccessibilityLabel}
          style={styles.backBtn}
        >
          <MaterialIcons name="arrow-back" size={20} color={colors.darkOnSurface} />
        </Pressable>

        <View style={styles.titleWrap}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>

        <View
          style={[
            styles.stepBadge,
            isTeal && styles.stepBadgeTeal,
          ]}
        >
          <Text
            style={[
              styles.stepBadgeText,
              isTeal && styles.stepBadgeTextTeal,
            ]}
          >
            {badgeText}
          </Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.min(100, Math.max(0, progressPercent))}%`,
              backgroundColor: isTeal ? colors.darkTertiary : colors.darkPrimary,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.gutterMd,
    paddingBottom: spacing.gutterSm,
    gap: 12,
    backgroundColor: 'rgba(18, 15, 14, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.6)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
    alignItems: 'center',
    minWidth: 0,
  },
  title: {
    ...typography.headlineMd,
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    textAlign: 'center',
  },
  stepBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  stepBadgeTeal: {
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderColor: 'rgba(140, 211, 204, 0.35)',
  },
  stepBadgeText: {
    ...typography.monoMd,
    color: colors.darkPrimary,
  },
  stepBadgeTextTeal: {
    color: colors.darkTertiary,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radii.sm,
  },
});
