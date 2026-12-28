import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors, radii } from '../theme/tokens';

interface GlowSheetProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function GlowSheet({ children, style }: GlowSheetProps) {
  return (
    <View style={[styles.sheet, style]}>
      <View style={styles.gradientClip} pointerEvents="none">
        <Svg style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="sheetTop" cx="50%" cy="0%" rx="85%" ry="32%">
              <Stop offset="0%" stopColor="#E4997D" stopOpacity={0.16} />
              <Stop offset="72%" stopColor="#E4997D" stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="sheetTeal" cx="90%" cy="45%" rx="70%" ry="28%">
              <Stop offset="0%" stopColor="#8CD3CC" stopOpacity={0.09} />
              <Stop offset="70%" stopColor="#8CD3CC" stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="sheetBottom" cx="50%" cy="95%" rx="80%" ry="34%">
              <Stop offset="0%" stopColor="#E4997D" stopOpacity={0.13} />
              <Stop offset="70%" stopColor="#E4997D" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill={colors.glowBase} />
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#sheetTop)" />
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#sheetTeal)" />
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#sheetBottom)" />
        </Svg>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    flex: 1,
    marginTop: -24,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 52, 48, 0.5)',
    backgroundColor: colors.glowBase,
    overflow: 'hidden',
    zIndex: 10,
  },
  gradientClip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
