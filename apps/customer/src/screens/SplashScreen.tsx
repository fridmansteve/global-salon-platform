import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AngledCollageMarquee } from '../components/AngledCollageMarquee';
import { GlowBackground } from '../components/GlowBackground';
import { GlowSheet } from '../components/GlowSheet';
import type { RootStackParamList } from '../navigation/types';
import { colors, fonts, radii, spacing, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const THUMB_SIZE = 44;
const TRACK_PADDING = 6;

export function SplashScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [trackWidth, setTrackWidth] = useState(0);
  const maxXRef = useRef(0);
  const currentXRef = useRef(0);
  const translateX = useRef(new Animated.Value(0)).current;
  const labelOpacity = useRef(new Animated.Value(1)).current;
  const nudgeX = useRef(new Animated.Value(0)).current;
  const nudgeOpacity = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    const max = Math.max(0, trackWidth - THUMB_SIZE - TRACK_PADDING * 2);
    maxXRef.current = max;
  }, [trackWidth]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(nudgeX, {
            toValue: 4,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(nudgeOpacity, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(nudgeX, {
            toValue: 0,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(nudgeOpacity, {
            toValue: 0.7,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [nudgeOpacity, nudgeX]);

  const navigateNext = () => {
    navigation.navigate('LoginOtp');
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        translateX.stopAnimation((val) => {
          currentXRef.current = val;
        });
      },
      onPanResponderMove: (_, gestureState) => {
        const max = maxXRef.current;
        if (max <= 0) return;
        const next = Math.min(max, Math.max(0, gestureState.dx));
        currentXRef.current = next;
        translateX.setValue(next);
        const progress = Math.min(1, Math.max(0, next / max));
        labelOpacity.setValue(Math.max(0.25, 1 - progress * 0.85));
      },
      onPanResponderRelease: () => {
        const max = maxXRef.current;
        if (max > 0 && currentXRef.current >= max * 0.72) {
          Animated.parallel([
            Animated.timing(translateX, {
              toValue: max,
              duration: 180,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
            Animated.timing(labelOpacity, {
              toValue: 0.25,
              duration: 180,
              useNativeDriver: true,
            }),
          ]).start(() => {
            setTimeout(() => {
              navigateNext();
              translateX.setValue(0);
              labelOpacity.setValue(1);
              currentXRef.current = 0;
            }, 120);
          });
        } else {
          currentXRef.current = 0;
          Animated.parallel([
            Animated.timing(translateX, {
              toValue: 0,
              duration: 220,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
            Animated.timing(labelOpacity, {
              toValue: 1,
              duration: 220,
              useNativeDriver: true,
            }),
          ]).start();
        }
      },
    })
  ).current;

  return (
    <GlowBackground>
      <View style={styles.root}>
        {/* Top Angled 4-Row Continuous-Loop Photo Collage */}
        <AngledCollageMarquee height={500} rows={4} topOffset={-96} fadeHeight={176} />

        {/* Bottom Dark Glow Sheet */}
        <GlowSheet
          style={{
            paddingHorizontal: spacing.gutterLg,
            paddingTop: 24,
            paddingBottom: Math.max(spacing.gutterXl, insets.bottom + 16),
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: spacing.gutterLg,
          }}
        >
          <View style={styles.copyGroup}>
            <Text style={styles.headline}>Book your next salon ritual</Text>
            <Text style={styles.subcopy}>
              Discover curated salons, transparent INR pricing, and instant slots tailored to your
              style.
            </Text>
          </View>

          <View style={styles.actionsGroup}>
            {/* 3-Dot Indicator */}
            <View style={styles.dotsRow} accessibilityElementsHidden>
              <View style={styles.dotActive} />
              <View style={styles.dotInactive} />
              <View style={styles.dotInactive} />
            </View>

            {/* Interactive Slide to Get Started Track */}
            <View
              style={styles.slideTrack}
              onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
              accessibilityRole="button"
              accessibilityLabel="Slide to get started"
            >
              <Animated.View
                {...panResponder.panHandlers}
                style={[styles.thumb, { transform: [{ translateX }] }]}
              >
                <Pressable onPress={navigateNext} style={styles.thumbInner} hitSlop={6}>
                  <MaterialIcons
                    name="arrow-forward"
                    size={20}
                    color={colors.darkSurfaceContainerLowest}
                  />
                </Pressable>
              </Animated.View>

              <Animated.Text
                pointerEvents="none"
                style={[styles.slideLabel, { opacity: labelOpacity }]}
              >
                Slide to get started
              </Animated.Text>

              <Animated.View
                pointerEvents="none"
                style={[
                  styles.nudgeWrap,
                  { opacity: nudgeOpacity, transform: [{ translateX: nudgeX }] },
                ]}
              >
                <MaterialIcons
                  name="double-arrow"
                  size={18}
                  color={colors.darkOnSurfaceVariant}
                />
              </Animated.View>
            </View>
          </View>
        </GlowSheet>
      </View>
    </GlowBackground>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'space-between',
  },
  copyGroup: {
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  headline: {
    ...typography.displayLgMobile,
    color: colors.darkOnSurface,
    textAlign: 'center',
    maxWidth: 290,
  },
  subcopy: {
    ...typography.bodyMd,
    color: colors.darkOnSurfaceVariant,
    textAlign: 'center',
    maxWidth: 290,
  },
  actionsGroup: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.gutterMd,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dotActive: {
    width: 20,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.darkOnSurface,
  },
  dotInactive: {
    width: 6,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.darkOutlineVariant,
  },
  slideTrack: {
    width: '100%',
    height: 56,
    borderRadius: radii.full,
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    padding: TRACK_PADDING,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
    shadowColor: '#E4997D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 6,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: radii.full,
    backgroundColor: colors.darkOnSurface,
    zIndex: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  thumbInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slideLabel: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    paddingLeft: 24,
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
    color: colors.darkOnSurface,
  },
  nudgeWrap: {
    paddingRight: 10,
  },
});
