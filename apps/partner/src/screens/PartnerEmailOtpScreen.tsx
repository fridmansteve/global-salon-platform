import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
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
import { usePartnerState } from '../context/PartnerStateContext';
import { sendPartnerOtpApi, verifyPartnerOtpApi } from '../lib/partnerApi';
import type { PartnerStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<PartnerStackParamList, 'PartnerEmailOtp'>;

export function PartnerEmailOtpScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { ownerEmail, completePartnerAuth } = usePartnerState();

  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [challengeToken, setChallengeToken] = useState('');
  const [sandboxOtp, setSandboxOtp] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [focusedIdx, setFocusedIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const otpRefs = useRef<Array<{ focus: () => void } | null>>([]);

  const requestCode = useCallback(async () => {
    if (!ownerEmail) return;
    setSending(true);
    setErrorMsg(null);
    const res = await sendPartnerOtpApi('email', ownerEmail);
    setSending(false);
    if (!res.ok || !res.challengeToken) {
      setErrorMsg(res.error || 'Could not send email OTP.');
      return;
    }
    setChallengeToken(res.challengeToken);
    setSandboxOtp(res.sandboxOtp || null);
    setOtp(res.sandboxOtp ? res.sandboxOtp.split('').slice(0, 6) : ['', '', '', '', '', '']);
    setSecondsLeft(30);
  }, [ownerEmail]);

  useEffect(() => {
    void requestCode();
  }, [requestCode]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  const handleOtpChange = (text: string, idx: number) => {
    const clean = text.replace(/\D/g, '');
    if (clean.length >= 6) {
      setOtp(clean.slice(0, 6).split(''));
      setErrorMsg(null);
      return;
    }
    const digit = clean.slice(-1);
    const next = [...otp];
    next[idx] = digit;
    setOtp(next);
    if (errorMsg) setErrorMsg(null);
    if (digit && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleVerifyEmailOtp = async () => {
    const code = otp.join('');
    if (code.length !== 6) {
      setErrorMsg('Enter all 6 digits from your owner email OTP.');
      return;
    }
    setVerifying(true);
    setErrorMsg(null);
    const res = await verifyPartnerOtpApi({
      channel: 'email',
      destination: ownerEmail,
      otp: code,
      challengeToken,
    });
    if (!res.verified || !res.sessionToken) {
      setVerifying(false);
      setErrorMsg(res.error || 'Email OTP verification failed.');
      return;
    }
    const resolved = await completePartnerAuth({
      provider: 'email',
      email: ownerEmail.trim().toLowerCase(),
      sessionToken: res.sessionToken,
      expiresAt: res.expiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    });
    setVerifying(false);
    if (resolved.state === 'approved') {
      navigation.replace('PartnerHome');
    } else {
      navigation.goBack();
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
          <MarqueeCollageHeader height={260}>
            <View
              style={[
                styles.header,
                { paddingTop: Math.max(spacing.gutterMd, insets.top + 8) },
              ]}
            >
              <Pressable
                onPress={() => navigation.goBack()}
                accessibilityLabel="Back to login"
                style={styles.backBtn}
              >
                <MaterialIcons name="arrow-back" size={20} color={colors.darkOnSurface} />
              </Pressable>

              <View style={styles.pillBadge}>
                <Text style={styles.pillText}>Email OTP</Text>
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
            <View style={styles.section}>
              <View style={styles.headingGroup}>
                <View style={styles.badgeTeal}>
                  <Text style={styles.badgeTealText}>Owner Verification</Text>
                </View>
                <Text style={styles.headline}>Enter email 6-digit OTP</Text>
                <View style={styles.subRow}>
                  <Text style={styles.subcopy}>
                    {sending ? 'Sending code to ' : 'Sent to '}
                    <Text style={styles.emailHighlight}>{ownerEmail}</Text>
                  </Text>
                  <Pressable onPress={() => navigation.goBack()}>
                    <Text style={styles.changeEmailLink}>Change email</Text>
                  </Pressable>
                </View>
              </View>

              {sandboxOtp ? (
                <View style={styles.sandboxChip}>
                  <MaterialIcons name="bolt" size={15} color={colors.darkTertiary} />
                  <Text style={styles.sandboxChipText}>
                    Sandbox Email OTP: <Text style={styles.sandboxCode}>{sandboxOtp}</Text>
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
                    ? `Resend code in 00:${String(secondsLeft).padStart(2, '0')}`
                    : 'You can request a new code'}
                </Text>
                <Pressable
                  disabled={secondsLeft > 0 || sending}
                  onPress={() => {
                    void requestCode();
                  }}
                >
                  <Text style={styles.resendLink}>Resend Email OTP</Text>
                </Pressable>
              </View>

              {errorMsg ? (
                <Text style={{ ...typography.bodySm, color: colors.darkError }}>
                  {errorMsg}
                </Text>
              ) : null}

              <Pressable
                onPress={() => {
                  void handleVerifyEmailOtp();
                }}
                disabled={verifying || sending}
                style={({ pressed }: { pressed: boolean }) => [
                  styles.primaryBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryBtnText}>
                  {verifying ? 'Verifying...' : 'Verify & Open Partner Home'}
                </Text>
                <MaterialIcons
                  name="arrow-forward"
                  size={18}
                  color={colors.darkSurfaceContainerLowest}
                />
              </Pressable>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>
                Verified sessions remain signed in for 30 days on this device.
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
  scrollContent: { flexGrow: 1, justifyContent: 'space-between' },
  header: {
    position: 'relative',
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.gutterMd,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillBadge: {
    backgroundColor: colors.darkSurfaceContainerLow,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  pillText: { ...typography.labelMd, color: colors.darkOnSurfaceVariant },
  section: { gap: spacing.gutterLg },
  headingGroup: { gap: spacing.gutterXs },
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
  headline: { ...typography.headlineLg, color: colors.darkOnSurface },
  subRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.gutterSm },
  subcopy: { ...typography.bodyMd, color: colors.darkOnSurfaceVariant },
  emailHighlight: { color: colors.darkOnSurface, fontFamily: fonts.medium },
  changeEmailLink: { ...typography.labelMd, color: colors.darkPrimary, textDecorationLine: 'underline' },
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
  otpBoxFocused: { borderColor: colors.darkTertiary },
  resendRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  resendTimer: { ...typography.bodySm, color: colors.darkOnSurfaceVariant },
  resendLink: { ...typography.labelMd, color: colors.darkOnSurface, textDecorationLine: 'underline' },
  primaryBtn: {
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
  footer: { paddingTop: spacing.gutterXs, alignItems: 'center' },
  footerText: { ...typography.bodySm, color: colors.darkOnSurfaceVariant, textAlign: 'center' },
});
