import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomNavDock, type DockTab } from '../components/BottomNavDock';
import { GlowBackground } from '../components/GlowBackground';
import { useAppState } from '../context/AppStateContext';
import { DISCOVER_SALONS, type DiscoverSalon } from '../data/bookingData';
import { listSalonDiscovery, listActiveBranches, listActiveServices, listCustomerFavoriteSalonIds, setCustomerFavorite } from '@deaol/backend/catalog';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Discover'>;

const QUICK_FILTERS = ['Recommended', 'Nearest', 'Rated 4.5+', 'Offers', 'Unisex'] as const;
const RECENT_SEARCHES = ['Haircut', 'Indiranagar', 'Keratin Spa'] as const;
const DISTANCE_OPTIONS = ['Within 3 km', 'Within 5 km', 'Within 10 km'] as const;
const GENDER_OPTIONS = ['Unisex', 'Women', 'Men'] as const;

export function DiscoverScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { selectedArea, favoriteIds, toggleFavorite, setBookingSalon } = useAppState();

  const [query, setQuery] = useState('');
  const [remoteSalons, setRemoteSalons] = useState<DiscoverSalon[]>([]);
  const [remoteFavoriteIds, setRemoteFavoriteIds] = useState<string[]>([]);
  const [loadingSalons, setLoadingSalons] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoadingSalons(true);
      setLoadError(null);
      try {
        const result = await listSalonDiscovery({ city: 'Bengaluru', page: 1, pageSize: 50 });
        const ids = result.items.map((item: any) => item.id);
        const [branches, favorites] = await Promise.all([
          listActiveBranches(ids, 'Bengaluru'),
          listCustomerFavoriteSalonIds().catch(() => [] as string[]),
        ]);
        const services = await Promise.all(ids.map((id: string) => listActiveServices(id)));
        const mapped = result.items.map((salon: any, index: number) => {
          const branch = branches.find((item: any) => item.salon_id === salon.id);
          const salonServices = services[index] ?? [];
          const priceMinor = salonServices.length ? Math.min(...salonServices.map((item: any) => Number(item.price_minor))) : null;
          const area = [branch?.locality, branch?.city].filter(Boolean).join(', ') || 'Bengaluru';
          return {
            id: salon.id,
            name: salon.display_name,
            tier: 'Essential' as const,
            address: area,
            categoryMeta: area,
            rating: 'New',
            priceFrom: priceMinor == null ? 'Price on request' : `₹${Math.round(priceMinor / 100).toLocaleString('en-IN')}`,
            specialty: salonServices.slice(0, 2).map((item: any) => item.name).join(' · ') || 'Salon services',
            imageUri: DISCOVER_SALONS[0].imageUri,
            eta: 'View availability',
            nextChairMeta: 'Check available appointments',
            mapsQuery: encodeURIComponent(`${salon.display_name} ${area}`),
            pinPos: { vx: 120, vy: 120 },
          } satisfies DiscoverSalon;
        });
        if (active) { setRemoteSalons(mapped); setRemoteFavoriteIds(favorites); }
      } catch (error) {
        if (active) setLoadError(error instanceof Error ? error.message : 'Could not load salons.');
      } finally { if (active) setLoadingSalons(false); }
    })();
    return () => { active = false; };
  }, [selectedArea.id]);
  const [activeFilter, setActiveFilter] = useState<string>('Recommended');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [distanceFilter, setDistanceFilter] = useState<string>('Within 5 km');
  const [genderFilter, setGenderFilter] = useState<string>('Unisex');
  const [localFavs, setLocalFavs] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const s of DISCOVER_SALONS) {
      if (s.initialFavorite) init[s.id] = true;
    }
    return init;
  });

  const isFav = (id: string) => remoteFavoriteIds.includes(id);

  const handleToggleFav = async (id: string) => {
    const next = !isFav(id);
    setRemoteFavoriteIds((prev) => next ? [...prev, id] : prev.filter((item) => item !== id));
    try { await setCustomerFavorite({ salonId: id, isFavorite: next }); }
    catch (error) {
      setRemoteFavoriteIds((prev) => next ? prev.filter((item) => item !== id) : [...prev, id]);
      setLoadError(error instanceof Error ? error.message : 'Could not update favorite.');
    }
  };

  const handleTab = (tab: DockTab) => {
    if (tab === 'Discover') return;
    navigation.navigate(tab);
  };

  const handleOpenSalon = (salon: DiscoverSalon) => {
    const areaPart = salon.address.includes(',')
      ? salon.address.split(',')[1].trim()
      : salon.address;
    setBookingSalon(salon.name, areaPart);
    navigation.navigate('SalonDetails', { salonId: salon.id, salonName: salon.name });
  };

  const filteredSalons = useMemo(() => {
    const q = query.trim().toLowerCase();
    return remoteSalons.filter((salon) => {
      if (activeFilter === 'Offers' && !salon.offerBadge) return false;
      if (activeFilter === 'Rated 4.5+' && parseFloat(salon.rating) < 4.5) return false;
      if (activeFilter === 'Unisex' && !salon.categoryMeta.toLowerCase().includes('unisex')) {
        return false;
      }
      if (!q) return true;
      return (
        salon.name.toLowerCase().includes(q) ||
        salon.address.toLowerCase().includes(q) ||
        salon.categoryMeta.toLowerCase().includes(q) ||
        salon.specialty.toLowerCase().includes(q) ||
        salon.tier.toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      if (activeFilter === 'Nearest') {
        return parseFloat(a.eta) - parseFloat(b.eta);
      }
      return 0;
    });
  }, [activeFilter, query, remoteSalons]);

  const activeExtraCount =
    (distanceFilter !== 'Within 5 km' ? 1 : 0) + (genderFilter !== 'Unisex' ? 1 : 0);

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
          <View style={styles.headerTop}>
            <View style={styles.headerLeft}>
              <Text style={styles.title}>Discover</Text>
              <View style={styles.locationRow}>
                <MaterialIcons name="location-on" size={14} color={colors.darkPrimary} />
                <Text style={styles.locationText}>{selectedArea.shortLabel}</Text>
              </View>
            </View>

            <View style={styles.segmented}>
              <Pressable
                style={[styles.segmentBtn, styles.segmentBtnActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: true }}
              >
                <MaterialIcons
                  name="view-agenda"
                  size={15}
                  color={colors.darkSurfaceContainerLowest}
                />
                <Text style={[styles.segmentText, styles.segmentTextActive]}>List</Text>
              </Pressable>
              <Pressable
                onPress={() => navigation.navigate('DiscoverMap')}
                style={styles.segmentBtn}
                accessibilityRole="button"
                accessibilityState={{ selected: false }}
              >
                <MaterialIcons
                  name="map"
                  size={15}
                  color={colors.darkOnSurfaceVariant}
                />
                <Text style={styles.segmentText}>Map</Text>
              </Pressable>
            </View>
          </View>

          {/* Search Bar + Filter Button */}
          <View style={styles.searchRow}>
            <View style={styles.searchBox}>
              <MaterialIcons name="search" size={19} color={colors.darkOnSurfaceVariant} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search salons, services, areas..."
                placeholderTextColor={colors.darkOutline}
                style={styles.searchInput}
                returnKeyType="search"
              />
              {query.length > 0 && (
                <Pressable onPress={() => setQuery('')} hitSlop={8}>
                  <MaterialIcons name="close" size={17} color={colors.darkOnSurfaceVariant} />
                </Pressable>
              )}
            </View>

            <Pressable
              onPress={() => setFilterModalVisible(true)}
              accessibilityLabel="Filters"
              style={styles.filterBtn}
            >
              <MaterialIcons name="tune" size={20} color={colors.darkOnSurface} />
              {activeExtraCount > 0 && (
                <View style={styles.filterBadge}>
                  <Text style={styles.filterBadgeText}>{activeExtraCount}</Text>
                </View>
              )}
            </Pressable>
          </View>

          {/* Quick Filter Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScroll}
          >
            {QUICK_FILTERS.map((chip) => {
              const active = activeFilter === chip;
              return (
                <Pressable
                  key={chip}
                  onPress={() => setActiveFilter(chip)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {chip}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Scrollable Content */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 112 + Math.max(0, insets.bottom) },
          ]}
        >
          {/* Recent Searches */}
          <View style={styles.section}>
            <Text style={styles.microHeader}>RECENT SEARCHES</Text>
            <View style={styles.recentRow}>
              {RECENT_SEARCHES.map((term) => (
                <Pressable
                  key={term}
                  onPress={() => setQuery(term)}
                  style={styles.recentChip}
                >
                  <MaterialIcons name="history" size={14} color={colors.darkOnSurfaceVariant} />
                  <Text style={styles.recentChipText}>{term}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Result Count */}
          <View style={styles.resultHeader}>
            <Text style={styles.resultCount}>
              {loadingSalons ? 'Loading salons…' : `${filteredSalons.length} ${filteredSalons.length === 1 ? 'studio' : 'studios'} available`}
            </Text>
            <Text style={styles.resultMeta}>
              {distanceFilter} · {genderFilter}
            </Text>
          </View>

          {/* Salon Cards or Empty State */}
          {loadError ? <View style={styles.emptyCard}><Text style={styles.emptyTitle}>Unable to load salons</Text><Text style={styles.emptyBody}>{loadError}</Text></View> : loadingSalons ? <View style={styles.emptyCard}><Text style={styles.emptyBody}>Finding salons around Bengaluru…</Text></View> : filteredSalons.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconWrap}>
                <MaterialIcons name="search-off" size={30} color={colors.darkPrimary} />
              </View>
              <Text style={styles.emptyTitle}>No matching salons found</Text>
              <Text style={styles.emptyBody}>
                Try another service, neighborhood, or reset your active filters.
              </Text>
              <Pressable
                onPress={() => {
                  setQuery('');
                  setActiveFilter('Recommended');
                  setDistanceFilter('Within 5 km');
                  setGenderFilter('Unisex');
                }}
                style={styles.resetBtn}
              >
                <Text style={styles.resetBtnText}>Reset Search</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.cardsList}>
              {filteredSalons.map((salon) => {
                const fav = isFav(salon.id);
                return (
                  <View key={salon.id} style={styles.salonCard}>
                    <Pressable onPress={() => handleOpenSalon(salon)} style={styles.imageWrap}>
                      <Image source={salon.imageUri} style={styles.cardImage} />
                      <LinearGradient
                        colors={['rgba(18,15,14,0.35)', 'transparent', 'rgba(18,15,14,0.72)']}
                        style={StyleSheet.absoluteFill}
                      />

                      <View style={styles.imageTopRow}>
                        <View style={styles.badgeStack}>
                          <View
                            style={[
                              styles.tierBadge,
                              salon.isSignature && styles.tierBadgeSignature,
                            ]}
                          >
                            {salon.isSignature && (
                              <MaterialIcons
                                name="auto-awesome"
                                size={11}
                                color={colors.darkOnPrimaryContainer}
                              />
                            )}
                            <Text
                              style={[
                                styles.tierBadgeText,
                                salon.isSignature && styles.tierBadgeTextSignature,
                              ]}
                            >
                              {salon.tierLabel ?? salon.tier}
                            </Text>
                          </View>

                          {salon.offerBadge && (
                            <View style={styles.offerBadge}>
                              <Text style={styles.offerBadgeText}>{salon.offerBadge}</Text>
                            </View>
                          )}
                        </View>

                        <Pressable
                          onPress={(e) => {
                            e.stopPropagation();
                            handleToggleFav(salon.id);
                          }}
                          accessibilityLabel="Toggle favorite"
                          style={styles.heartBtn}
                        >
                          <MaterialIcons
                            name={fav ? 'favorite' : 'favorite-border'}
                            size={18}
                            color={fav ? colors.darkPrimary : colors.darkOnSurface}
                          />
                        </Pressable>
                      </View>

                      <View style={styles.etaPill}>
                        <View style={styles.tealDot} />
                        <Text style={styles.etaText}>{salon.eta}</Text>
                      </View>
                    </Pressable>

                    <View style={styles.cardBody}>
                      <Pressable onPress={() => handleOpenSalon(salon)} style={styles.cardTitleRow}>
                        <View style={styles.cardInfo}>
                          <Text style={styles.salonName} numberOfLines={1}>
                            {salon.name}
                          </Text>
                          <Text style={styles.salonMeta} numberOfLines={1}>
                            {salon.categoryMeta}
                          </Text>
                        </View>
                        <View style={styles.ratingBox}>
                          <MaterialIcons name="star" size={13} color={colors.darkPrimary} />
                          <Text style={styles.ratingText}>{salon.rating}</Text>
                        </View>
                      </Pressable>

                      <View style={styles.cardDivider} />

                      <View style={styles.cardFooter}>
                        <View>
                          <Text style={styles.priceLabel}>
                            Starts at <Text style={styles.priceValue}>{salon.priceFrom}</Text>
                          </Text>
                          <Text style={styles.specialtyText}>{salon.specialty}</Text>
                        </View>

                        <Pressable
                          onPress={() => handleOpenSalon(salon)}
                          style={styles.bookBtn}
                        >
                          <Text style={styles.bookBtnText}>Book Now</Text>
                          <MaterialIcons
                            name="arrow-forward"
                            size={15}
                            color={colors.darkSurfaceContainerLowest}
                          />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>

        {/* Filter Bottom Sheet Modal */}
        <Modal
          visible={filterModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setFilterModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setFilterModalVisible(false)}
            />
            <View
              style={[
                styles.sheet,
                { paddingBottom: Math.max(spacing.gutterLg, insets.bottom + 12) },
              ]}
            >
              <View style={styles.sheetHandle} />
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>Filter Studios</Text>
                <Pressable onPress={() => setFilterModalVisible(false)} hitSlop={8}>
                  <MaterialIcons name="close" size={22} color={colors.darkOnSurfaceVariant} />
                </Pressable>
              </View>

              <Text style={styles.sheetLabel}>DISTANCE</Text>
              <View style={styles.optionRow}>
                {DISTANCE_OPTIONS.map((opt) => {
                  const active = distanceFilter === opt;
                  return (
                    <Pressable
                      key={opt}
                      onPress={() => setDistanceFilter(opt)}
                      style={[styles.optionChip, active && styles.optionChipActive]}
                    >
                      <Text style={[styles.optionChipText, active && styles.optionChipTextActive]}>
                        {opt}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.sheetLabel, { marginTop: spacing.gutterLg }]}>
                GENDER PREFERENCE
              </Text>
              <View style={styles.optionRow}>
                {GENDER_OPTIONS.map((opt) => {
                  const active = genderFilter === opt;
                  return (
                    <Pressable
                      key={opt}
                      onPress={() => setGenderFilter(opt)}
                      style={[styles.optionChip, active && styles.optionChipActive]}
                    >
                      <Text style={[styles.optionChipText, active && styles.optionChipTextActive]}>
                        {opt}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.sheetActions}>
                <Pressable
                  onPress={() => {
                    setDistanceFilter('Within 5 km');
                    setGenderFilter('Unisex');
                    setActiveFilter('Recommended');
                  }}
                  style={styles.clearBtn}
                >
                  <Text style={styles.clearBtnText}>Clear</Text>
                </Pressable>
                <Pressable
                  onPress={() => setFilterModalVisible(false)}
                  style={styles.applyBtn}
                >
                  <Text style={styles.applyBtnText}>Apply Filters</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        <BottomNavDock activeTab="Discover" onSelect={handleTab} />
      </View>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    backgroundColor: 'rgba(18, 15, 14, 0.92)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.6)',
    paddingBottom: 12,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.pageMargin,
    marginBottom: 12,
  },
  headerLeft: { flex: 1, paddingRight: 12 },
  title: {
    ...typography.headlineLg,
    color: colors.darkOnSurface,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locationText: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.darkSurfaceContainerLow,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    padding: 3,
    gap: 2,
  },
  segmentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radii.default,
  },
  segmentBtnActive: {
    backgroundColor: colors.darkOnSurface,
  },
  segmentText: {
    ...typography.labelMd,
    color: colors.darkOnSurfaceVariant,
  },
  segmentTextActive: {
    color: colors.darkSurfaceContainerLowest,
    fontFamily: fonts.semiBold,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.pageMargin,
    marginBottom: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  searchInput: {
    flex: 1,
    ...typography.bodyMd,
    color: colors.darkOnSurface,
    paddingVertical: 0,
  },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 17,
    height: 17,
    borderRadius: radii.full,
    backgroundColor: colors.darkPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    color: colors.darkOnPrimary,
  },
  chipsScroll: {
    paddingHorizontal: spacing.pageMargin,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  chipActive: {
    backgroundColor: colors.darkOnSurface,
    borderColor: colors.darkOnSurface,
  },
  chipText: {
    ...typography.labelMd,
    color: colors.darkOnSurfaceVariant,
  },
  chipTextActive: {
    color: colors.darkSurfaceContainerLowest,
    fontFamily: fonts.semiBold,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  section: { gap: 8 },
  microHeader: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    color: colors.darkOutline,
  },
  recentRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  recentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  recentChipText: {
    ...typography.bodySm,
    color: colors.darkOnSurface,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  resultCount: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  resultMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  cardsList: { gap: 14 },
  salonCard: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  imageWrap: {
    height: 178,
    width: '100%',
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  imageTopRow: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  badgeStack: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
    paddingRight: 8,
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(18, 15, 14, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(245, 241, 236, 0.16)',
  },
  tierBadgeSignature: {
    backgroundColor: 'rgba(154, 91, 67, 0.94)',
    borderColor: colors.darkPrimary,
  },
  tierBadgeText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: colors.darkOnSurface,
  },
  tierBadgeTextSignature: {
    color: colors.darkOnPrimaryContainer,
  },
  offerBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.darkTertiaryContainer,
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.4)',
  },
  offerBadgeText: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 0.4,
    color: colors.darkOnTertiaryContainer,
  },
  heartBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.full,
    backgroundColor: 'rgba(18, 15, 14, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(245, 241, 236, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  etaPill: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: 'rgba(18, 15, 14, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(245, 241, 236, 0.14)',
  },
  tealDot: {
    width: 6,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.darkTertiary,
  },
  etaText: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOnSurface,
  },
  cardBody: {
    padding: 14,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardInfo: { flex: 1 },
  salonName: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  salonMeta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 2,
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  ratingText: {
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    color: colors.darkOnSurface,
  },
  cardDivider: {
    height: 1,
    backgroundColor: colors.darkOutlineVariant,
    marginVertical: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceLabel: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  priceValue: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.darkOnSurface,
  },
  specialtyText: {
    ...typography.bodySm,
    color: colors.darkPrimary,
    marginTop: 1,
  },
  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radii.default,
    backgroundColor: colors.darkOnSurface,
  },
  bookBtnText: {
    ...typography.labelMd,
    fontFamily: fonts.semiBold,
    color: colors.darkSurfaceContainerLowest,
  },
  emptyCard: {
    marginTop: 20,
    padding: spacing.gutterLg,
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    gap: 10,
  },
  emptyIconWrap: {
    width: 56,
    height: 56,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    ...typography.titleLg,
    color: colors.darkOnSurface,
  },
  emptyBody: {
    ...typography.bodyMd,
    color: colors.darkOnSurfaceVariant,
    textAlign: 'center',
  },
  resetBtn: {
    marginTop: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radii.full,
    backgroundColor: colors.darkOnSurface,
  },
  resetBtnText: {
    ...typography.labelLg,
    color: colors.darkSurfaceContainerLowest,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
  },
  sheet: {
    backgroundColor: colors.darkSurfaceContainerLow,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    borderTopWidth: 1,
    borderColor: colors.darkOutlineVariant,
    paddingHorizontal: spacing.gutterLg,
    paddingTop: 10,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 38,
    height: 4,
    borderRadius: radii.full,
    backgroundColor: colors.darkOutlineVariant,
    marginBottom: 14,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  sheetTitle: {
    ...typography.titleLg,
    color: colors.darkOnSurface,
  },
  sheetLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    color: colors.darkOutline,
    marginBottom: 10,
  },
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  optionChipActive: {
    backgroundColor: colors.darkPrimary,
    borderColor: colors.darkPrimary,
  },
  optionChipText: {
    ...typography.labelMd,
    color: colors.darkOnSurface,
  },
  optionChipTextActive: {
    color: colors.darkOnPrimary,
    fontFamily: fonts.bold,
  },
  sheetActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 26,
  },
  clearBtn: {
    flex: 1,
    height: 46,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    backgroundColor: colors.darkSurfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
  applyBtn: {
    flex: 2,
    height: 46,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtnText: {
    ...typography.labelLg,
    color: colors.darkSurfaceContainerLowest,
  },
});
