import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  getSalonDetails,
  listCustomerFavoriteSalonIds,
  setCustomerFavorite,
} from '@deaol/backend/catalog';
import { GlowBackground } from '../components/GlowBackground';
import { useAppState } from '../context/AppStateContext';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Favorites'>;
type FavoriteSalon = NonNullable<Awaited<ReturnType<typeof getSalonDetails>>>;

function formatStartingPrice(salon: FavoriteSalon): string {
  const prices = salon.services
    .map((service) => Number(service.price_minor))
    .filter((price) => Number.isFinite(price) && price >= 0);

  if (prices.length === 0) return 'Pricing unavailable';

  const currency =
    salon.services[0]?.currency ||
    salon.branches[0]?.currency ||
    salon.salon.default_currency ||
    'INR';

  try {
    return `From ${new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(Math.min(...prices) / 100)}`;
  } catch {
    return 'Pricing unavailable';
  }
}

export function FavoritesScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { setBookingSalon } = useAppState();
  const [salons, setSalons] = useState<FavoriteSalon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busySalonId, setBusySalonId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const load = async () => {
        setLoading(true);
        setError(null);
        try {
          const favoriteIds = await listCustomerFavoriteSalonIds();
          const details = await Promise.all(
            favoriteIds.map((salonId) => getSalonDetails(salonId)),
          );
          if (active) {
            setSalons(details.filter((salon): salon is FavoriteSalon => salon !== null));
          }
        } catch (loadError) {
          if (active) {
            setError(
              loadError instanceof Error
                ? loadError.message
                : 'Could not load your favourite salons.',
            );
          }
        } finally {
          if (active) setLoading(false);
        }
      };

      void load();
      return () => {
        active = false;
      };
    }, [reloadKey]),
  );

  const openSalon = (salon: FavoriteSalon) => {
    const branch = salon.branches[0];
    const area = [branch?.locality, branch?.city].filter(Boolean).join(', ');
    setBookingSalon(salon.salon.display_name, area, salon.salon.id);
    navigation.navigate('SalonDetails', {
      salonId: salon.salon.id,
      salonName: salon.salon.display_name,
    });
  };

  const removeFavorite = async (salonId: string) => {
    if (busySalonId) return;
    setBusySalonId(salonId);
    setError(null);
    try {
      await setCustomerFavorite({ salonId, isFavorite: false });
      setSalons((current) => current.filter((salon) => salon.salon.id !== salonId));
    } catch (removeError) {
      setError(
        removeError instanceof Error
          ? removeError.message
          : 'Could not remove this salon from your favourites.',
      );
    } finally {
      setBusySalonId(null);
    }
  };

  return (
    <GlowBackground variant="home">
      <View style={styles.root}>
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(spacing.gutterMd, insets.top + 8) },
          ]}
        >
          <View style={styles.headerLeft}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Back to Profile"
              style={styles.backBtn}
            >
              <MaterialIcons name="arrow-back" size={18} color={colors.darkOnSurface} />
            </Pressable>
            <View>
              <Text style={styles.headerTitle}>Favourite Salons</Text>
              <Text style={styles.headerSubtitle}>Your saved places, all in one spot</Text>
            </View>
          </View>
          <View style={styles.countPill}>
            <Text style={styles.countText}>{salons.length} saved</Text>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 32 + Math.max(0, insets.bottom) },
          ]}
        >
          {loading ? (
            <View style={styles.stateCard}>
              <ActivityIndicator color={colors.darkPrimary} />
              <Text style={styles.stateTitle}>Loading your saved salons</Text>
              <Text style={styles.stateBody}>Getting the latest details from Deaol.</Text>
            </View>
          ) : error && salons.length === 0 ? (
            <View style={styles.stateCard}>
              <MaterialIcons name="cloud-off" size={28} color={colors.darkOnSurfaceVariant} />
              <Text style={styles.stateTitle}>Couldn’t load favourites</Text>
              <Text style={styles.stateBody}>{error}</Text>
              <Pressable onPress={() => setReloadKey((key) => key + 1)} style={styles.actionBtn}>
                <Text style={styles.actionBtnText}>Try again</Text>
              </Pressable>
            </View>
          ) : salons.length === 0 ? (
            <View style={styles.stateCard}>
              <View style={styles.emptyIcon}>
                <MaterialIcons name="favorite-border" size={28} color={colors.darkPrimary} />
              </View>
              <Text style={styles.stateTitle}>No favourites yet</Text>
              <Text style={styles.stateBody}>
                Save salons you like while exploring. They’ll show up here for easy access.
              </Text>
              <Pressable onPress={() => navigation.navigate('Discover')} style={styles.actionBtn}>
                <Text style={styles.actionBtnText}>Explore salons</Text>
              </Pressable>
            </View>
          ) : (
            <>
              {error ? <Text style={styles.inlineError}>{error}</Text> : null}
              {salons.map((salon) => {
                const branch = salon.branches[0];
                const location = [branch?.locality, branch?.city].filter(Boolean).join(', ');
                const isRemoving = busySalonId === salon.salon.id;

                return (
                  <View key={salon.salon.id} style={styles.card}>
                    <View style={styles.cardTop}>
                      <View style={styles.salonIcon}>
                        <MaterialIcons name="storefront" size={25} color={colors.darkPrimary} />
                      </View>
                      <Pressable
                        onPress={() => void removeFavorite(salon.salon.id)}
                        disabled={Boolean(busySalonId)}
                        accessibilityRole="button"
                        accessibilityLabel={`Remove ${salon.salon.display_name} from favourites`}
                        style={styles.heartBtn}
                      >
                        {isRemoving ? (
                          <ActivityIndicator size="small" color={colors.darkPrimary} />
                        ) : (
                          <MaterialIcons name="favorite" size={19} color={colors.darkPrimary} />
                        )}
                      </Pressable>
                    </View>

                    <Pressable onPress={() => openSalon(salon)} accessibilityRole="button">
                      <Text style={styles.name} numberOfLines={2}>
                        {salon.salon.display_name}
                      </Text>
                      <View style={styles.locationRow}>
                        <MaterialIcons
                          name="place"
                          size={14}
                          color={colors.darkOnSurfaceVariant}
                        />
                        <Text style={styles.meta} numberOfLines={2}>
                          {location || 'Location details unavailable'}
                        </Text>
                      </View>

                      <View style={styles.detailRow}>
                        <View style={styles.detailItem}>
                          <MaterialIcons name="store" size={14} color={colors.darkOnSurfaceVariant} />
                          <Text style={styles.detailText}>
                            {salon.branches.length} {salon.branches.length === 1 ? 'branch' : 'branches'}
                          </Text>
                        </View>
                        <View style={styles.detailItem}>
                          <MaterialIcons name="content-cut" size={14} color={colors.darkOnSurfaceVariant} />
                          <Text style={styles.detailText}>
                            {salon.services.length} {salon.services.length === 1 ? 'service' : 'services'}
                          </Text>
                        </View>
                        <View style={styles.detailItem}>
                          <MaterialIcons name="rate-review" size={14} color={colors.darkOnSurfaceVariant} />
                          <Text style={styles.detailText}>{salon.reviewCount} reviews</Text>
                        </View>
                      </View>

                      <View style={styles.footer}>
                        <Text style={styles.priceText}>{formatStartingPrice(salon)}</Text>
                        <View style={styles.bookBtn}>
                          <Text style={styles.bookBtnText}>View salon</Text>
                          <MaterialIcons
                            name="arrow-forward"
                            size={15}
                            color={colors.darkSurfaceContainerLowest}
                          />
                        </View>
                      </View>
                    </Pressable>
                  </View>
                );
              })}
            </>
          )}

          <Pressable onPress={() => navigation.navigate('Discover')} style={styles.exploreBtn}>
            <Text style={styles.exploreBtnText}>Explore more salons</Text>
            <MaterialIcons name="arrow-forward" size={16} color={colors.darkOnSurface} />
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
    flex: 1,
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
  headerSubtitle: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    marginTop: 2,
  },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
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
    padding: 15,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 10,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  salonIcon: {
    width: 46,
    height: 46,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.darkOnSurface,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 5,
  },
  meta: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    flex: 1,
  },
  detailRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 11,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
  },
  footer: {
    marginTop: 13,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 52, 48, 0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceText: {
    ...typography.bodySm,
    fontFamily: fonts.semiBold,
    color: colors.darkOnSurface,
  },
  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radii.sm,
    backgroundColor: colors.darkOnSurface,
  },
  bookBtnText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.darkSurfaceContainerLowest,
  },
  stateCard: {
    minHeight: 220,
    padding: 22,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  emptyIcon: {
    width: 54,
    height: 54,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
    textAlign: 'center',
  },
  stateBody: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    textAlign: 'center',
    lineHeight: 19,
  },
  actionBtn: {
    marginTop: 7,
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  actionBtnText: {
    ...typography.labelMd,
    color: colors.darkSurfaceContainerLowest,
  },
  inlineError: {
    ...typography.bodySm,
    color: colors.darkTertiary,
  },
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  exploreBtnText: {
    ...typography.labelLg,
    color: colors.darkOnSurface,
  },
});
