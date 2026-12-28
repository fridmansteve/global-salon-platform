import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLLAGE_IMAGES, type CollageTile } from '../data/koraData';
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
    <Animated.View
      style={[
        styles.marqueeRow,
        {
          transform: [{ translateX }],
        },
      ]}
    >
      {duplicated.map((item, idx) => (
        <View
          key={`${item.id}-${idx}`}
          style={[styles.tile, { width: item.width }]}
        >
          <Image source={item.source} style={styles.tileImage} resizeMode="cover" />
        </View>
      ))}
    </Animated.View>
  );
}

interface AngledCollageMarqueeProps {
  height: number;
  rows: 3 | 4;
  topOffset?: number;
  fadeHeight?: number;
  children?: React.ReactNode;
}

export function AngledCollageMarquee({
  height,
  rows,
  topOffset = -80,
  fadeHeight = 140,
  children,
}: AngledCollageMarqueeProps) {
  return (
    <View style={[styles.wrapper, { height }]} accessibilityElementsHidden>
      <View style={[styles.rotatedStack, { top: topOffset }]}>
        <MarqueeRow items={COLLAGE_IMAGES.row1} direction="left" durationMs={28000} />
        <MarqueeRow items={COLLAGE_IMAGES.row2} direction="right" durationMs={32000} />
        <MarqueeRow items={COLLAGE_IMAGES.row3} direction="left" durationMs={28000} />
        {rows === 4 && (
          <MarqueeRow items={COLLAGE_IMAGES.row4} direction="right" durationMs={32000} />
        )}
      </View>

      {/* Top dark vignette */}
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(9,8,8,0.48)', 'rgba(9,8,8,0.14)', 'transparent']}
        locations={[0, 0.45, 1]}
        style={styles.topShadow}
      />

      {/* Bottom fade into #090808 */}
      <LinearGradient
        pointerEvents="none"
        colors={['transparent', 'rgba(9,8,8,0.38)', 'rgba(9,8,8,0.88)', colors.glowBase]}
        locations={[0, 0.3, 0.64, 1]}
        style={[styles.bottomFade, { height: fadeHeight }]}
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
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.darkSurfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.darkOutlineVariant,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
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
    height: 112,
  },
  bottomFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
});
