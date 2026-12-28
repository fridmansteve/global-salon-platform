import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radii, typography } from '../theme/tokens';

export type PartnerTabKey = 'PartnerHome' | 'PartnerBookings' | 'PartnerPayouts' | 'PartnerStudio';

interface PartnerBottomNavProps {
  active: PartnerTabKey;
  onNavigate: (tab: PartnerTabKey) => void;
}

const TABS: Array<{
  key: PartnerTabKey;
  label: string;
  icon: 'home' | 'calendar-today' | 'payments' | 'storefront';
}> = [
  { key: 'PartnerHome', label: 'Home', icon: 'home' },
  { key: 'PartnerBookings', label: 'Bookings', icon: 'calendar-today' },
  { key: 'PartnerPayouts', label: 'Payouts', icon: 'payments' },
  { key: 'PartnerStudio', label: 'Studio', icon: 'storefront' },
];

export function PartnerBottomNav({ active, onNavigate }: PartnerBottomNavProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={[styles.outer, { bottom: Math.max(12, insets.bottom + 6) }]}
    >
      <View style={styles.bar}>
        {TABS.map((tab) => {
          const isActive = tab.key === active;
          if (isActive) {
            return (
              <Pressable
                key={tab.key}
                onPress={() => onNavigate(tab.key)}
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
              onPress={() => onNavigate(tab.key)}
              accessibilityLabel={tab.label}
              style={styles.inactiveTab}
            >
              <MaterialIcons name={tab.icon} size={24} color={colors.darkOnSurfaceVariant} />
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
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 40,
  },
  bar: {
    width: '100%',
    maxWidth: 358,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkSurfaceVariant,
    borderRadius: radii.default,
    paddingHorizontal: 8,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.65,
    shadowRadius: 20,
    elevation: 12,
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
    ...typography.labelMd,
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
