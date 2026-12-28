import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PARTNER_COLLAGE_ROWS, type CollageTile } from '../data/partnerData';
import { colors, radii } from '../theme/tokens';

interface MarqueeRowProps {
  items: readonly CollageTile[];
  direction: 'left' | 'right';
  durationMs: number;
}

const TILE_GAP = 12;
const TILE_HEIGHT = 176;

function MarqueeRow({ items, direction, durationMs }: MarqueeRowProps) {
  const halfWidth = items.reduce((sum, item) => sum + item.width + TILE_GAP, 0);
  const translateX = useRef(
    new Animated.Value(direction === 'left' ? 0 : -halfWidth)
  ).current;

  useEffect(() => {
    translateX.setValue(direction === 'left' ? 0 : -halfWidth);
    const loop = Animated.loop(
      Animated.timing(translateX, {
        toValue: direction === 'left' ? -halfWidth : 0,
        duration: durationMs,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [direction, durationMs, halfWidth, translateX]);

  const duplicated = [...items, ...items];

  return (
    <Animated.View style={[styles.marqueeRow, { transform: [{ translateX }] }]}>
      {duplicated.map((item, idx) => (
        <View key={`${item.id}-${idx}`} style={[styles.tile, { width: item.width }]}>
          <Image source={item.source} style={styles.tileImage} resizeMode="cover" />
        </View>
      ))}
    </Animated.View>
  );
}

interface MarqueeCollageHeaderProps {
  height: number;
  children?: React.ReactNode;
}

export function MarqueeCollageHeader({ height, children }: MarqueeCollageHeaderProps) {
  return (
    <View style={[styles.wrapper, { height }]} accessibilityElementsHidden>
      <View style={styles.rotatedStack}>
        <MarqueeRow items={PARTNER_COLLAGE_ROWS.row1} direction="left" durationMs={28000} />
        <MarqueeRow items={PARTNER_COLLAGE_ROWS.row2} direction="right" durationMs={32000} />
      </View>

      <LinearGradient
        pointerEvents="none"
        colors={['rgba(9,8,8,0.48)', 'rgba(9,8,8,0.14)', 'transparent']}
        locations={[0, 0.45, 1]}
        style={styles.topShadow}
      />

      <LinearGradient
        pointerEvents="none"
        colors={['transparent', 'rgba(9,8,8,0.36)', 'rgba(9,8,8,0.86)', colors.glowBase]}
        locations={[0, 0.28, 0.62, 1]}
        style={styles.bottomFade}
      />

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  rotatedStack: {
    position: 'absolute',
    left: -96,
    right: -96,
    top: -80,
    flexDirection: 'column',
    gap: TILE_GAP,
    transform: [{ rotate: '-12deg' }],
  },
  marqueeRow: {
    flexDirection: 'row',
    gap: TILE_GAP,
  },
  tile: {
    height: TILE_HEIGHT,
    borderRadius: radii.default,
    overflow: 'hidden',
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
  },
  tileImage: {
    width: '100%',
    height: '100%',
  },
  topShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 96,
  },
  bottomFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 128,
  },
});
