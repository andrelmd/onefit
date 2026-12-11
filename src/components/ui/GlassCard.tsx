import React from 'react';
import {
  Platform,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { COLORS, RADIUS } from '../../theme/tokens';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  intensity?: number;
  strong?: boolean;
  accentColor?: string;
}

export function GlassCard({
  children,
  style,
  contentStyle,
  intensity = 28,
  strong = false,
  accentColor,
}: GlassCardProps) {
  return (
    <View
      style={[
        styles.wrapper,
        strong && styles.wrapperStrong,
        accentColor ? { borderColor: `${accentColor}44` } : null,
        style,
      ]}
    >
      <BlurView
        intensity={Platform.OS === 'android' ? Math.min(intensity, 22) : intensity}
        tint="dark"
        experimentalBlurMethod={
          Platform.OS === 'android' ? 'dimezisBlurView' : undefined
        }
        style={StyleSheet.absoluteFill}
      />
      <View
        style={[
          styles.inner,
          strong && styles.innerStrong,
          contentStyle,
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: RADIUS.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    backgroundColor: 'rgba(15, 22, 36, 0.55)',
  },
  wrapperStrong: {
    borderColor: COLORS.glassBorderStrong,
    backgroundColor: 'rgba(20, 30, 48, 0.72)',
  },
  inner: {
    padding: 18,
    backgroundColor: COLORS.glassFill,
  },
  innerStrong: {
    backgroundColor: COLORS.glassFillStrong,
  },
});
