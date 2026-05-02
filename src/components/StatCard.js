import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING, SHADOW } from '../theme';

export default function StatCard({ icon, value, label, color = COLORS.primary }) {
  return (
    <View style={styles.card}>
      <Text style={[styles.icon]}>{icon}</Text>
      <Text style={[styles.value, { color }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    marginHorizontal: SPACING.xs,
    ...SHADOW.light,
  },
  icon: { fontSize: 28, marginBottom: SPACING.xs },
  value: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '800',
    marginBottom: 2,
  },
  label: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
