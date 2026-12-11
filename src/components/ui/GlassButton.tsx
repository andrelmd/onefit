import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../../theme/tokens';

type ButtonVariant = 'primary' | 'secondary' | 'blue' | 'danger' | 'ghost';

interface GlassButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}

export function GlassButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  style,
  compact = false,
}: GlassButtonProps) {
  const handlePress = () => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress();
  };

  const textColor =
    variant === 'primary'
      ? '#041A11'
      : variant === 'danger'
        ? COLORS.danger
        : COLORS.textPrimary;

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        compact && styles.compact,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'blue' && styles.blue,
        variant === 'danger' && styles.danger,
        variant === 'ghost' && styles.ghost,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon ? (
        <Ionicons
          name={icon}
          size={compact ? 16 : 18}
          color={textColor}
          style={styles.icon}
        />
      ) : null}
      <Text
        style={[
          styles.label,
          compact && styles.labelCompact,
          { color: textColor },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  compact: {
    paddingVertical: 9,
    paddingHorizontal: 14,
  },
  primary: {
    backgroundColor: COLORS.emerald,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  blue: {
    backgroundColor: COLORS.blue,
    borderColor: 'rgba(255, 255, 255, 0.24)',
  },
  secondary: {
    backgroundColor: COLORS.glassFillStrong,
    borderColor: COLORS.glassBorderStrong,
  },
  danger: {
    backgroundColor: COLORS.dangerSoft,
    borderColor: 'rgba(255, 92, 114, 0.4)',
  },
  ghost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.45,
  },
  icon: {
    marginRight: 7,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  labelCompact: {
    fontSize: 13,
  },
});
