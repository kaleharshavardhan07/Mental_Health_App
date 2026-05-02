import React from 'react';
import {
  TouchableOpacity, Text, StyleSheet, ActivityIndicator, View,
} from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING, SHADOW } from '../theme';

export default function AppButton({
  title, onPress, variant = 'primary', loading = false,
  disabled = false, style, textStyle, icon,
}) {
  const variantStyles = {
    primary: { bg: COLORS.primary, text: COLORS.white, border: COLORS.primary },
    outline: { bg: 'transparent', text: COLORS.primary, border: COLORS.primary },
    danger:  { bg: COLORS.danger,  text: COLORS.white,  border: COLORS.danger  },
    success: { bg: COLORS.success, text: COLORS.white,  border: COLORS.success },
    warning: { bg: COLORS.warning, text: COLORS.white,  border: COLORS.warning },
    ghost:   { bg: 'transparent', text: COLORS.textSecondary, border: 'transparent' },
  };
  const v = variantStyles[variant] || variantStyles.primary;
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.btn,
        { backgroundColor: v.bg, borderColor: v.border },
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.text} size="small" />
      ) : (
        <View style={styles.row}>
          {icon && <View style={styles.iconWrap}>{icon}</View>}
          <Text style={[styles.label, { color: v.text }, textStyle]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: SPACING.md - 2,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.light,
  },
  disabled: { opacity: 0.55 },
  label: {
    fontSize: FONTS.sizes.base,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  iconWrap: { marginRight: SPACING.sm },
});
