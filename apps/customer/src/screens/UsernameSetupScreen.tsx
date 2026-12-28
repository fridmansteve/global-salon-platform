import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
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
import { saveCustomerUsername } from '@deaol/backend/customer-profile';
import { AngledCollageMarquee } from '../components/AngledCollageMarquee';
import { GlowBackground } from '../components/GlowBackground';
import { GlowSheet } from '../components/GlowSheet';
import { useAppState } from '../context/AppStateContext';
import { USERNAME_SUGGESTIONS } from '../data/koraData';
import type { RootStackParamList } from '../navigation/types';
import { colors, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'UsernameSetup'>;

export function UsernameSetupScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { username, setUsername } = useAppState();
  const [input, setInput] = useState(username || '');
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  const clean = input.trim().toLowerCase();
  const valid = /^[a-z0-9_]{3,24}$/.test(clean);
  const status = useMemo(() => {
    if (!clean) {
      return { kind: 'empty' as const, icon: 'info' as const, color: colors.darkOnSurfaceVariant, message: 'Choose a username for your Deaol profile' };
    }
    if (clean.length < 3) {
      return { kind: 'invalid' as const, icon: 'error' as const, color: colors.darkError, message: 'Minimum 3 characters required' };
    }
    if (!valid) {
      return { kind: 'invalid' as const, icon: 'error' as const, color: colors.darkError, message: 'Use letters, numbers, or underscores only' };
    }
    return { kind: 'valid' as const, icon: 'check-circle' as const, color: colors.darkTertiary, message: 'Username format looks good' };
  }, [clean, valid]);

  const handleContinue = async () => {
    if (!valid || saving) return;
    setSaving(true);
    setServerError('');
    try {
      const saved = await saveCustomerUsername(clean);
      setUsername(saved);
      navigation.navigate('LocationPermission');
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Could not save username. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <GlowBackground>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          <AngledCollageMarquee height={335} rows={3} topOffset={-80} fadeHeight={128}>
            <View style={[styles.header, { paddingTop: Math.max(spacing.gutterMd, insets.top + 8) }]}>
              <Pressable onPress={() => navigation.goBack()} accessibilityLabel="Back to login" style={styles.backBtn}>
                <MaterialIcons name="arrow-back" size={20} color={colors.darkOnSurface} />
              </Pressable>
              <View style={styles.stepPill}>
                <Text style={styles.stepPillText}>Step 1 of 2</Text>
              </View>
            </View>
          </AngledCollageMarquee>

          <GlowSheet
            style={{
              paddingHorizontal: spacing.gutterMd,
              paddingTop: 24,
              paddingBottom: Math.max(spacing.gutterLg, insets.bottom + 12),
              justifyContent: 'flex-end',
              gap: spacing.gutterLg,
            }}
          >
            <View style={styles.headingGroup}>
              <Text style={styles.headline}>Welcome to Deaol</Text>
              <Text style={styles.subcopy}>Pick a unique username for your bookings and salon reviews.</Text>
            </View>

            <View style={styles.inputSection}>
              <Text style={styles.label}>Username</Text>
              <View style={styles.inputWrap}>
                <Text style={styles.atPrefix}>@</Text>
                <TextInput
                  value={input}
                  onChangeText={(value) => { setInput(value); setServerError(''); }}
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={24}
                  editable={!saving}
                  accessibilityLabel="Choose username"
                  style={styles.input}
                />
                <MaterialIcons name={status.icon} size={20} color={status.color} style={styles.statusIcon} />
              </View>
              <Text style={[styles.statusText, { color: serverError ? colors.darkError : status.color }]}>
                {serverError || status.message}
              </Text>
            </View>

            <View style={styles.suggestionsSection}>
              <Text style={styles.suggestionsLabel}>Suggestions</Text>
              <View style={styles.chipsRow}>
                {USERNAME_SUGGESTIONS.map((name) => (
                  <Pressable key={name} onPress={() => { setInput(name); setServerError(''); }} style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}>
                    <Text style={styles.chipText}>{name}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <Pressable
              onPress={handleContinue}
              disabled={!valid || saving}
              accessibilityRole="button"
              accessibilityState={{ disabled: !valid || saving, busy: saving }}
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed, (!valid || saving) && styles.disabledBtn]}
            >
              {saving ? <ActivityIndicator color={colors.darkSurfaceContainerLowest} /> : <Text style={styles.primaryBtnText}>Continue</Text>}
            </Pressable>
          </GlowSheet>
        </ScrollView>
      </KeyboardAvoidingView>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'space-between' },
  header: { position: 'relative', zIndex: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.gutterMd },
  backBtn: { width: 40, height: 40, borderRadius: radii.full, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant, alignItems: 'center', justifyContent: 'center' },
  stepPill: { backgroundColor: colors.darkSurfaceContainerLow, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radii.full, borderWidth: 1, borderColor: colors.darkOutlineVariant },
  stepPillText: { ...typography.labelMd, color: colors.darkOnSurface },
  headingGroup: { gap: spacing.gutterXs },
  headline: { ...typography.headlineLg, color: colors.darkOnSurface },
  subcopy: { ...typography.bodyMd, color: colors.darkOnSurfaceVariant },
  inputSection: { gap: spacing.gutterSm },
  label: { ...typography.labelMd, color: colors.darkOnSurface },
  inputWrap: { position: 'relative', justifyContent: 'center' },
  atPrefix: { position: 'absolute', left: 14, zIndex: 1, ...typography.bodyLg, color: colors.darkOnSurfaceVariant },
  input: { paddingLeft: 32, paddingRight: 42, paddingVertical: 12, borderRadius: radii.lg, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant, ...typography.bodyLg, color: colors.darkOnSurface },
  statusIcon: { position: 'absolute', right: 12 },
  statusText: { ...typography.bodySm },
  suggestionsSection: { gap: spacing.gutterSm },
  suggestionsLabel: { ...typography.labelMd, color: colors.darkOnSurfaceVariant },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.gutterSm },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radii.full, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant },
  chipPressed: { backgroundColor: colors.darkSurfaceContainer },
  chipText: { ...typography.labelMd, color: colors.darkOnSurface },
  primaryBtn: { width: '100%', paddingVertical: 14, paddingHorizontal: spacing.gutterLg, borderRadius: radii.full, backgroundColor: colors.darkOnSurface, alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  pressed: { opacity: 0.9 },
  disabledBtn: { opacity: 0.45 },
  primaryBtnText: { ...typography.labelLg, color: colors.darkSurfaceContainerLowest },
});
