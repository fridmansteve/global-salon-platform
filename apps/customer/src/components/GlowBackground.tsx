import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme/tokens';

interface GlowBackgroundProps {
  children: React.ReactNode;
  variant?: 'screen' | 'sheet' | 'home';
  style?: ViewStyle;
}

export function GlowBackground({ children, variant = 'screen', style }: GlowBackgroundProps) {
  const topOpacity = variant === 'sheet' ? 0.16 : 0.18;
  const bottomOpacity =
    variant === 'sheet' ? 0.13 : variant === 'home' ? 0.11 : 0.14;
  const bottomCx = variant === 'home' ? '10%' : '50%';
  const bottomCy = variant === 'home' ? '75%' : variant === 'sheet' ? '95%' : '92%';
  const tealCy = variant === 'home' ? '38%' : variant === 'sheet' ? '45%' : '42%';

  return (
    <View style={[styles.container, style]}>
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <RadialGradient
            id={`topGlow-${variant}`}
            cx="50%"
            cy="0%"
            rx="85%"
            ry={variant === 'sheet' ? '32%' : '28%'}
          >
            <Stop offset="0%" stopColor="#E4997D" stopOpacity={topOpacity} />
            <Stop offset="70%" stopColor="#E4997D" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient
            id={`tealGlow-${variant}`}
            cx="90%"
            cy={tealCy}
            rx="70%"
            ry={variant === 'sheet' ? '28%' : '24%'}
          >
            <Stop offset="0%" stopColor="#8CD3CC" stopOpacity={0.09} />
            <Stop offset="70%" stopColor="#8CD3CC" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient
            id={`bottomGlow-${variant}`}
            cx={bottomCx}
            cy={bottomCy}
            rx="80%"
            ry={variant === 'sheet' ? '34%' : '30%'}
          >
            <Stop offset="0%" stopColor="#E4997D" stopOpacity={bottomOpacity} />
            <Stop offset="70%" stopColor="#E4997D" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={colors.glowBase} />
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#topGlow-${variant})`} />
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#tealGlow-${variant})`} />
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#bottomGlow-${variant})`} />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.glowBase,
  },
});
