import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomNavDock, type DockTab } from '../components/BottomNavDock';
import { GlowBackground } from '../components/GlowBackground';
import { RealQrCode } from '../components/RealQrCode';
import { useAppState } from '../context/AppStateContext';
import { formatINR } from '../data/bookingData';
import {
  ANANYA_AVATAR_URI,
  ATELIER_IMG_URI,
  BESPOKE_IMG_URI,
  MEERA_AVATAR_URI,
  TATTVA_IMG_URI,
  VEDA_IMG_URI,
} from '../data/accountData';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Bookings'>;
type BookingTab = 'ongoing' | 'cancelled' | 'completed';

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function LiveDot({ size = 6 }: { size?: number }) {
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        borderRadius: radii.full,
        backgroundColor: colors.darkTertiary,
        opacity,
      }}
    />
  );
}

function LiveServiceTimer({
  startLabel,
  endLabel,
  remainingSec,
  totalSec,
  onPress,
}: {
  startLabel: string;
  endLabel: string;
  remainingSec: number;
  totalSec: number;
  onPress: () => void;
}) {
  const pct = Math.min(100, Math.max(8, ((totalSec - remainingSec) / totalSec) * 100));
  return (
    <Pressable onPress={onPress} style={styles.timerBox}>
      <View style={styles.timerEdge}>
        <Text style={styles.timerEdgeTitle}>Started</Text>
        <Text style={styles.timerEdgeMono}>{startLabel}</Text>
      </View>

      <View style={styles.timerMid}>
        <View style={styles.timerLiveRow}>
          <LiveDot size={6} />
          <Text style={styles.timerCountdown}>{formatTimer(remainingSec)}</Text>
        </View>
        <View style={styles.timerTrackRow}>
          <View style={styles.timerTrack}>
            <View style={[styles.timerFill, { width: `${pct}%` }]} />
          </View>
          <MaterialIcons name="chevron-right" size={14} color={colors.darkOnSurface} />
        </View>
      </View>

      <View style={[styles.timerEdge, { alignItems: 'flex-end' }]}>
        <Text style={styles.timerEdgeTitle}>Finish</Text>
        <Text style={styles.timerEdgeMono}>{endLabel}</Text>
      </View>
    </Pressable>
  );
}

