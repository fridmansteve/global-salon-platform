import React, { useMemo, useRef, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBackground } from '../components/GlowBackground';
import { PartnerSubHeader } from '../components/PartnerSubHeader';
import { usePartnerState } from '../context/PartnerStateContext';
import { verifyCheckinPassApi } from '../lib/partnerApi';
import { IMG_SERVICE_FACIAL } from '../data/localImages';
import type { PartnerStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<PartnerStackParamList, 'PartnerCheckin'>;

export function PartnerCheckinScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { studioId, bookings, startBookingChair } = usePartnerState();
  const [permission, requestPermission] = useCameraPermissions();

  const targetFromRoute = route.params?.bookingId
    ? bookings.find((b) => b.id === route.params?.bookingId)
    : undefined;

  const initialDigits = useMemo(() => {
    const code = targetFromRoute?.checkInOtp || '';
    const arr = code.split('').slice(0, 4);
    while (arr.length < 4) arr.push('');
    return arr;
  }, [targetFromRoute]);

  const [mode, setMode] = useState<'otp' | 'qr'>('otp');
  const [digits, setDigits] = useState<string[]>(initialDigits);
  const [qrPayloadInput, setQrPayloadInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [scannerLocked, setScannerLocked] = useState(false);
  const [verifiedMethodLabel, setVerifiedMethodLabel] = useState('Booking Matched');
  const [matchedId, setMatchedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const boxRefs = [
    useRef<{ focus: () => void } | null>(null),
    useRef<{ focus: () => void } | null>(null),
    useRef<{ focus: () => void } | null>(null),
    useRef<{ focus: () => void } | null>(null),
  ];

  const matchedBooking = useMemo(
    () => (matchedId ? bookings.find((b) => b.id === matchedId) || null : null),
    [matchedId, bookings]
  );

  const handleDigitChange = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '');
    if (clean.length >= 4) {
      setDigits(clean.slice(0, 4).split(''));
      setErrorMsg(null);
      return;
    }
    const digit = clean.slice(-1);
    setDigits((prev) => {
      const next = [...prev];
      next[idx] = digit;
      return next;
    });
    setErrorMsg(null);
    if (digit && idx < boxRefs.length - 1) {
      boxRefs[idx + 1].current?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    if (verifying) return;
    const pin = digits.join('');
    if (pin.length < 4) {
      setErrorMsg('Enter all 4 digits from the customer pass.');
      return;
    }
    const found = bookings.find(
      (b) => b.status !== 'cancelled' && b.status !== 'completed' && b.checkInOtp === pin
    );

    if (!found) {
      setMatchedId(null);
      setErrorMsg(`No active booking matches check-in OTP ${pin}.`);
      return;
    }

    setVerifying(true);
    setErrorMsg(null);
    try {
      const apiRes = await verifyCheckinPassApi({
        otp: pin,
        bookingCode: found.code.replace(/^#/, ''),
        expectedBookingCode: found.code.replace(/^#/, ''),
        expectedOtp: found.checkInOtp,
        salonId: studioId || undefined,
      });
      if (apiRes.verified) {
        setVerifiedMethodLabel('Server OTP Verified');
        setMatchedId(found.id);
      } else {
        setMatchedId(null);
        setErrorMsg(apiRes.reason || 'OTP verification failed');
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleVerifyQrPayload = async (explicitPayload?: string) => {
    if (verifying) return;
    const payload = (explicitPayload ?? qrPayloadInput).trim();
    if (!payload) {
      setErrorMsg('Point camera at customer QR code or paste the pass payload.');
      return;
    }

    setVerifying(true);
    setErrorMsg(null);
    try {
      const apiRes = await verifyCheckinPassApi({
        qrPayload: payload,
        salonId: studioId || undefined,
      });
      if (apiRes.verified) {
        const match = bookings.find(
          (b) =>
            b.status !== 'cancelled' &&
            (b.code.replace(/^#/, '').toUpperCase() ===
              String(apiRes.bookingCode || '').toUpperCase() ||
              (apiRes.otp && b.checkInOtp === apiRes.otp))
        );
        if (!match) {
          setMatchedId(null);
          setErrorMsg(
            `QR signature valid (${apiRes.bookingCode}), but no matching active booking found for this studio.`
          );
          return;
        }
        setVerifiedMethodLabel('Signed QR Verified');
        setMatchedId(match.id);
        return;
      }

      setMatchedId(null);
      setErrorMsg(apiRes.reason || 'Invalid or expired Kora QR pass.');
    } finally {
      setVerifying(false);
    }
  };

  const handleStartSession = () => {
    if (!matchedBooking) return;
    startBookingChair(matchedBooking.id);
    navigation.navigate('PartnerBookings');
  };

  return (
    <GlowBackground variant="home">
      <PartnerSubHeader
        title="Customer Check-In"
        subtitle="Verify Booking OTP or QR"
        onBack={() => navigation.goBack()}
      >
        <View style={styles.modeSwitch}>
          <Pressable
            onPress={() => {
              setMode('otp');
              setScannerLocked(false);
              setErrorMsg(null);
            }}
            style={[styles.modeBtn, mode === 'otp' && styles.modeBtnActive]}
          >
            <Text style={[styles.modeText, mode === 'otp' && styles.modeTextActive]}>
              Enter 4-Digit OTP
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setMode('qr');
              setScannerLocked(false);
              setErrorMsg(null);
            }}
            style={[styles.modeBtn, mode === 'qr' && styles.modeBtnActive]}
          >
            <Text style={[styles.modeText, mode === 'qr' && styles.modeTextActive]}>
              Scan Customer QR
            </Text>
          </Pressable>
        </View>
      </PartnerSubHeader>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 48 + insets.bottom },
        ]}
      >
        {mode === 'otp' ? (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Ask Customer for 4-Digit PIN</Text>
              <Text style={styles.cardSub}>
                Shown on the customer&apos;s Kora Booking Pass screen.
              </Text>
            </View>

            <View style={styles.pinGrid}>
              {digits.map((digit, idx) => (
                <TextInput
                  key={idx}
                  ref={(el: unknown) => {
                    boxRefs[idx].current = el as { focus: () => void } | null;
                  }}
                  value={digit}
                  onChangeText={(txt: string) => handleDigitChange(idx, txt)}
                  keyboardType="number-pad"
                  maxLength={4}
                  selectTextOnFocus
                  style={[styles.pinBox, idx === 0 && styles.pinBoxHighlight]}
                />
              ))}
            </View>

            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

            <Pressable
              onPress={() => {
                void handleVerifyOtp();
              }}
              disabled={verifying}
              style={styles.primaryBtn}
            >
              <Text style={styles.primaryBtnText}>
                {verifying ? 'Verifying...' : 'Verify Check-In OTP'}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.qrCard}>
            {Platform.OS !== 'web' && permission?.granted ? (
              <View style={styles.cameraBox}>
                <CameraView
                  style={styles.cameraPreview}
                  facing="back"
                  barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                  onBarcodeScanned={
                    scannerLocked
                      ? undefined
                      : (res) => {
                          if (!res?.data) return;
                          setScannerLocked(true);
                          setQrPayloadInput(res.data);
                          void handleVerifyQrPayload(res.data);
                        }
                  }
                />
                {scannerLocked ? (
                  <Pressable
                    onPress={() => setScannerLocked(false)}
                    style={styles.rescanPill}
                  >
                    <Text style={styles.rescanText}>Tap to Scan Again</Text>
                  </Pressable>
                ) : null}
              </View>
            ) : (
              <View style={styles.qrFrame}>
                <MaterialIcons name="qr-code-scanner" size={64} color={colors.darkPrimary} />
                <Text style={styles.qrHint}>
                  {Platform.OS === 'web'
                    ? 'Paste the signed KORA:CHK:v1 pass string below or switch to OTP tab.'
                    : 'Allow camera access to scan the customer Kora QR pass.'}
                </Text>
                {Platform.OS !== 'web' ? (
                  <Pressable
                    onPress={() => {
                      void requestPermission();
                    }}
                    style={styles.permBtn}
                  >
                    <Text style={styles.permBtnText}>Enable Camera Scanner</Text>
                  </Pressable>
                ) : null}
              </View>
            )}

            <TextInput
              value={qrPayloadInput}
              onChangeText={(txt: string) => {
                setQrPayloadInput(txt);
                setErrorMsg(null);
              }}
              placeholder="KORA:CHK:v1:KRA-849201:4829:..."
              placeholderTextColor={colors.darkOutline}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.qrInput}
            />

            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

            <Pressable
              onPress={() => {
                void handleVerifyQrPayload();
              }}
              disabled={verifying}
              style={styles.primaryBtn}
            >
              <Text style={styles.primaryBtnText}>
                {verifying ? 'Verifying Signed QR...' : 'Verify Signed QR Pass'}
              </Text>
            </Pressable>
          </View>
        )}

        {matchedBooking ? (
          <View style={styles.resultCard}>
            <View style={styles.resultTop}>
              <View style={styles.verifiedPill}>
                <MaterialIcons name="verified" size={14} color={colors.darkTertiary} />
                <Text style={styles.verifiedPillText}>{verifiedMethodLabel}</Text>
              </View>
              <Text style={styles.bookingCode}>{matchedBooking.code}</Text>
            </View>

            <View style={styles.resultBody}>
              <Image
                source={matchedBooking.avatar || IMG_SERVICE_FACIAL}
                style={styles.customerImg}
              />
              <View style={styles.customerCol}>
                <Text style={styles.customerName} numberOfLines={1}>
                  {matchedBooking.customerName}
                </Text>
                <Text style={styles.serviceLine} numberOfLines={1}>
                  {matchedBooking.service} · Stylist {matchedBooking.stylist} ·{' '}
                  {matchedBooking.durationMins} mins
                </Text>
                <Text style={styles.paidLine}>
                  ₹{matchedBooking.price.toLocaleString('en-IN')} ·{' '}
                  {matchedBooking.paymentStatus}
                </Text>
              </View>
            </View>

            <Pressable onPress={handleStartSession} style={styles.startBtn}>
              <Text style={styles.startBtnText}>Start Service Now</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  modeSwitch: {
    flexDirection: 'row',
    gap: 6,
    padding: 4,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: colors.darkOnSurface,
  },
  modeText: {
    ...typography.labelSm,
    color: colors.darkOnSurfaceVariant,
  },
  modeTextActive: {
    color: colors.darkSurfaceContainerLowest,
  },
  scrollContent: {
    paddingHorizontal: spacing.gutterMd,
    paddingTop: spacing.gutterMd,
    gap: spacing.gutterLg,
  },
  card: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 16,
  },
  cardHeader: {
    gap: 4,
  },
  cardTitle: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  cardSub: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  pinGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  pinBox: {
    flex: 1,
    height: 56,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    textAlign: 'center',
    fontFamily: fonts.monoMedium,
    fontSize: 22,
    color: colors.darkOnSurface,
  },
  pinBoxHighlight: {
    borderColor: colors.darkOnSurface,
  },
  errorText: {
    ...typography.bodySm,
    color: colors.darkError,
  },
  primaryBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
  },
  primaryBtnText: {
    ...typography.labelLg,
    color: colors.darkSurfaceContainerLowest,
  },
  qrCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    gap: 14,
  },
  cameraBox: {
    width: '100%',
    maxWidth: 280,
    aspectRatio: 1,
    borderRadius: radii.default,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.darkPrimary,
    position: 'relative',
  },
  cameraPreview: {
    flex: 1,
  },
  rescanPill: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.md,
    backgroundColor: 'rgba(18, 15, 14, 0.88)',
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  rescanText: {
    ...typography.labelSm,
    color: colors.darkTertiary,
  },
  qrFrame: {
    width: '100%',
    maxWidth: 260,
    aspectRatio: 1,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(228, 153, 125, 0.50)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 16,
  },
  qrHint: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    textAlign: 'center',
  },
  permBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  permBtnText: {
    ...typography.labelSm,
    color: colors.darkSurfaceContainerLowest,
  },
  qrInput: {
    width: '100%',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    ...typography.monoMd,
    color: colors.darkOnSurface,
  },
  resultCard: {
    padding: spacing.gutterMd,
    borderRadius: radii.default,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.40)',
    gap: 12,
  },
  resultTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(140, 211, 204, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(140, 211, 204, 0.30)',
  },
  verifiedPillText: {
    ...typography.labelSm,
    color: colors.darkTertiary,
  },
  bookingCode: {
    ...typography.monoMd,
    color: colors.darkOnSurfaceVariant,
  },
  resultBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  customerImg: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  customerCol: {
    flex: 1,
    minWidth: 0,
  },
  customerName: {
    ...typography.titleMd,
    color: colors.darkOnSurface,
  },
  serviceLine: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
  },
  paidLine: {
    ...typography.monoMd,
    color: colors.darkTertiary,
    marginTop: 2,
  },
  startBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: radii.md,
    backgroundColor: colors.darkTertiary,
    alignItems: 'center',
  },
  startBtnText: {
    ...typography.labelMd,
    color: colors.darkSurfaceContainerLowest,
  },
});
