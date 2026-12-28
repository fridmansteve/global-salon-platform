import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { useAppState } from '../context/AppStateContext';
import { FAVOURITE_SALONS } from '../data/accountData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Favorites'>;

export function FavoritesScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { setBookingSalon } = useAppState();
  const [savedMap, setSavedMap] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const s of FAVOURITE_SALONS) init[s.id] = true;
    return init;
  });

  const savedCount = FAVOURITE_SALONS.filter((s) => savedMap[s.id]).length;

  const toggle = (id: string) => {
    setSavedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const openSalon = (name: string, meta: string, id: string) => {
    const areaPart = meta.split('·')[0].split(',')[1]?.trim() || 'Indiranagar';
    setBookingSalon(name, areaPart);
    navigation.navigate('SalonDetails', { salonId: id, salonName: name });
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
              accessibilityLabel="Back to Profile"
              style={styles.backBtn}
            >
              <MaterialIcons name="arrow-back" size={18} color={colors.darkOnSurface} />
            </Pressable>
            <Text style={styles.headerTitle}>Favourite Salons</Text>
          </View>
          <View style={styles.countPill}>
            <Text style={styles.countText}>{savedCount} saved</Text>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 32 + Math.max(0, insets.bottom) },
          ]}
        >
          {FAVOURITE_SALONS.map((salon) => {
            const isSaved = Boolean(savedMap[salon.id]);
            return (
              <View key={salon.id} style={styles.card}>
                <Pressable
                  onPress={() => openSalon(salon.name, salon.meta, salon.id)}
                  style={styles.imgWrap}
                >
                  <Image source={salon.imageUri} style={styles.img} />
                  <View style={styles.offerBadge}>
                    <Text
                      style={[
                        styles.offerBadgeText,
                        salon.badgeAccent === 'tertiary' && { color: colors.darkTertiary },
                      ]}
                    >
                      {salon.badge}
                    </Text>
                  </View>
                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      toggle(salon.id);
                    }}
                    accessibilityLabel={isSaved ? 'Remove from favourites' : 'Save to favourites'}
                    style={styles.heartBtn}
                  >
                    <MaterialIcons
                      name={isSaved ? 'favorite' : 'favorite-border'}
                      size={18}
                      color={colors.darkPrimary}
                    />
                  </Pressable>
                </Pressable>

                <View style={styles.body}>
                  <View style={styles.topRow}>
                    <View style={styles.infoCol}>
                      <View style={styles.nameRow}>
                        <Text style={styles.name} numberOfLines={1}>
                          {salon.name}
                        </Text>
                        <View style={styles.tierPill}>
                          <Text style={styles.tierText}>{salon.tier}</Text>
                        </View>
                      </View>
                      <Text style={styles.meta} numberOfLines={1}>
                        {salon.meta}
                      </Text>
                    </View>
                    <View style={styles.ratingPill}>
                      <Text style={styles.ratingText}>★ {salon.rating}</Text>
                    </View>
                  </View>

                  <View style={styles.footer}>
                    <Text style={styles.priceLabel}>
                      {salon.priceLabel} <Text style={styles.priceValue}>{salon.price}</Text>
                    </Text>
                    <Pressable
                      onPress={() => openSalon(salon.name, salon.meta, salon.id)}
                      style={styles.bookBtn}
                    >
                      <Text style={styles.bookBtnText}>Book Now</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })}

          <Pressable
            onPress={() => navigation.navigate('Discover')}
            style={styles.exploreBtn}
          >
            <Text style={styles.exploreBtnText}>Explore More Salons</Text>
          </Pressable>
        </ScrollView>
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
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: 14,
    backgroundColor: 'rgba(18, 15, 14, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.6)',
  },
  headerLeft: {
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
    ...typography.headlineMd,
    color: colors.darkOnSurface,
  },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  countText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.darkOnSurface,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  card: {
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    overflow: 'hidden',
  },
  imgWrap: {
    width: '100%',
    aspectRatio: 16 / 10,
    backgroundColor: colors.darkSurfaceContainer,
    position: 'relative',
  },
  img: { width: '100%', height: '100%' },
  offerBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(18, 15, 14, 0.9)',
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  offerBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    color: colors.darkPrimary,
  },
  heartBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(18, 15, 14, 0.9)',
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    marginTop: -10,
    padding: 14,
    borderTopLeftRadius: radii.md,
    borderTopRightRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  infoCol: { flex: 1, gap: 3 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: {
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.darkOnSurface,
    flexShrink: 1,
  },
  tierPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  tierText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    color: colors.darkOnSurface,
  },
  meta: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
  },
  ratingPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  ratingText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.darkPrimary,
  },
  footer: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 52, 48, 0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceLabel: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
  },
  priceValue: {
    fontFamily: fonts.bold,
    color: colors.darkOnSurface,
  },
  bookBtn: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radii.sm,
    backgroundColor: colors.darkOnSurface,
  },
  bookBtnText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.darkSurfaceContainerLowest,
  },
  exploreBtn: {
    paddingVertical: 13,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
  },
  exploreBtnText: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
});
