import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radii } from '../theme/tokens';

export type DockTab = 'Home' | 'Discover' | 'Bookings' | 'Profile';

interface BottomNavDockProps {
  activeTab: DockTab;
  onSelect: (tab: DockTab) => void;
}

const TABS: Array<{ key: DockTab; label: string; icon: keyof typeof MaterialIcons.glyphMap }> = [
  { key: 'Home', label: 'Home', icon: 'home' },
  { key: 'Discover', label: 'Discover', icon: 'explore' },
  { key: 'Bookings', label: 'Bookings', icon: 'calendar-today' },
  { key: 'Profile', label: 'Profile', icon: 'person' },
];

export function BottomNavDock({ activeTab, onSelect }: BottomNavDockProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.outer,
        {
          paddingBottom: Math.max(10, insets.bottom),
        },
      ]}
    >
      <View style={styles.bar}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          if (isActive) {
            return (
              <Pressable
                key={tab.key}
                onPress={() => onSelect(tab.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: true }}
                style={styles.activeTab}
              >
                <MaterialIcons name={tab.icon} size={22} color={colors.darkOnSurface} />
                <Text style={styles.activeLabel}>{tab.label}</Text>
              </Pressable>
            );
          }
          return (
            <Pressable
              key={tab.key}
              onPress={() => onSelect(tab.key)}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: false }}
              style={styles.inactiveTab}
            >
              <MaterialIcons name={tab.icon} size={23} color={colors.darkOnSurfaceVariant} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 6,
    paddingTop: 8,
  },
  bar: {
    backgroundColor: colors.darkSurfaceContainerLow,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.65,
    shadowRadius: 20,
    elevation: 14,
  },
  activeTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: 'rgba(245, 241, 236, 0.15)',
  },
  activeLabel: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
    color: colors.darkOnSurface,
  },
  inactiveTab: {
    width: 48,
    height: 44,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
