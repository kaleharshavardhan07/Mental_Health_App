import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, RADIUS, SPACING, SHADOW } from '../theme';

const STATUS_MAP = {
  completed:   { label: 'Completed',   color: COLORS.success, icon: 'checkmark-circle' },
  inProgress:  { label: 'In Progress', color: COLORS.warning, icon: 'time' },
  notStarted:  { label: 'Not Started', color: COLORS.textSecondary, icon: 'ellipse-outline' },
};

function getStatus(test) {
  if (test.subjectiveCompleted) return 'completed';
  if (test.mcqCompleted) return 'inProgress';
  return 'notStarted';
}

export default function TestHistoryCard({ test, onPress }) {
  const status = getStatus(test);
  const { label, color, icon } = STATUS_MAP[status];
  const typeName = test.testType
    ? test.testType.charAt(0).toUpperCase() + test.testType.slice(1)
    : 'Test';
  const date = test.createdAt
    ? new Date(test.createdAt).toLocaleDateString()
    : '';

  const actionLabel = status === 'completed'
    ? 'View Results'
    : status === 'inProgress'
    ? 'Continue'
    : 'Start';

  return (
    <View style={styles.card}>
      <View style={styles.left}>
        <View style={[styles.badge, { backgroundColor: color + '22' }]}>
          <Text style={[styles.badgeText, { color }]}>{typeName}</Text>
        </View>
        <Text style={styles.date}>{date}</Text>
      </View>
      <View style={styles.right}>
        <View style={styles.statusRow}>
          <Ionicons name={icon} size={14} color={color} />
          <Text style={[styles.statusLabel, { color }]}>{label}</Text>
        </View>
        <TouchableOpacity onPress={onPress} style={[styles.actionBtn, { borderColor: COLORS.primary }]}>
          <Text style={styles.actionText}>{actionLabel}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
    ...SHADOW.light,
  },
  left: { flex: 1 },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.xs,
  },
  badgeText: { fontSize: FONTS.sizes.xs, fontWeight: '700' },
  date: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted },
  right: { alignItems: 'flex-end', gap: SPACING.xs },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statusLabel: { fontSize: FONTS.sizes.xs, fontWeight: '600' },
  actionBtn: {
    borderWidth: 1.5,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
  },
  actionText: { fontSize: FONTS.sizes.xs, color: COLORS.primary, fontWeight: '700' },
});
