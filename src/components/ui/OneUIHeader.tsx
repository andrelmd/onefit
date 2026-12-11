import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, SPACING } from '../../theme/tokens';

interface OneUIHeaderProps {
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}

export function OneUIHeader({ title, subtitle, rightSlot }: OneUIHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.textBlock}>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        <Text style={styles.title}>{title}</Text>
      </View>
      {rightSlot ? <View style={styles.right}>{rightSlot}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: 18,
    paddingBottom: 14,
  },
  textBlock: {
    flex: 1,
    paddingRight: 12,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.emerald,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.6,
  },
  right: {
    marginBottom: 2,
  },
});