export function BookingsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { booking, bookingTotalPayable } = useAppState();
  const [tab, setTab] = useState<BookingTab>('ongoing');
  const [qrOpen, setQrOpen] = useState(false);
  const [booking1Started, setBooking1Started] = useState(false);
  const [timer1Sec, setTimer1Sec] = useState(75 * 60 - 1);
  const [timer2Sec, setTimer2Sec] = useState(50 * 60 - 1);

  useEffect(() => {
    const id = setInterval(() => {
      setTimer2Sec((prev) => (prev > 0 ? prev - 1 : 50 * 60 - 1));
      if (booking1Started) {
        setTimer1Sec((prev) => (prev > 0 ? prev - 1 : 75 * 60 - 1));
      }
    }, 1000);
    return () => clearInterval(id);
  }, [booking1Started]);

  const handleTab = (next: DockTab) => {
    if (next === 'Bookings') return;
    navigation.navigate(next);
  };

  const openMaps = (query: string) => {
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`).catch(() => {});
  };

  return (
    <GlowBackground variant="home">
      <View style={styles.root}>
        {/* Sticky Header */}
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(spacing.gutterLg, insets.top + 8) },
          ]}
        >
          <Text style={styles.title}>Bookings</Text>

          <View style={styles.segmented}>
            {(['ongoing', 'cancelled', 'completed'] as const).map((t) => {
              const active = tab === t;
              const label =
                t === 'ongoing' ? 'Ongoing' : t === 'cancelled' ? 'Cancelled' : 'Completed';
              return (
                <Pressable
                  key={t}
                  onPress={() => setTab(t)}
                  style={[styles.segBtn, active && styles.segBtnActive]}
                >
                  <Text style={[styles.segText, active && styles.segTextActive]}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: 112 + Math.max(0, insets.bottom) },
          ]}
        >
          {/* ONGOING TAB */}
          {tab === 'ongoing' && (
            <View style={styles.listGapLg}>
              {/* Booking 1: Atelier Hair Studio */}
              <View style={styles.card}>
                <Pressable
                  onPress={() => navigation.navigate('BookingConfirmation')}
                  style={styles.heroWrapLg}
                >
                  <Image source={ATELIER_IMG_URI} style={styles.heroImg} />
                  <LinearGradient
                    colors={[
                      'rgba(18,15,14,0.28)',
                      'rgba(18,15,14,0.45)',
                      'rgba(18,15,14,0.95)',
                    ]}
                    style={StyleSheet.absoluteFill}
                  />

                  <View style={styles.heroTop}>
                    {booking1Started ? (
                      <View style={styles.badgeStarted}>
                        <LiveDot size={7} />
                        <Text style={styles.badgeStartedText}>STARTED</Text>
                      </View>
                    ) : (
                      <View style={styles.badgeConfirmed}>
                        <MaterialIcons name="check-circle" size={14} color={colors.darkTertiary} />
                        <Text style={styles.badgeConfirmedText}>CONFIRMED</Text>
                      </View>
                    )}
                    <View style={styles.timePill}>
                      <Text style={styles.timePillText}>Today, 4:30 PM · 23 Dec</Text>
                    </View>
                  </View>

                  <View style={styles.heroBottom}>
                    <View style={styles.heroBottomLeft}>
                      <View style={styles.nameRow}>
                        <Text style={styles.salonName} numberOfLines={1}>
                          Atelier Hair Studio
                        </Text>
                        <View style={styles.sigTag}>
                          <Text style={styles.sigTagText}>Signature</Text>
                        </View>
                      </View>
                      <View style={styles.ratingRow}>
                        <MaterialIcons name="star" size={13} color={colors.darkPrimary} />
                        <Text style={styles.ratingNum}>4.9</Text>
                        <Text style={styles.ratingCount}>(318 reviews)</Text>
                      </View>
                      <Text style={styles.addrText} numberOfLines={1}>
                        100ft Rd, Indiranagar, Bengaluru
                      </Text>
                    </View>

                    <Pressable
                      onPress={() => openMaps('Atelier+Hair+Studio+Indiranagar+Bengaluru')}
                      style={styles.mapsBtn}
                    >
                      <MaterialIcons
                        name="location-on"
                        size={14}
                        color={colors.darkSurfaceContainerLowest}
                      />
                      <Text style={styles.mapsBtnText}>Maps</Text>
                    </Pressable>
                  </View>
                </Pressable>

                <View style={styles.cardBody}>
                  <Pressable
                    onPress={() => navigation.navigate('BookingConfirmation')}
                    style={styles.summaryStrip}
                  >
                    <View style={{ flex: 1, paddingRight: 8 }}>
                      <Text style={styles.stripTitle} numberOfLines={1}>
                        Haircut + Beard Sculpt
                      </Text>
                      <Text style={styles.stripMeta}>
                        {booking1Started
                          ? `#${booking.bookingCode} · OTP Verified`
                          : `#${booking.bookingCode} · 75 mins`}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.stripPriceTeal}>
                        {formatINR(bookingTotalPayable + (booking.addonAdded ? 249 : 0))}
                      </Text>
                      <Text style={styles.stripPaidLabel}>
                        {booking.paidOnline ? 'Paid Online' : 'Pay at Salon'}
                      </Text>
                    </View>
                  </Pressable>

                  {!booking1Started ? (
                    <View style={styles.otpBox}>
                      <View style={styles.otpTopRow}>
                        <Text style={styles.otpLabel}>CHECK-IN OTP</Text>
                        <View style={styles.substatusPill}>
                          <View style={styles.substatusDot} />
                          <Text style={styles.substatusText}>Ready to Check-in</Text>
                        </View>
                      </View>
                      <View style={styles.otpMainRow}>
                        <View style={styles.digitsRow}>
                          {booking.checkInOtp.split('').slice(0, 4).map((d, i) => (
                            <View key={`b1-otp-${i}`} style={styles.digitBox}>
                              <Text style={styles.digitText}>{d}</Text>
                            </View>
                          ))}
                        </View>
                        <Pressable onPress={() => setQrOpen(true)} style={styles.qrBtn}>
                          <MaterialIcons name="qr-code-2" size={24} color={colors.darkPrimary} />
                          <Text style={styles.qrBtnText}>Tap QR</Text>
                        </Pressable>
                      </View>
                      <Text style={styles.otpHint}>
                        Share this OTP or tap QR for the salon to scan & start service
                      </Text>
                    </View>
                  ) : (
                    <LiveServiceTimer
                      startLabel="04:30"
                      endLabel="05:45"
                      remainingSec={timer1Sec}
                      totalSec={75 * 60}
                      onPress={() => navigation.navigate('BookingConfirmation')}
                    />
                  )}

                  {/* Stylist & Actions */}
                  <View style={styles.stylistBar}>
                    <View style={styles.stylistLeft}>
                      <View style={styles.avatarWrap}>
                        <Image source={ANANYA_AVATAR_URI} style={styles.avatar} />
                        <View style={styles.avatarBadge}>
                          <MaterialIcons
                            name="content-cut"
                            size={10}
                            color={colors.darkSurfaceContainerLowest}
                          />
                        </View>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.microUpper}>STYLIST</Text>
                        <Text style={styles.stylistName} numberOfLines={1}>
                          Ananya Sharma
                        </Text>
                        <Text style={styles.stylistRole} numberOfLines={1}>
                          Senior Stylist · ★ 4.9
                        </Text>
                      </View>
                    </View>

                    <View style={styles.actionBtns}>
                      <Pressable
                        onPress={() =>
                          navigation.navigate('StylistChat', {
                            stylistName: 'Ananya Sharma',
                            salonName: 'Atelier Hair Studio',
                            bookingId: '849201',
                          })
                        }
                        style={styles.iconSq}
                      >
                        <MaterialIcons name="chat" size={16} color={colors.darkPrimary} />
                      </Pressable>
                      <Pressable
                        onPress={() => Linking.openURL('tel:+919845012345').catch(() => {})}
                        style={styles.iconSq}
                      >
                        <MaterialIcons name="call" size={16} color={colors.darkTertiary} />
                      </Pressable>
                      <Pressable
                        onPress={() => navigation.navigate('LiveChatSupport', { bookingId: '849201' })}
                        style={styles.iconSq}
                      >
                        <MaterialIcons
                          name="support-agent"
                          size={16}
                          color={colors.darkOnSurfaceVariant}
                        />
                      </Pressable>
                      <Pressable
                        onPress={() => navigation.navigate('BookingConfirmation')}
                        style={styles.iconSqPrimary}
                      >
                        <MaterialIcons
                          name="arrow-forward"
                          size={16}
                          color={colors.darkSurfaceContainerLowest}
                        />
                      </Pressable>
                    </View>
                  </View>
                </View>
              </View>

              {/* Booking 2: Tattva Skin & Spa (STARTED) */}
              <View style={styles.card}>
                <Pressable
                  onPress={() => navigation.navigate('BookingConfirmation')}
                  style={styles.heroWrapMd}
                >
                  <Image source={TATTVA_IMG_URI} style={styles.heroImg} />
                  <LinearGradient
                    colors={[
                      'rgba(18,15,14,0.28)',
                      'rgba(18,15,14,0.52)',
                      'rgba(18,15,14,0.95)',
                    ]}
                    style={StyleSheet.absoluteFill}
                  />
                  <View style={styles.heroTop}>
                    <View style={styles.badgeStarted}>
                      <LiveDot size={7} />
                      <Text style={styles.badgeStartedText}>STARTED</Text>
                    </View>
                    <View style={styles.timePill}>
                      <Text style={styles.timePillText}>Today, 1:45 PM · 50 mins</Text>
                    </View>
                  </View>
                  <View style={styles.heroBottom}>
                    <View style={styles.heroBottomLeft}>
                      <Text style={styles.salonName} numberOfLines={1}>
                        Tattva Skin & Spa
                      </Text>
                      <View style={styles.ratingRow}>
                        <MaterialIcons name="star" size={13} color={colors.darkPrimary} />
                        <Text style={styles.ratingNum}>4.9</Text>
                        <Text style={styles.ratingCount}>(156 reviews)</Text>
                      </View>
                      <Text style={styles.addrText} numberOfLines={1}>
                        3rd Block, Jayanagar, Bengaluru
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => openMaps('Tattva+Skin+and+Spa+Jayanagar+Bengaluru')}
                      style={styles.mapsBtn}
                    >
                      <MaterialIcons
                        name="location-on"
                        size={14}
                        color={colors.darkSurfaceContainerLowest}
                      />
                      <Text style={styles.mapsBtnText}>Maps</Text>
                    </Pressable>
                  </View>
                </Pressable>

                <View style={styles.cardBody}>
                  <Pressable
                    onPress={() => navigation.navigate('BookingConfirmation')}
                    style={styles.summaryStrip}
                  >
                    <View style={{ flex: 1, paddingRight: 8 }}>
                      <Text style={styles.stripTitle}>Botanical Facial</Text>
                      <Text style={styles.stripMeta}>#KRA-849188 · OTP Verified</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.stripPrice}>₹899</Text>
                      <Text style={styles.stripPaidLabel}>Pay at Salon</Text>
                    </View>
                  </Pressable>

                  <LiveServiceTimer
                    startLabel="01:45"
                    endLabel="02:35"
                    remainingSec={timer2Sec}
                    totalSec={50 * 60}
                    onPress={() => navigation.navigate('BookingConfirmation')}
                  />

                  <View style={styles.stylistBar}>
                    <View style={styles.stylistLeft}>
                      <Image source={MEERA_AVATAR_URI} style={styles.avatar} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.microUpper}>STYLIST</Text>
                        <Text style={styles.stylistName} numberOfLines={1}>
                          Meera Krishnan
                        </Text>
                        <Text style={styles.stylistRole} numberOfLines={1}>
                          Lead Aesthetician · ★ 4.9
                        </Text>
                      </View>
                    </View>
                    <View style={styles.actionBtns}>
                      <Pressable
                        onPress={() =>
                          navigation.navigate('StylistChat', {
                            stylistName: 'Meera Krishnan',
                            salonName: 'Tattva Skin & Spa',
                            bookingId: '849188',
                          })
                        }
                        style={styles.iconSq}
                      >
                        <MaterialIcons name="chat" size={16} color={colors.darkPrimary} />
                      </Pressable>
                      <Pressable
                        onPress={() => Linking.openURL('tel:+919845067890').catch(() => {})}
                        style={styles.iconSq}
                      >
                        <MaterialIcons name="call" size={16} color={colors.darkTertiary} />
                      </Pressable>
                      <Pressable
                        onPress={() => navigation.navigate('LiveChatSupport', { bookingId: '849188' })}
                        style={styles.iconSq}
                      >
                        <MaterialIcons
                          name="support-agent"
                          size={16}
                          color={colors.darkOnSurfaceVariant}
                        />
                      </Pressable>
                      <Pressable
                        onPress={() => navigation.navigate('BookingConfirmation')}
                        style={styles.iconSqPrimary}
                      >
                        <MaterialIcons
                          name="arrow-forward"
                          size={16}
                          color={colors.darkSurfaceContainerLowest}
                        />
                      </Pressable>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* CANCELLED TAB */}
          {tab === 'cancelled' && (
            <View style={styles.listGapMd}>
              {[
                {
                  id: '842109',
                  salon: 'Bespoke Grooming Co.',
                  area: '4th Block, Koramangala, Bengaluru',
                  date: '18 Dec · 03:00 PM',
                  service: 'Beard Trim & Detan · Est. 40 mins',
                  reason: 'Reason: Rescheduled by customer · ₹0 fee',
                  amount: '₹499',
                  status: 'UPI Refunded',
                  refLabel: 'REFUND REFERENCE',
                  refVal: 'UTR 635291048211 · 18 Dec',
                  image: BESPOKE_IMG_URI,
                  mapQuery: 'Bespoke+Grooming+Co+Koramangala+Bengaluru',
                },
                {
                  id: '838914',
                  salon: 'Veda Express Studio',
                  area: 'MG Road, Central Bengaluru',
                  date: '11 Dec · 11:30 AM',
                  service: 'Express Haircut & Wash · 35 mins',
                  reason: 'Reason: Cancelled within free window',
                  amount: '₹349',
                  status: 'Refunded',
                  refLabel: 'REFUND STATUS',
                  refVal: 'Credited to Card · 11 Dec',
                  image: VEDA_IMG_URI,
                  mapQuery: 'Veda+Express+Studio+MG+Road+Bengaluru',
                },
              ].map((item) => (
                <View key={item.id} style={styles.card}>
                  <Pressable
                    onPress={() => navigation.navigate('BookingCancelled', { bookingId: item.id })}
                    style={styles.heroWrapSm}
                  >
                    <Image source={item.image} style={[styles.heroImg, { opacity: 0.8 }]} />
                    <LinearGradient
                      colors={[
                        'rgba(18,15,14,0.28)',
                        'rgba(18,15,14,0.55)',
                        'rgba(18,15,14,0.95)',
                      ]}
                      style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.heroTop}>
                      <View style={styles.badgeCancelled}>
                        <MaterialIcons name="cancel" size={14} color={colors.darkError} />
                        <Text style={styles.badgeCancelledText}>CANCELLED</Text>
                      </View>
                      <View style={styles.timePill}>
                        <Text style={styles.timePillText}>{item.date}</Text>
                      </View>
                    </View>
                    <View style={styles.heroBottom}>
                      <View style={styles.heroBottomLeft}>
                        <Text style={styles.salonName} numberOfLines={1}>
                          {item.salon}
                        </Text>
                        <Text style={styles.addrText} numberOfLines={1}>
                          {item.area}
                        </Text>
                      </View>
                      <View style={styles.idTag}>
                        <Text style={styles.idTagText}>#KRA-{item.id}</Text>
                      </View>
                    </View>
                  </Pressable>

                  <View style={styles.cardBody}>
                    <Pressable
                      onPress={() => navigation.navigate('BookingCancelled', { bookingId: item.id })}
                      style={styles.summaryStrip}
                    >
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={styles.stripTitle} numberOfLines={1}>
                          {item.service}
                        </Text>
                        <Text style={styles.stripMeta} numberOfLines={1}>
                          {item.reason}
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.stripPriceTeal}>{item.amount}</Text>
                        <Text style={[styles.stripPaidLabel, { color: colors.darkTertiary }]}>
                          {item.status}
                        </Text>
                      </View>
                    </Pressable>

                    <View style={styles.stylistBar}>
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={styles.microUpper}>{item.refLabel}</Text>
                        <Text style={styles.refMono} numberOfLines={1}>
                          {item.refVal}
                        </Text>
                      </View>
                      <View style={styles.actionBtns}>
                        <Pressable onPress={() => openMaps(item.mapQuery)} style={styles.iconSq}>
                          <MaterialIcons name="location-on" size={16} color={colors.darkOnSurface} />
                        </Pressable>
                        <Pressable
                          onPress={() => navigation.navigate('LiveChatSupport', { bookingId: item.id })}
                          style={styles.iconSq}
                        >
                          <MaterialIcons
                            name="support-agent"
                            size={16}
                            color={colors.darkOnSurfaceVariant}
                          />
                        </Pressable>
                        <Pressable
                          onPress={() => navigation.navigate('BookingCancelled', { bookingId: item.id })}
                          style={styles.iconSqPrimary}
                        >
                          <MaterialIcons
                            name="arrow-forward"
                            size={16}
                            color={colors.darkSurfaceContainerLowest}
                          />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* COMPLETED TAB */}
          {tab === 'completed' && (
            <View style={styles.listGapMd}>
              {[
                {
                  id: '836412',
                  salon: 'Atelier Hair Studio',
                  signature: true,
                  area: '100ft Rd, Indiranagar, Bengaluru',
                  date: '10 Dec · 05:00 PM',
                  service: 'Haircut & Spa · 60 mins',
                  stylist: 'Stylist: Ananya Sharma · ★ 5.0 rated',
                  amount: '₹1,199',
                  image: ATELIER_IMG_URI,
                  mapQuery: 'Atelier+Hair+Studio+Indiranagar+Bengaluru',
                },
                {
                  id: '829705',
                  salon: 'Tattva Skin & Spa',
                  signature: false,
                  area: '3rd Block, Jayanagar, Bengaluru',
                  date: '02 Dec · 02:15 PM',
                  service: 'Hydra Glow Facial · 50 mins',
                  stylist: 'Stylist: Meera Krishnan · ★ 4.9 rated',
                  amount: '₹1,450',
                  image: TATTVA_IMG_URI,
                  mapQuery: 'Tattva+Skin+and+Spa+Jayanagar+Bengaluru',
                },
              ].map((item) => (
                <View key={item.id} style={styles.card}>
                  <Pressable
                    onPress={() => navigation.navigate('BookingCompleted', { bookingId: item.id })}
                    style={styles.heroWrapSm}
                  >
                    <Image source={item.image} style={styles.heroImg} />
                    <LinearGradient
                      colors={[
                        'rgba(18,15,14,0.28)',
                        'rgba(18,15,14,0.55)',
                        'rgba(18,15,14,0.95)',
                      ]}
                      style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.heroTop}>
                      <View style={styles.badgeConfirmed}>
                        <MaterialIcons name="verified" size={14} color={colors.darkTertiary} />
                        <Text style={styles.badgeConfirmedText}>COMPLETED</Text>
                      </View>
                      <View style={styles.timePill}>
                        <Text style={styles.timePillText}>{item.date}</Text>
                      </View>
                    </View>
                    <View style={styles.heroBottom}>
                      <View style={styles.heroBottomLeft}>
                        <View style={styles.nameRow}>
                          <Text style={styles.salonName} numberOfLines={1}>
                            {item.salon}
                          </Text>
                          {item.signature && (
                            <View style={styles.sigTag}>
                              <Text style={styles.sigTagText}>Signature</Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.addrText} numberOfLines={1}>
                          {item.area}
                        </Text>
                      </View>
                      <View style={styles.idTag}>
                        <Text style={styles.idTagText}>#KRA-{item.id}</Text>
                      </View>
                    </View>
                  </Pressable>

                  <View style={styles.cardBody}>
                    <Pressable
                      onPress={() => navigation.navigate('BookingCompleted', { bookingId: item.id })}
                      style={styles.summaryStrip}
                    >
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={styles.stripTitle} numberOfLines={1}>
                          {item.service}
                        </Text>
                        <Text style={styles.stripMeta} numberOfLines={1}>
                          {item.stylist}
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.stripPrice}>{item.amount}</Text>
                        <Text style={[styles.stripPaidLabel, { color: colors.darkTertiary }]}>
                          Paid Online
                        </Text>
                      </View>
                    </Pressable>

                    <View style={styles.stylistBar}>
                      <View style={styles.pillActions}>
                        <Pressable
                          onPress={() => navigation.navigate('Invoice', { bookingId: item.id })}
                          style={styles.secondaryPill}
                        >
                          <Text style={styles.secondaryPillText}>Invoice</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => navigation.navigate('SalonDetails', { salonName: item.salon })}
                          style={styles.secondaryPill}
                        >
                          <Text style={[styles.secondaryPillText, { color: colors.darkPrimary }]}>
                            Book Again
                          </Text>
                        </Pressable>
                      </View>

                      <View style={styles.actionBtns}>
                        <Pressable onPress={() => openMaps(item.mapQuery)} style={styles.iconSq}>
                          <MaterialIcons name="location-on" size={16} color={colors.darkOnSurface} />
                        </Pressable>
                        <Pressable
                          onPress={() => navigation.navigate('LiveChatSupport', { bookingId: item.id })}
                          style={styles.iconSq}
                        >
                          <MaterialIcons
                            name="support-agent"
                            size={16}
                            color={colors.darkOnSurfaceVariant}
                          />
                        </Pressable>
                        <Pressable
                          onPress={() => navigation.navigate('BookingCompleted', { bookingId: item.id })}
                          style={styles.iconSqPrimary}
                        >
                          <MaterialIcons
                            name="arrow-forward"
                            size={16}
                            color={colors.darkSurfaceContainerLowest}
                          />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        {/* Check-in QR Code Modal */}
        <Modal
          visible={qrOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setQrOpen(false)}
        >
          <View style={styles.modalOverlay}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setQrOpen(false)} />
            <View style={styles.qrSheet}>
              <View style={styles.qrHeader}>
                <View>
                  <Text style={styles.qrId}>#{booking.bookingCode}</Text>
                  <Text style={styles.qrSalon}>{booking.salonName}</Text>
                </View>
                <Pressable onPress={() => setQrOpen(false)} style={styles.iconSq}>
                  <MaterialIcons name="close" size={18} color={colors.darkOnSurface} />
                </Pressable>
              </View>

              <View style={styles.qrFrame}>
                <RealQrCode value={booking.qrToken} size={172} />
              </View>

              <View style={styles.qrMeta}>
                <Text style={styles.qrOtpLabel}>CHECK-IN OTP</Text>
                <Text style={styles.qrOtpDigits}>{booking.checkInOtp.split('').join(' ')}</Text>
                <Text style={styles.qrHint}>
                  Show this QR code to the salon reception to verify & start your service.
                </Text>
              </View>

              <Pressable
                onPress={() => {
                  setBooking1Started(true);
                  setQrOpen(false);
                }}
                style={styles.simBtn}
              >
                <Text style={styles.simBtnText}>Simulate Salon Scan · Start Service</Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        <BottomNavDock activeTab="Bookings" onSelect={handleTab} />
      </View>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    backgroundColor: 'rgba(18, 15, 14, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 52, 48, 0.6)',
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: 10,
    gap: 10,
  },
  title: {
    ...typography.headlineLg,
    color: colors.darkOnSurface,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.darkSurfaceContainerLow,
    padding: 4,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  segBtnActive: {
    backgroundColor: colors.darkOnSurface,
  },
  segText: {
    ...typography.labelMd,
    color: colors.darkOnSurfaceVariant,
  },
  segTextActive: {
    fontFamily: fonts.bold,
    color: colors.darkSurfaceContainerLowest,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
  },
  listGapLg: { gap: spacing.gutterLg },
  listGapMd: { gap: spacing.gutterMd },
  card: {
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    overflow: 'hidden',
  },
  heroWrapLg: { height: 176, position: 'relative', backgroundColor: colors.darkSurfaceContainer },
  heroWrapMd: { height: 160, position: 'relative', backgroundColor: colors.darkSurfaceContainer },
  heroWrapSm: { height: 140, position: 'relative', backgroundColor: colors.darkSurfaceContainer },
  heroImg: { width: '100%', height: '100%' },
  heroTop: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  badgeConfirmed: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  badgeConfirmedText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: colors.darkTertiary,
  },
  badgeStarted: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: colors.darkOnSurface,
  },
  badgeStartedText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: colors.darkSurfaceContainerLowest,
  },
  badgeCancelled: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(255, 180, 171, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 180, 171, 0.45)',
  },
  badgeCancelledText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: colors.darkError,
  },
  timePill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(18, 15, 14, 0.85)',
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  timePillText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.darkOnSurface,
  },
  heroBottom: {
    position: 'absolute',
    bottom: 12,
    left: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
  },
  heroBottomLeft: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  salonName: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.darkOnSurface,
    flexShrink: 1,
  },
  sigTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: 'rgba(38, 33, 30, 0.9)',
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  sigTagText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    color: colors.darkPrimary,
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  ratingNum: { fontFamily: fonts.medium, fontSize: 12, color: colors.darkOnSurface },
  ratingCount: { ...typography.bodySm, color: colors.darkOnSurfaceVariant },
  addrText: { ...typography.bodySm, color: 'rgba(245, 241, 236, 0.85)', marginTop: 2 },
  mapsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
  },
  mapsBtnText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.darkSurfaceContainerLowest,
  },
  idTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(18, 15, 14, 0.85)',
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  idTagText: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.darkOnSurfaceVariant,
  },
  cardBody: { padding: 14, gap: 12 },
  summaryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  stripTitle: { fontFamily: fonts.bold, fontSize: 12, color: colors.darkOnSurface },
  stripMeta: { fontFamily: fonts.monoMedium, fontSize: 11, color: colors.darkOnSurfaceVariant, marginTop: 2 },
  stripPriceTeal: { fontFamily: fonts.monoMedium, fontSize: 13, color: colors.darkTertiary },
  stripPrice: { fontFamily: fonts.monoMedium, fontSize: 13, color: colors.darkOnSurface },
  stripPaidLabel: { fontFamily: fonts.bold, fontSize: 10, color: colors.darkOnSurfaceVariant },
  otpBox: {
    padding: 13,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    gap: 10,
  },
  otpTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  otpLabel: {
    fontFamily: fonts.medium,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.darkOnSurfaceVariant,
  },
  substatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  substatusDot: {
    width: 6,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.darkPrimary,
  },
  substatusText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.darkPrimary,
  },
  otpMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  digitsRow: { flexDirection: 'row', gap: 8 },
  digitBox: {
    width: 42,
    height: 46,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitText: { fontFamily: fonts.monoMedium, fontSize: 20, color: colors.darkOnSurface },
  qrBtn: {
    width: 56,
    height: 54,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  qrBtnText: { fontFamily: fonts.medium, fontSize: 10, color: colors.darkOnSurfaceVariant },
  otpHint: { ...typography.bodySm, color: colors.darkOnSurfaceVariant },
  timerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  timerEdge: { gap: 2 },
  timerEdgeTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.darkOnSurface },
  timerEdgeMono: { fontFamily: fonts.monoMedium, fontSize: 12, color: colors.darkOnSurfaceVariant },
  timerMid: { flex: 1, alignItems: 'center', gap: 4 },
  timerLiveRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  timerCountdown: { fontFamily: fonts.monoMedium, fontSize: 13, color: colors.darkOnSurface },
  timerTrackRow: { width: '100%', flexDirection: 'row', alignItems: 'center' },
  timerTrack: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(245, 241, 236, 0.25)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  timerFill: { height: 2, backgroundColor: colors.darkOnSurface },
  stylistBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  stylistLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  avatarBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 4,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.darkSurfaceContainerLow,
  },
  microUpper: {
    fontFamily: fonts.medium,
    fontSize: 10,
    letterSpacing: 0.9,
    color: colors.darkOnSurfaceVariant,
  },
  stylistName: { fontFamily: fonts.semiBold, fontSize: 15, color: colors.darkOnSurface },
  stylistRole: { ...typography.bodySm, color: colors.darkOnSurfaceVariant },
  refMono: { fontFamily: fonts.monoMedium, fontSize: 12, color: colors.darkOnSurface, marginTop: 2 },
  actionBtns: { flexDirection: 'row', gap: 6 },
  iconSq: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSqPrimary: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActions: { flexDirection: 'row', gap: 8 },
  secondaryPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.darkSurfaceContainer,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  secondaryPillText: { fontFamily: fonts.bold, fontSize: 12, color: colors.darkOnSurface },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 15, 14, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  qrSheet: {
    width: '100%',
    maxWidth: 342,
    borderRadius: radii.lg,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    padding: 20,
    alignItems: 'center',
    gap: 16,
  },
  qrHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  qrId: { fontFamily: fonts.monoMedium, fontSize: 12, color: colors.darkOnSurfaceVariant },
  qrSalon: { ...typography.titleLg, color: colors.darkOnSurface },
  qrFrame: {
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.darkOnSurface,
  },
  qrMeta: { alignItems: 'center', gap: 4 },
  qrOtpLabel: {
    fontFamily: fonts.medium,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.darkOnSurfaceVariant,
  },
  qrOtpDigits: {
    fontFamily: fonts.monoMedium,
    fontSize: 24,
    letterSpacing: 5,
    color: colors.darkOnSurface,
  },
  qrHint: {
    ...typography.bodySm,
    color: colors.darkOnSurfaceVariant,
    textAlign: 'center',
    marginTop: 4,
  },
  simBtn: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: radii.md,
    backgroundColor: colors.darkOnSurface,
    alignItems: 'center',
  },
  simBtnText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.darkSurfaceContainerLowest,
  },
});
