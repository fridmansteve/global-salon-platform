import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

interface PartnerSubHeaderProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
  rightBadge?: {
    label: string;
    tone?: 'primary' | 'tertiary' | 'error' | 'neutral';
  };
  rightButton?: {
    label: string;
    onPress: () => void;
  };
  children?: React.ReactNode;
}

export function PartnerSubHeader({
  title,
  subtitle,
  onBack,
  rightBadge,
  rightButton,
  children,
}: PartnerSubHeaderProps) {
  const insets = useSafeAreaInsets();

  const badgeColors = (() => {
    if (!rightBadge || rightBadge.tone === 'tertiary') {
      return {
        bg: 'rgba(140, 211, 204, 0.15)',
        border: 'rgba(140, 211, 204, 0.30)',
        text: colors.darkTertiary,
      };
    }
    if (rightBadge.tone === 'primary') {
      return {
        bg: 'rgba(228, 153, 125, 0.15)',
        border: 'rgba(228, 153, 125, 0.30)',
        text: colors.darkPrimary,
      };
    }
    if (rightBadge.tone === 'error') {
      return {
        bg: 'rgba(255, 180, 171, 0.15)',
        border: 'rgba(255, 180, 171, 0.30)',
        text: colors.darkError,
      };
    }
    return {
      bg: colors.darkSurfaceContainer,
      border: colors.darkOutlineVariant,
      text: colors.darkPrimary,
    };
  })();

  return (
    <View
      style={[
        styles.header,
        { paddingTop: Math.max(spacing.gutterLg, insets.top + 10) },
      ]}
    >
      <View style={styles.row}>
        <Pressable
          onPress={onBack}
          accessibilityLabel="Back"
          style={styles.backBtn}
        >
          <MaterialIcons name="arrow-back" size={20} color={colors.darkOnSurface} />
        </Pressable>

        <View style={styles.titleWrap}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        {rightButton ? (
          <Pressable onPress={rightButton.onPress} style={styles.actionBtn}>
            <Text style={styles.actionBtnText}>{rightButton.label}</Text>
          </Pressable>
        ) : rightBadge ? (
          <View
            style={[
              styles.badge,
              { backgroundColor: badgeColors.bg, borderColor: badgeColors.border },
            ]}
          >
            <Text style={[styles.badgeText, { color: badgeColors.text }]}>
              {rightBadge.label}
            </Text>
          </View>
        ) : (
          <View style={styles.spacer} />
        )}
      </View>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.gutterMd,
    paddingBottom: 10,
    backgroundColor: 'rgba(18, 15, 14, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.6)',
    gap: 12,
    zIndex: 30,
  },
  row: {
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
    color: colors.darkOnSurface,
  },
  subtitle: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  badgeText: {
    fontFamily: fonts.monoMedium,
    fontSize: 13,
    lineHeight: 18,
  },
  actionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  actionBtnText: {
    ...typography.labelSm,
    color: colors.darkSurfaceContainerLowest,
  },
  spacer: {
    width: 40,
  },
});
