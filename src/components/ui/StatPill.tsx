import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS } from '../../theme/tokens';

interface StatPillProps {
  label: string;
  value: string;
  accent?: string;
}

export function StatPill({ label, value, accent = COLORS.emerald }: StatPillProps) {
  return (
    <View style={styles.container}>
      <View style={[styles.dot, { backgroundColor: accent }]} />
      <Text style={styles.value} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minWidth: 96,
    backgroundColor: COLORS.glassFill,
    borderRadius: RADIUS.cardSm,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  value: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
