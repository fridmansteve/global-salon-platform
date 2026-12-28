import React, { useEffect, useRef, useState } from 'react';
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
import { GlowBackground } from '../components/GlowBackground';
import { GlowSheet } from '../components/GlowSheet';
import { MarqueeCollageHeader } from '../components/MarqueeCollageHeader';
import { GoogleLogo, XLogo } from '../components/SocialIcons';
import { usePartnerState } from '../context/PartnerStateContext';
import {
  signInPartnerWithGoogle,
  signInPartnerWithTwitter,
} from '../lib/firebase';
import { sendPartnerOtpApi, verifyPartnerOtpApi } from '../lib/partnerApi';
import type { PartnerStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<PartnerStackParamList, 'PartnerLogin'>;

export function PartnerLoginScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    authReady,
    authSession,
    approvalState,
    pendingKycMeta,
    completePartnerAuth,
    refreshPartnerStudio,
    signOutPartner,
    phone,
    setPhone,
    ownerEmail,
    setOwnerEmail,
  } = usePartnerState();

  const [step, setStep] = useState<'phone' | 'otp' | 'email'>('phone');
  const [phoneInput, setPhoneInput] = useState(phone);
  const [emailInput, setEmailInput] = useState(ownerEmail);
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [challengeToken, setChallengeToken] = useState('');
  const [sandboxOtp, setSandboxOtp] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [focusedIdx, setFocusedIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const otpRefs = useRef<Array<{ focus: () => void } | null>>([]);

  useEffect(() => {
    if (authReady && authSession && approvalState === 'approved') {
      navigation.replace('PartnerHome');
    }
  }, [authReady, authSession, approvalState, navigation]);

  useEffect(() => {
    if (step !== 'otp' || secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [step, secondsLeft]);

  const handleSendMobileOtp = async () => {
    const clean = phoneInput.replace(/\D/g, '').slice(-10);
    if (!/^[6-9][0-9]{9}$/.test(clean)) {
      setErrorMsg('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setPhone(clean);
    const res = await sendPartnerOtpApi('phone', clean);
    setBusy(false);
    if (!res.ok || !res.challengeToken) {
      setErrorMsg(res.error || 'Could not send OTP right now.');
      return;
    }
    setChallengeToken(res.challengeToken);
    setSandboxOtp(res.sandboxOtp || null);
    setOtp(res.sandboxOtp ? res.sandboxOtp.split('').slice(0, 6) : ['', '', '', '', '', '']);
    setSecondsLeft(30);
    setStep('otp');
  };

  const handleOtpChange = (text: string, idx: number) => {
    const digitsOnly = text.replace(/\D/g, '');
    if (digitsOnly.length >= 6) {
      setOtp(digitsOnly.slice(0, 6).split(''));
      setErrorMsg(null);
      return;
    }
    const digit = digitsOnly.slice(-1);
    const next = [...otp];
    next[idx] = digit;
    setOtp(next);
    if (errorMsg) setErrorMsg(null);
    if (digit && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleVerifyMobileOtp = async () => {
    const code = otp.join('');
    if (code.length !== 6) {
      setErrorMsg('Enter all 6 OTP digits.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    const res = await verifyPartnerOtpApi({
      channel: 'phone',
      destination: phoneInput.replace(/\D/g, '').slice(-10),
      otp: code,
      challengeToken,
    });
    if (!res.verified || !res.sessionToken) {
      setBusy(false);
      setErrorMsg(res.error || 'OTP verification failed.');
      return;
    }
    const resolved = await completePartnerAuth({
      provider: 'phone',
      phone: phoneInput.replace(/\D/g, '').slice(-10),
      sessionToken: res.sessionToken,
      expiresAt: res.expiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    });
    setBusy(false);
    if (resolved.state === 'approved') {
      navigation.replace('PartnerHome');
    }
  };

  const handleSendEmailOtp = () => {
    const clean = emailInput.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setErrorMsg('Enter a valid owner email address.');
      return;
    }
    setErrorMsg(null);
    setOwnerEmail(clean);
    navigation.navigate('PartnerEmailOtp');
  };

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const session = await signInPartnerWithGoogle();
      const resolved = await completePartnerAuth(session);
      if (resolved.state === 'approved') {
        navigation.replace('PartnerHome');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleTwitterSignIn = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const session = await signInPartnerWithTwitter();
      const resolved = await completePartnerAuth(session);
      if (resolved.state === 'approved') {
        navigation.replace('PartnerHome');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Twitter / X sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  const formattedPhone = (() => {
    const clean = (phoneInput.replace(/\D/g, '') || phone).slice(0, 10);
    if (clean.length <= 5) return clean;
    return `${clean.slice(0, 5)} ${clean.slice(5)}`;
  })();

  if (!authReady) {
    return (
      <GlowBackground>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.darkPrimary} />
          <Text style={styles.loadingText}>Restoring partner session...</Text>
        </View>
      </GlowBackground>
    );
  }

  const showGate =
    authSession &&
    (approvalState === 'pending' ||
      approvalState === 'rejected' ||
      approvalState === 'not_found' ||
      approvalState === 'checking');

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
          <MarqueeCollageHeader height={240}>
            <View
              style={[
                styles.header,
                { paddingTop: Math.max(spacing.gutterMd, insets.top + 8) },
              ]}
            >
              <View style={styles.pillSwitcher}>
                <Pressable onPress={() => { setStep('phone'); setErrorMsg(null); }}>
                  <Text
                    style={[
                      styles.pillText,
                      step === 'phone' ? styles.pillActive : styles.pillInactive,
                    ]}
                  >
                    Phone
                  </Text>
                </Pressable>
                <Text style={styles.pillDot}>·</Text>
                <Pressable onPress={() => { setStep('email'); setErrorMsg(null); }}>
                  <Text
                    style={[
                      styles.pillText,
                      step === 'email' ? styles.pillActive : styles.pillInactive,
                    ]}
                  >
                    Email
                  </Text>
                </Pressable>
              </View>
            </View>
          </MarqueeCollageHeader>

          <GlowSheet
            style={{
              paddingHorizontal: spacing.gutterMd,
              paddingTop: 24,
              paddingBottom: Math.max(spacing.gutterLg, insets.bottom + 14),
              justifyContent: 'flex-end',
              gap: spacing.gutterLg,
            }}
          >
            {showGate ? (
              <View style={styles.section}>
                <View style={styles.headingGroup}>
                  <View
                    style={
                      approvalState === 'rejected' ? styles.badgeError : styles.badgeTeal
                    }
                  >
                    <Text
                      style={
                        approvalState === 'rejected'
                          ? styles.badgeErrorText
                          : styles.badgeTealText
                      }
                    >
                      {approvalState === 'checking'
                        ? 'Syncing Studio Status'
                        : approvalState === 'pending'
                        ? 'KYC Pending Review'
                        : approvalState === 'rejected'
                        ? 'Application Declined'
                        : 'No Linked Studio Found'}
                    </Text>
                  </View>
                  <Text style={styles.headline}>
                    {approvalState === 'checking'
                      ? 'Checking your studio...'
                      : approvalState === 'pending'
                      ? `${pendingKycMeta?.salonName || 'Your studio'} is under review`
                      : approvalState === 'rejected'
                      ? 'Verification needs attention'
                      : 'Link your approved account'}
                  </Text>
                  <Text style={styles.subcopy}>
                    {approvalState === 'pending'
                      ? `Application ${pendingKycMeta?.applicationCode || ''} is awaiting Kora Corporate Admin approval. Once approved, this screen unlocks automatically.`
                      : approvalState === 'rejected'
                      ? 'Please contact partner support or submit updated salon KYC from the Kora Customer app.'
                      : 'Sign in with the exact same phone number, email, Google, or X account used to submit partner onboarding in the Kora app.'}
                  </Text>
                </View>

                <View style={styles.noticeBox}>
                  <MaterialIcons name="account-circle" size={18} color={colors.darkTertiary} />
                  <Text style={styles.noticeText}>
                    Signed in as {authSession.email || (authSession.phone ? `+91 ${authSession.phone}` : 'Partner User')}
                  </Text>
                </View>

                <Pressable
                  onPress={() => {
                    void refreshPartnerStudio();
                  }}
                  style={styles.primaryBtn}
                >
                  <Text style={styles.primaryBtnText}>Check Approval Status</Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    void signOutPartner();
                  }}
                  style={styles.secondaryBtn}
                >
                  <Text style={styles.secondaryBtnText}>Switch Account</Text>
                </Pressable>
              </View>
            ) : step === 'phone' ? (
              <View style={styles.section}>
                <View style={styles.headingGroup}>
                  <View style={styles.badgePrimary}>
                    <Text style={styles.badgePrimaryText}>Kora Partner App</Text>
                  </View>
                  <Text style={styles.headline}>Sign in to your studio</Text>
                  <Text style={styles.subcopy}>
                    Use the same mobile, email, Google, or X account you registered during partner onboarding.
                  </Text>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Partner mobile number</Text>
                  <View style={styles.phoneRow}>
                    <View style={styles.countryCodeBox}>
                      <Text style={styles.countryCodeText}>+91</Text>
                    </View>
                    <TextInput
                      value={phoneInput}
                      onChangeText={(val: string) => {
                        setPhoneInput(val.replace(/\D/g, '').slice(0, 10));
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="98450 12345"
                      placeholderTextColor={colors.darkOnSurfaceVariant}
                      keyboardType="number-pad"
                      maxLength={10}
                      style={styles.phoneInput}
                    />
                  </View>
                  {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
                </View>

                <Pressable
                  onPress={() => {
                    void handleSendMobileOtp();
                  }}
                  disabled={busy}
                  style={({ pressed }: { pressed: boolean }) => [
                    styles.primaryBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.primaryBtnText}>
                    {busy ? 'Sending OTP...' : 'Continue with OTP'}
                  </Text>
                </Pressable>

                <View style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerLabel}>or continue with</Text>
                  <View style={styles.dividerLine} />
                </View>

                <View style={styles.socialGrid}>
                  <Pressable
                    onPress={() => {
                      void handleGoogleSignIn();
                    }}
                    disabled={busy}
                    style={({ pressed }: { pressed: boolean }) => [
                      styles.socialBtn,
                      pressed && styles.socialPressed,
                    ]}
                  >
                    <GoogleLogo size={16} />
                    <Text style={styles.socialBtnText}>Google</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      void handleTwitterSignIn();
                    }}
                    disabled={busy}
                    style={({ pressed }: { pressed: boolean }) => [
                      styles.socialBtn,
                      pressed && styles.socialPressed,
                    ]}
                  >
                    <XLogo size={16} />
                    <Text style={styles.socialBtnText}>Twitter / X</Text>
                  </Pressable>
                </View>

                <Pressable
                  onPress={() => {
                    setStep('email');
                    setErrorMsg(null);
                  }}
                  style={styles.emailAltBtn}
                >
                  <MaterialIcons name="mail-outline" size={16} color={colors.darkTertiary} />
                  <Text style={styles.emailAltText}>Sign in with Owner Email OTP</Text>
                </Pressable>
              </View>
            ) : step === 'otp' ? (
              <View style={[styles.section, { gap: spacing.gutterLg }]}>
                <View style={styles.headingGroup}>
                  <View style={styles.badgePrimary}>
                    <Text style={styles.badgePrimaryText}>Mobile OTP Verification</Text>
                  </View>
                  <Text style={styles.headline}>Enter the 6-digit OTP</Text>
                  <View style={styles.otpSubtitleRow}>
                    <Text style={styles.subcopy}>Sent to +91 {formattedPhone}</Text>
                    <Pressable onPress={() => setStep('phone')}>
                      <Text style={styles.inlineLink}>Change number</Text>
                    </Pressable>
                  </View>
                </View>

                {sandboxOtp ? (
                  <View style={styles.sandboxChip}>
                    <MaterialIcons name="bolt" size={15} color={colors.darkTertiary} />
                    <Text style={styles.sandboxChipText}>
                      Sandbox OTP code: <Text style={styles.sandboxCode}>{sandboxOtp}</Text>
                    </Text>
                  </View>
                ) : null}

                <View style={styles.otpGrid}>
                  {otp.map((digit, idx) => (
                    <TextInput
                      key={idx}
                      ref={(el: unknown) => {
                        otpRefs.current[idx] = el as { focus: () => void } | null;
                      }}
                      value={digit}
                      onChangeText={(val: string) => handleOtpChange(val, idx)}
                      onFocus={() => setFocusedIdx(idx)}
                      keyboardType="number-pad"
                      maxLength={6}
                      textAlign="center"
                      style={[styles.otpBox, focusedIdx === idx && styles.otpBoxFocused]}
                    />
                  ))}
                </View>

                <View style={styles.resendRow}>
                  <Text style={styles.resendTimer}>
                    {secondsLeft > 0
                      ? `Resend OTP in 00:${String(secondsLeft).padStart(2, '0')}`
                      : 'Ready to resend OTP'}
                  </Text>
                  <Pressable
                    disabled={secondsLeft > 0 || busy}
                    onPress={() => {
                      void handleSendMobileOtp();
                    }}
                  >
                    <Text style={styles.inlineLink}>Resend OTP</Text>
                  </Pressable>
                </View>

                {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

                <Pressable
                  onPress={() => {
                    void handleVerifyMobileOtp();
                  }}
                  disabled={busy}
                  style={({ pressed }: { pressed: boolean }) => [
                    styles.primaryBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.primaryBtnText}>
                    {busy ? 'Verifying...' : 'Verify OTP & Open Studio'}
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.section}>
                <View style={styles.headingGroup}>
                  <View style={styles.badgeTeal}>
                    <Text style={styles.badgeTealText}>Owner Email Sign-In</Text>
                  </View>
                  <Text style={styles.headline}>Enter owner email</Text>
                  <Text style={styles.subcopy}>
                    We&apos;ll send a 6-digit verification OTP to your salon&apos;s registered email address.
                  </Text>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Owner email address</Text>
                  <TextInput
                    value={emailInput}
                    onChangeText={(v: string) => {
                      setEmailInput(v);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="owner@yoursalon.in"
                    placeholderTextColor={colors.darkOnSurfaceVariant}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={styles.emailInput}
                  />
                  {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
                </View>

                <Pressable
                  onPress={handleSendEmailOtp}
                  style={({ pressed }: { pressed: boolean }) => [
                    styles.primaryBtnRow,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.primaryBtnText}>Send Email OTP</Text>
                  <MaterialIcons
                    name="arrow-forward"
                    size={18}
                    color={colors.darkSurfaceContainerLowest}
                  />
                </Pressable>
              </View>
            )}

            <View style={styles.footer}>
              <Text style={styles.footerText}>
                Session stays signed in for 30 days · Synced with Kora Cloud
              </Text>
            </View>
          </GlowSheet>
        </ScrollView>
      </KeyboardAvoidingView>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    ...typography.bodyMd,
    color: colors.darkOnSurfaceVariant,
  },
  scrollContent: { flexGrow: 1, justifyContent: 'space-between' },
  header: {
    position: 'relative',
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.gutterMd,
  },
  pillSwitcher: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.darkSurfaceContainerLow,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  pillText: { ...typography.labelMd },
  pillActive: { color: colors.darkOnSurface },
  pillInactive: { color: colors.darkOnSurfaceVariant },
  pillDot: { color: colors.darkOutline, fontSize: 12 },
  section: { gap: spacing.gutterMd },
  headingGroup: { gap: spacing.gutterXs },
  badgePrimary: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(228, 153, 125, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(228, 153, 125, 0.30)',
    marginBottom: 2,
  },
  badgePrimaryText: { ...typography.labelSm, color: colors.darkPrimary },
  badgeTeal: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.30)',
    marginBottom: 2,
  },
  badgeTealText: { ...typography.labelSm, color: colors.darkTertiary },
  badgeError: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(255, 180, 171, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 180, 171, 0.35)',
    marginBottom: 2,
  },
  badgeErrorText: { ...typography.labelSm, color: colors.darkError },
  headline: { ...typography.headlineLg, color: colors.darkOnSurface },
  subcopy: { ...typography.bodyMd, color: colors.darkOnSurfaceVariant },
  inputGroup: { gap: spacing.gutterSm },
  label: { ...typography.labelMd, color: colors.darkOnSurface },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.gutterSm },
  countryCodeBox: {
    paddingHorizontal: 12,
    paddingVertical: 13,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  countryCodeText: { ...typography.labelLg, color: colors.darkOnSurface },
  phoneInput: {
    flex: 1,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodyLg,
    color: colors.darkOnSurface,
  },
  emailInput: {
    width: '100%',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.bodyLg,
    color: colors.darkOnSurface,
  },
  errorText: { ...typography.bodySm, color: colors.darkError },
  primaryBtn: {
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: spacing.gutterLg,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
  },
  secondaryBtnText: { ...typography.labelMd, color: colors.darkOnSurfaceVariant },
  primaryBtnRow: {
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: spacing.gutterLg,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  pressed: { opacity: 0.9 },
  primaryBtnText: { ...typography.labelLg, color: colors.darkSurfaceContainerLowest },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 2 },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.darkOutlineVariant },
  dividerLabel: { ...typography.labelSm, color: colors.darkOnSurfaceVariant },
  socialGrid: { flexDirection: 'row', gap: spacing.gutterSm },
  socialBtn: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  socialPressed: { backgroundColor: colors.darkSurfaceContainer },
  socialBtnText: { ...typography.labelMd, color: colors.darkOnSurface },
  emailAltBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  emailAltText: { ...typography.labelMd, color: colors.darkTertiary },
  noticeBox: {
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  noticeText: { flex: 1, ...typography.bodySm, color: colors.darkOnSurfaceVariant },
  sandboxChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: 'rgba(140, 211, 204, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  sandboxChipText: { ...typography.bodySm, color: colors.darkTertiary },
  sandboxCode: { fontFamily: fonts.monoMedium, color: colors.darkOnSurface },
  otpSubtitleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.gutterSm },
  inlineLink: { ...typography.labelMd, color: colors.darkOnSurface, textDecorationLine: 'underline' },
  otpGrid: { flexDirection: 'row', gap: spacing.gutterSm },
  otpBox: {
    flex: 1,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    fontFamily: fonts.monoMedium,
    fontSize: 18,
    color: colors.darkOnSurface,
  },
  otpBoxFocused: { borderColor: colors.darkOnSurface },
  resendRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  resendTimer: { ...typography.bodySm, color: colors.darkOnSurfaceVariant },
  footer: { paddingTop: spacing.gutterXs, alignItems: 'center' },
  footerText: { ...typography.bodySm, color: colors.darkOnSurfaceVariant, textAlign: 'center' },
});
