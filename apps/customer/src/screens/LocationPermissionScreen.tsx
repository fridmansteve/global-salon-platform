import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { useAppState } from '../context/AppStateContext';
import { BENGALURU_AREAS, type BengaluruArea } from '../data/koraData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'LocationPermission'>;

export function LocationPermissionScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { setSelectedArea } = useAppState();
  const [query, setQuery] = useState('');
  const [locating, setLocating] = useState(false);

  const filteredAreas = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return BENGALURU_AREAS;
    return BENGALURU_AREAS.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q)
    );
  }, [query]);

  const handleSelectArea = (area: BengaluruArea) => {
    setSelectedArea(area);
    navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
  };

  const handleUseCurrentLocation = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const [place] = await Location.reverseGeocodeAsync(pos.coords);
        const areaName = place?.district || place?.subregion || 'Indiranagar';
        const city = place?.city || 'Bengaluru';
        const region = place?.region || 'Karnataka';
        setSelectedArea({
          id: 'current-gps',
          name: areaName,
          subtitle: `${city}, ${region}`,
          shortLabel: `${areaName}, ${city}`,
        });
      } else {
        setSelectedArea(BENGALURU_AREAS[0]);
      }
    } catch {
      setSelectedArea(BENGALURU_AREAS[0]);
    } finally {
      setLocating(false);
      navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
    }
  };

  return (
    <GlowBackground>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: Math.max(spacing.gutterLg, insets.top + 12),
            paddingBottom: Math.max(spacing.gutterLg, insets.bottom + 16),
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityLabel="Back"
            style={styles.backBtn}
          >
            <MaterialIcons name="arrow-back" size={18} color={colors.darkOnSurface} />
          </Pressable>
          <Text style={styles.stepText}>Step 2 of 2</Text>
        </View>

        <View style={styles.headingGroup}>
          <Text style={styles.headline}>Where should we look for salons?</Text>
          <Text style={styles.subcopy}>
            Allow location access for nearby availability, or choose your neighbourhood manually.
          </Text>
        </View>

        {/* Search Input */}
        <View style={styles.searchWrap}>
          <MaterialIcons
            name="search"
            size={20}
            color={colors.darkOnSurfaceVariant}
            style={styles.searchIcon}
          />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search city, locality or area..."
            placeholderTextColor={colors.darkOnSurfaceVariant}
            style={styles.searchInput}
          />
        </View>

        {/* Primary Use Current Location Card */}
        <Pressable
          onPress={handleUseCurrentLocation}
          disabled={locating}
          style={({ pressed }) => [styles.currentLocBtn, pressed && styles.pressed]}
        >
          <View style={styles.currentLocLeft}>
            {locating ? (
              <ActivityIndicator size="small" color={colors.darkSurfaceContainerLowest} />
            ) : (
              <MaterialIcons
                name="my-location"
                size={22}
                color={colors.darkSurfaceContainerLowest}
              />
            )}
            <View>
              <Text style={styles.currentLocTitle}>Use current location</Text>
              <Text style={styles.currentLocSub}>Indiranagar, Bengaluru, Karnataka</Text>
            </View>
          </View>
          <MaterialIcons
            name="chevron-right"
            size={20}
            color={colors.darkSurfaceContainerLowest}
          />
        </Pressable>

        {/* Popular in Bengaluru List */}
        <View style={styles.listSection}>
          <Text style={styles.sectionLabel}>POPULAR IN BENGALURU</Text>
          <View style={styles.listCard}>
            {filteredAreas.map((area, idx) => (
              <Pressable
                key={area.id}
                onPress={() => handleSelectArea(area)}
                style={({ pressed }) => [
                  styles.areaRow,
                  idx < filteredAreas.length - 1 && styles.areaDivider,
                  pressed && styles.areaRowPressed,
                ]}
              >
                <View style={styles.areaLeft}>
                  <MaterialIcons
                    name="location-on"
                    size={20}
                    color={
                      area.isDefault ? colors.darkOnSurface : colors.darkOnSurfaceVariant
                    }
                  />
                  <View style={styles.areaTextWrap}>
                    <Text style={styles.areaName}>{area.name}</Text>
                    <Text style={styles.areaSubtitle}>{area.subtitle}</Text>
                  </View>
                </View>

                {area.isDefault ? (
                  <View style={styles.defaultBadge}>
                    <Text style={styles.defaultBadgeText}>Default</Text>
                  </View>
                ) : (
                  <MaterialIcons
                    name="chevron-right"
                    size={18}
                    color={colors.darkOnSurfaceVariant}
                  />
                )}
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: spacing.gutterMd,
    gap: spacing.gutterLg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  stepText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
    color: colors.darkOnSurfaceVariant,
  },
  headingGroup: {
    gap: 6,
  },
  headline: {
    ...typography.headlineLg,
    color: colors.darkOnSurface,
  },
  subcopy: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.darkOnSurfaceVariant,
  },
  searchWrap: {
    position: 'relative',
    justifyContent: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: 14,
    zIndex: 1,
  },
  searchInput: {
    paddingLeft: 42,
    paddingRight: spacing.gutterMd,
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.darkOnSurface,
  },
  currentLocBtn: {
    width: '100%',
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkOnSurface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pressed: {
    opacity: 0.9,
  },
  currentLocLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  currentLocTitle: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.darkSurfaceContainerLowest,
  },
  currentLocSub: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: 'rgba(18, 15, 14, 0.8)',
  },
  listSection: {
    gap: spacing.gutterSm,
  },
  sectionLabel: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.8,
    color: colors.darkOnSurfaceVariant,
  },
  listCard: {
    backgroundColor: colors.darkSurfaceContainerLow,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    overflow: 'hidden',
  },
  areaRow: {
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  areaDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.darkOutlineVariant,
  },
  areaRowPressed: {
    backgroundColor: colors.darkSurfaceContainer,
  },
  areaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
  },
  areaTextWrap: {
    flex: 1,
  },
  areaName: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.darkOnSurface,
  },
  areaSubtitle: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.darkOnSurfaceVariant,
  },
  defaultBadge: {
    backgroundColor: colors.darkOnSurface,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radii.sm,
  },
  defaultBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 14,
    color: colors.darkSurfaceContainerLowest,
  },
});
