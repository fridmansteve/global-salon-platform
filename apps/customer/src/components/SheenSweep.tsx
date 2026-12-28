import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export function SheenSweep({ width = 340 }: { width?: number }) {
  const translateX = useRef(new Animated.Value(-width * 0.6)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(translateX, {
          toValue: width * 1.4,
          duration: 2100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.delay(2500),
        Animated.timing(translateX, {
          toValue: -width * 0.6,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [translateX, width]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.sheen,
        {
          width: width * 0.45,
          transform: [{ translateX }, { skewX: '-18deg' }],
        },
      ]}
    >
      <LinearGradient
        colors={['transparent', 'rgba(255,255,255,0.14)', 'transparent']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheen: {
    position: 'absolute',
    top: -12,
    bottom: -12,
    left: 0,
  },
});
