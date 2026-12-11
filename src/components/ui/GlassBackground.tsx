import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../../theme/tokens';

interface GlassBackgroundProps {
  children: React.ReactNode;
}

export function GlassBackground({ children }: GlassBackgroundProps) {
  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#060A11', '#0B1322', '#070B12']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Ambient Samsung Health emerald glow */}
      <LinearGradient
        colors={['rgba(0, 210, 133, 0.22)', 'rgba(0, 210, 133, 0)']}
        style={[styles.orb, styles.orbTopRight]}
      />
      {/* Ambient One UI blue glow */}
      <LinearGradient
        colors={['rgba(62, 145, 255, 0.22)', 'rgba(62, 145, 255, 0)']}
        style={[styles.orb, styles.orbBottomLeft]}
      />
      {/* Subtle violet depth orb */}
      <LinearGradient
        colors={['rgba(155, 123, 255, 0.12)', 'rgba(155, 123, 255, 0)']}
        style={[styles.orb, styles.orbCenter]}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgBase,
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
  },
  orbTopRight: {
    width: 300,
    height: 300,
    top: -80,
    right: -90,
  },
  orbBottomLeft: {
    width: 340,
    height: 340,
    bottom: -100,
    left: -110,
  },
  orbCenter: {
    width: 240,
    height: 240,
    top: '38%',
    right: -70,
  },
});
