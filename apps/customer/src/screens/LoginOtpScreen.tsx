import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AngledCollageMarquee } from '../components/AngledCollageMarquee';
import { GlowBackground } from '../components/GlowBackground';
import { GlowSheet } from '../components/GlowSheet';
import { useAppState } from '../context/AppStateContext';
import {
  requestCustomerPhoneOtp, verifyCustomerPhoneOtp,
} from '@deaol/backend/customer-auth';
import { loadCustomerAuthSession } from '@deaol/backend/customer-auth';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'LoginOtp'>;

export function LoginOtpScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { phone, setPhone } = useAppState();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneInput, setPhoneInput] = useState(phone);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [busy, setBusy] = useState(false);
  const [focusedOtpIdx, setFocusedOtpIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const otpRefs = useRef<Array<{ focus: () => void } | null>>([]);

  useEffect(() => {
    let active = true;
    void loadCustomerAuthSession().then((session) => {
      if (active && session) navigation.replace('Home');
    }).catch(() => {});
    return () => { active = false; };
  }, [navigation]);

  useEffect(() => {
    if (step !== 'otp' || secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearInterval(id);
  }, [step, secondsLeft]);

  const handleGoToOtp = async () => {
    const clean = phoneInput.replace(/\D/g, '').slice(-10);
    if (!/^[6-9][0-9]{9}$/.test(clean)) {
      setPhoneError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setBusy(true);
    setPhoneError(null);
    setPhone(clean);
    try {
      await requestCustomerPhoneOtp(clean);
      setOtp(['', '', '', '', '', '']);
      setSecondsLeft(30);
      setStep('otp');
    } catch (err) {
      setPhoneError(err instanceof Error ? err.message : 'Could not send OTP right now.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async () => {
    const code = otp.join('');
    if (code.length !== 6) {
      setPhoneError('Enter all 6 OTP digits.');
      return;
    }
    setBusy(true);
    setPhoneError(null);
    try {
      await verifyCustomerPhoneOtp(phoneInput.replace(/\D/g, '').slice(-10), code);
      navigation.navigate('UsernameSetup');
    } catch (err) {
      setPhoneError(err instanceof Error ? err.message : 'Invalid verification code.');
    } finally {
      setBusy(false);
    }
  };

  const handleOtpChange = (text: string, idx: number) => {
    const clean = text.replace(/\D/g, '');
    if (clean.length >= 6) {
      setOtp(clean.slice(0, 6).split(''));
      setPhoneError(null);
      return;
    }
    const digit = clean.slice(-1);
    const next = [...otp];
    next[idx] = digit;
    setOtp(next);
    if (phoneError) setPhoneError(null);
    if (digit && idx < 5) otpRefs.current[idx + 1]?.focus();
  };

  const formattedPhone = (() => {
    const clean = (phoneInput.replace(/\D/g, '') || phone).slice(0, 10);
    return clean.length <= 5 ? clean : `${clean.slice(0, 5)} ${clean.slice(5)}`;
  })();

  return (
    <GlowBackground>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" bounces={false}>
          <AngledCollageMarquee height={335} rows={3} topOffset={-80} fadeHeight={128}>
            <View style={[styles.header, { paddingTop: Math.max(spacing.gutterMd, insets.top + 8) }]}>
              <Pressable onPress={() => navigation.goBack()} accessibilityLabel="Back to splash" style={styles.backBtn}>
                <MaterialIcons name="arrow-back" size={20} color={colors.darkOnSurface} />
              </Pressable>
              <View style={styles.pillSwitcher}>
                <Pressable onPress={() => setStep('phone')}>
                  <Text style={[styles.pillText, step === 'phone' ? styles.pillActive : styles.pillInactive]}>Phone</Text>
                </Pressable>
                <Text style={styles.pillDot}>·</Text>
                <Pressable onPress={() => setStep('otp')}>
                  <Text style={[styles.pillText, step === 'otp' ? styles.pillActive : styles.pillInactive]}>OTP</Text>
                </Pressable>
              </View>
            </View>
          </AngledCollageMarquee>

          <GlowSheet style={{
            paddingHorizontal: spacing.gutterMd, paddingTop: 24,
            paddingBottom: Math.max(spacing.gutterLg, insets.bottom + 12),
            justifyContent: 'flex-end', gap: spacing.gutterLg,
          }}>
            {step === 'phone' ? (
              <View style={styles.section}>
                <View style={styles.headingGroup}>
                  <Text style={styles.headline}>Sign in to Deaol</Text>
                  <Text style={styles.subcopy}>Enter your mobile number and we’ll send you a secure verification code.</Text>
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Mobile number</Text>
                  <View style={styles.phoneRow}>
                    <View style={styles.countryCodeBox}><Text style={styles.countryCodeText}>+91</Text></View>
                    <TextInput
                      value={phoneInput}
                      onChangeText={(val) => { setPhoneInput(val.replace(/\D/g, '').slice(0, 10)); if (phoneError) setPhoneError(null); }}
                      placeholder="98450 12345" placeholderTextColor={colors.darkOnSurfaceVariant}
                      keyboardType="number-pad" maxLength={10} style={styles.phoneInput}
                    />
                  </View>
                  {phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}
                </View>
                <Pressable onPress={() => { void handleGoToOtp(); }} disabled={busy}
                  style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}>
                  <Text style={styles.primaryBtnText}>{busy ? 'Sending OTP...' : 'Continue'}</Text>
                </Pressable>
                <Text style={styles.footerText}>Secure phone verification powered by Deaol.</Text>
              </View>
            ) : (
              <View style={[styles.section, { gap: spacing.gutterLg }]}>
                <View style={styles.headingGroup}>
                  <Text style={styles.headline}>Enter the 6-digit OTP</Text>
                  <View style={styles.otpSubtitleRow}>
                    <Text style={styles.subcopy}>Sent to +91 {formattedPhone}</Text>
                    <Pressable onPress={() => setStep('phone')}><Text style={styles.inlineLink}>Change number</Text></Pressable>
                  </View>
                </View>
                <View style={styles.otpGrid}>
                  {otp.map((digit, idx) => (
                    <TextInput key={idx}
                      ref={(el) => { otpRefs.current[idx] = el as unknown as { focus: () => void } | null; }}
                      value={digit} onChangeText={(val) => handleOtpChange(val, idx)}
                      onFocus={() => setFocusedOtpIdx(idx)} keyboardType="number-pad" maxLength={6}
                      textAlign="center" style={[styles.otpBox, focusedOtpIdx === idx && styles.otpBoxFocused]}
                    />
                  ))}
                </View>
                <View style={styles.resendRow}>
                  <Text style={styles.resendTimer}>{secondsLeft > 0 ? `Resend OTP in 00:${String(secondsLeft).padStart(2, '0')}` : 'You can request a new code'}</Text>
                  <Pressable disabled={secondsLeft > 0 || busy} onPress={() => { void handleGoToOtp(); }}>
                    <Text style={styles.inlineLink}>Resend OTP</Text>
                  </Pressable>
                </View>
                {phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}
                <Pressable onPress={() => { void handleVerifyOtp(); }} disabled={busy}
                  style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}>
                  <Text style={styles.primaryBtnText}>{busy ? 'Verifying...' : 'Verify & Continue'}</Text>
                </Pressable>
              </View>
            )}
            <View style={styles.footer}>
              <Text style={styles.footerText}>By continuing, you agree to Deaol’s Terms of Service and Privacy Policy.</Text>
            </View>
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
  pillSwitcher: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.darkSurfaceContainerLow, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radii.full, borderWidth: 1, borderColor: colors.darkOutlineVariant },
  pillText: { ...typography.labelMd },
  pillActive: { color: colors.darkOnSurface },
  pillInactive: { color: colors.darkOnSurfaceVariant },
  pillDot: { color: colors.darkOutline, fontSize: 12 },
  section: { gap: spacing.gutterMd },
  headingGroup: { gap: spacing.gutterXs },
  headline: { ...typography.headlineLg, color: colors.darkOnSurface },
  subcopy: { ...typography.bodyMd, color: colors.darkOnSurfaceVariant },
  inputGroup: { gap: spacing.gutterSm },
  label: { ...typography.labelMd, color: colors.darkOnSurface },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.gutterSm },
  countryCodeBox: { paddingHorizontal: 12, paddingVertical: 13, borderRadius: radii.lg, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant },
  countryCodeText: { ...typography.labelLg, color: colors.darkOnSurface },
  phoneInput: { flex: 1, paddingHorizontal: spacing.gutterMd, paddingVertical: 12, borderRadius: radii.lg, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant, ...typography.bodyLg, color: colors.darkOnSurface },
  errorText: { ...typography.bodySm, color: colors.darkError },
  primaryBtn: { width: '100%', paddingVertical: 14, paddingHorizontal: spacing.gutterLg, borderRadius: radii.full, backgroundColor: colors.darkOnSurface, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.9 },
  primaryBtnText: { ...typography.labelLg, color: colors.darkSurfaceContainerLowest },
  otpSubtitleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.gutterSm },
  inlineLink: { ...typography.labelMd, color: colors.darkOnSurface, textDecorationLine: 'underline' },
  otpGrid: { flexDirection: 'row', gap: spacing.gutterSm },
  otpBox: { flex: 1, height: 48, borderRadius: radii.lg, backgroundColor: colors.darkSurfaceContainerLow, borderWidth: 1, borderColor: colors.darkOutlineVariant, fontFamily: fonts.monoMedium, fontSize: 18, color: colors.darkOnSurface },
  otpBoxFocused: { borderColor: colors.darkOnSurface },
  resendRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  resendTimer: { ...typography.bodySm, color: colors.darkOnSurfaceVariant },
  footer: { paddingTop: spacing.gutterXs, alignItems: 'center' },
  footerText: { ...typography.bodySm, color: colors.darkOnSurfaceVariant, textAlign: 'center' },
});
