import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { PRIVACY_SECTIONS, TERMS_SECTIONS } from '../data/accountData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Legal'>;

export function LegalScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<'terms' | 'privacy'>(route.params?.initialTab ?? 'terms');

  const sections = tab === 'terms' ? TERMS_SECTIONS : PRIVACY_SECTIONS;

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
              accessibilityLabel="Back"
              style={styles.backBtn}
            >
              <MaterialIcons name="arrow-back" size={18} color={colors.darkOnSurface} />
            </Pressable>
            <Text style={styles.headerTitle}>Terms & Privacy</Text>
          </View>
          <View style={styles.dateBadge}>
            <Text style={styles.dateBadgeText}>Dec 2026</Text>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 36 + Math.max(0, insets.bottom) },
          ]}
        >
          {/* Segmented Tabs */}
          <View style={styles.tabsWrap}>
            <Pressable
              onPress={() => setTab('terms')}
              style={[styles.tabBtn, tab === 'terms' && styles.tabBtnActive]}
            >
              <Text style={[styles.tabText, tab === 'terms' && styles.tabTextActive]}>
                Terms & Conditions
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setTab('privacy')}
              style={[styles.tabBtn, tab === 'privacy' && styles.tabBtnActive]}
            >
              <Text style={[styles.tabText, tab === 'privacy' && styles.tabTextActive]}>
                Privacy Policy
              </Text>
            </Pressable>
          </View>

          {/* Policy Cards */}
          <View style={styles.cardsList}>
            {sections.map((section) => (
              <View key={section.title} style={styles.card}>
                <View style={styles.cardHeader}>
                  <MaterialIcons
                    name={tab === 'terms' ? 'description' : 'verified-user'}
                    size={16}
                    color={tab === 'terms' ? colors.darkPrimary : colors.darkTertiary}
                  />
                  <Text style={styles.cardTitle}>{section.title}</Text>
                </View>
                <Text style={styles.cardBody}>{section.body}</Text>
              </View>
            ))}
          </View>

          {/* Support Footer */}
          <Pressable
            onPress={() => navigation.navigate('HelpSupport')}
            style={styles.footerCard}
          >
            <View style={styles.footerLeft}>
              <MaterialIcons name="help-outline" size={18} color={colors.darkPrimary} />
              <Text style={styles.footerText}>
                Questions about our policies? Reach out via Help & Support.
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={20} color={colors.darkOnSurfaceVariant} />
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
    paddingHorizontal: spacing.gutterMd,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59,52,48,0.6)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
    ...typography.titleLg,
    color: colors.darkOnSurface,
  },
  dateBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  dateBadgeText: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
  },
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: 14,
  },
  tabsWrap: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    height: 40,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBtnActive: {
    backgroundColor: colors.darkSurfaceContainerHigh,
    borderWidth: 1,
    borderColor: 'rgba(228,153,125,0.35)',
  },
  tabText: {
    ...typography.labelMd,
    color: colors.darkOnSurfaceVariant,
  },
  tabTextActive: {
    color: colors.darkOnSurface,
    fontFamily: fonts.semiBold,
  },
  cardsList: { gap: 12 },
  card: {
    padding: 16,
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
    fontSize: 15,
  },
  cardBody: {
    ...typography.bodyMd,
    color: colors.darkOnSurfaceVariant,
    lineHeight: 21,
  },
  footerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 14,
    borderRadius: radii.xl,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    marginTop: 4,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  footerText: {
    flex: 1,
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
});
