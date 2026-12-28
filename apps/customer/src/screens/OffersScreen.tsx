import React, { useState } from 'react';
import {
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
import { useAppState } from '../context/AppStateContext';
import { OFFERS_LIST } from '../data/accountData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Offers'>;

export function OffersScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { booking, applyCouponCode } = useAppState();
  const [inputCode, setInputCode] = useState('');
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);

  const handleApplyCustom = () => {
    const clean = inputCode.trim().toUpperCase();
    if (!clean) {
      setFeedback({ text: 'Enter a coupon code to apply.', isError: true });
      return;
    }
    applyCouponCode(clean);
    setFeedback({
      text: `${clean} applied! Discount will reflect in your booking summary.`,
      isError: false,
    });
    setInputCode('');
  };

  const handlePickOffer = (code: string) => {
    applyCouponCode(code);
    navigation.navigate('ReviewBooking');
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
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityLabel="Back"
            style={styles.backBtn}
          >
            <MaterialIcons name="arrow-back" size={18} color={colors.darkOnSurface} />
          </Pressable>
          <Text style={styles.headerTitle}>Offers & Coupons</Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 32 + Math.max(0, insets.bottom) },
          ]}
        >
          {/* Enter Coupon Code */}
          <View style={styles.inputRow}>
            <TextInput
              value={inputCode}
              onChangeText={setInputCode}
              placeholder="Enter coupon code"
              placeholderTextColor={colors.darkOnSurfaceVariant}
              autoCapitalize="characters"
              style={styles.input}
            />
            <Pressable onPress={handleApplyCustom} style={styles.applyBtn}>
              <Text style={styles.applyBtnText}>Apply</Text>
            </Pressable>
          </View>

          {feedback && (
            <Text
              style={[
                styles.feedback,
                feedback.isError ? styles.feedbackError : styles.feedbackSuccess,
              ]}
            >
              {feedback.text}
            </Text>
          )}

          {/* Available for you */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>AVAILABLE FOR YOU</Text>

            {OFFERS_LIST.map((offer) => {
              const isApplied = booking.couponApplied && booking.couponCode === offer.code;
              return (
                <View
                  key={offer.id}
                  style={[
                    styles.couponCard,
                    (offer.featured || isApplied) && styles.couponCardFeatured,
                  ]}
                >
                  <View style={styles.couponTop}>
                    <View
                      style={[
                        styles.codePill,
                        (offer.featured || isApplied) && styles.codePillFeatured,
                      ]}
                    >
                      <Text
                        style={[
                          styles.codeText,
                          (offer.featured || isApplied) && styles.codeTextFeatured,
                        ]}
                      >
                        {offer.code}
                      </Text>
                    </View>

                    {isApplied ? (
                      <View style={styles.appliedPill}>
                        <Text style={styles.appliedPillText}>Applied ✓</Text>
                      </View>
                    ) : (
                      <Pressable
                        onPress={() => handlePickOffer(offer.code)}
                        style={styles.smallApplyBtn}
                      >
                        <Text style={styles.smallApplyText}>Apply</Text>
                      </Pressable>
                    )}
                  </View>

                  <Text style={styles.offerTitle}>{offer.title}</Text>
                  <Text style={styles.offerDesc}>{offer.desc}</Text>
                </View>
              );
            })}
          </View>

          {/* Expired */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>EXPIRED</Text>
            <View style={styles.expiredCard}>
              <View style={styles.couponTop}>
                <Text style={styles.expiredCode}>DIWALIGLOW</Text>
                <Text style={styles.expiredBadge}>Expired</Text>
              </View>
              <Text style={styles.offerDesc}>
                Flat ₹500 off on Bridal & Makeup packages. Ended 15 Nov 2026.
              </Text>
            </View>
          </View>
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
    gap: 10,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: 14,
    backgroundColor: 'rgba(18, 15, 14, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.6)',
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
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
    gap: 18,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    height: 46,
    paddingHorizontal: 14,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    color: colors.darkOnSurface,
    fontFamily: fonts.monoMedium,
    fontSize: 13,
  },
  applyBtn: {
    height: 46,
    paddingHorizontal: 18,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtnText: {
    ...typography.labelLg,
    color: colors.darkSurfaceContainerLowest,
  },
  feedback: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    marginTop: -8,
  },
  feedbackError: { color: colors.darkError },
  feedbackSuccess: { color: colors.darkTertiary },
  section: { gap: 10 },
  sectionLabel: {
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 0.9,
    color: colors.darkOnSurfaceVariant,
  },
  couponCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 8,
  },
  couponCardFeatured: {
    backgroundColor: colors.darkSurfaceContainer,
    borderColor: 'rgba(228, 153, 125, 0.45)',
  },
  couponTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  codePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  codePillFeatured: {
    backgroundColor: 'rgba(228, 153, 125, 0.14)',
    borderColor: 'rgba(228, 153, 125, 0.3)',
  },
  codeText: {
    fontFamily: fonts.monoMedium,
    fontSize: 13,
    letterSpacing: 0.8,
    color: colors.darkOnSurface,
  },
  codeTextFeatured: { color: colors.darkPrimary },
  appliedPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  appliedPillText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.darkTertiary,
  },
  smallApplyBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  smallApplyText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.darkSurfaceContainerLowest,
  },
  offerTitle: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.darkOnSurface,
  },
  offerDesc: {
    ...typography.bodySm,
    fontFamily: fonts.medium,
    color: colors.darkOnSurfaceVariant,
  },
  expiredCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(31, 27, 24, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(59, 52, 48, 0.6)',
    gap: 6,
  },
  expiredCode: {
    fontFamily: fonts.monoMedium,
    fontSize: 13,
    color: colors.darkOnSurfaceVariant,
    textDecorationLine: 'line-through',
  },
  expiredBadge: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.darkError,
  },
});
