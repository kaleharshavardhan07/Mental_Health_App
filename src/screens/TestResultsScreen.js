import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, StatusBar, TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import { COLORS, FONTS, RADIUS, SPACING, SHADOW } from '../theme';
import { getResults } from '../api/tests';

function ScoreBar({ percentage }) {
  const color =
    percentage < 25 ? COLORS.success :
    percentage < 50 ? COLORS.info :
    percentage < 75 ? COLORS.warning : COLORS.danger;
  return (
    <View style={styles.scoreBarWrap}>
      <View style={styles.scoreBarTrack}>
        <View style={[styles.scoreBarFill, { width: `${Math.min(percentage, 100)}%`, backgroundColor: color }]} />
      </View>
      <Text style={[styles.scoreBarPct, { color }]}>{percentage.toFixed(1)}%</Text>
    </View>
  );
}

function getInterpretation(pct) {
  if (pct < 25) return 'Your score suggests minimal symptoms. However, if you are experiencing concerns, please consult with a mental health professional.';
  if (pct < 50) return 'Your score indicates mild symptoms. Consider speaking with a healthcare provider about your mental health.';
  if (pct < 75) return 'Your score suggests moderate symptoms. We recommend consulting with a mental health professional for further evaluation.';
  return 'Your score indicates significant symptoms. Please consider seeking professional mental health support as soon as possible.';
}

function getScoreColor(score) {
  if (score === 0) return COLORS.success;
  if (score === 1) return COLORS.info;
  if (score === 2) return COLORS.warning;
  return COLORS.danger;
}

export default function TestResultsScreen({ navigation, route }) {
  const { testId } = route.params;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getResults(testId)
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [testId]);

  if (loading || !data) {
    return <View style={styles.center}><Text style={styles.loadText}>Loading results…</Text></View>;
  }

  const { test, totalScore, maxScore, percentage, responses } = data;
  const typeName = test?.testType
    ? test.testType.charAt(0).toUpperCase() + test.testType.slice(1)
    : 'Test';

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={[COLORS.gradientStart, COLORS.gradientEnd]} style={styles.header}>
        <View style={styles.headerTop}>
          <Ionicons name="clipboard-outline" size={36} color={COLORS.white} />
          <Text style={styles.headerTitle}>Test Results</Text>
        </View>
        <View style={styles.headerMeta}>
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>{typeName}</Text>
          </View>
          <Text style={styles.completedDate}>
            Completed on {test?.completedAt ? new Date(test.completedAt).toLocaleDateString() : '—'}
          </Text>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.body}>
        {/* Score Summary */}
        <View style={styles.scoreRow}>
          {[
            { icon: '🏆', label: 'Total Score',    value: `${totalScore}/${maxScore}`, color: COLORS.warning },
            { icon: '📊', label: 'Percentage',     value: `${percentage?.toFixed(1)}%`, color: COLORS.primary },
            { icon: '🎥', label: 'Video Responses', value: `${responses?.length || 0}`, color: COLORS.success },
          ].map((s) => (
            <View key={s.label} style={styles.scoreCard}>
              <Text style={styles.scoreEmoji}>{s.icon}</Text>
              <Text style={[styles.scoreValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.scoreLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        <ScoreBar percentage={percentage || 0} />

        {/* Interpretation */}
        <View style={styles.interpretCard}>
          <View style={styles.interpretHeader}>
            <Ionicons name="information-circle-outline" size={20} color={COLORS.info} />
            <Text style={styles.interpretTitle}>Score Interpretation</Text>
          </View>
          <Text style={styles.interpretText}>{getInterpretation(percentage || 0)}</Text>
        </View>

        {/* MCQ Answers */}
        <Text style={styles.sectionTitle}>MCQ Answers Summary</Text>
        <View style={styles.tableCard}>
          <View style={styles.tableHeader}>
            {['Question', 'Answer', 'Score'].map((h) => (
              <Text key={h} style={styles.tableHeadCell}>{h}</Text>
            ))}
          </View>
          {(test?.mcqAnswers || []).map((ans, i) => (
            <View key={i} style={[styles.tableRow, i % 2 === 0 && styles.tableRowAlt]}>
              <Text style={styles.tableCell}>Q{i + 1}</Text>
              <Text style={[styles.tableCell, styles.answerCell]} numberOfLines={2}>{ans.answer}</Text>
              <View style={[styles.scoreBadge, { backgroundColor: getScoreColor(ans.score) + '22' }]}>
                <Text style={[styles.scoreBadgeText, { color: getScoreColor(ans.score) }]}>{ans.score}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Video Responses */}
        <Text style={styles.sectionTitle}>Video Responses</Text>
        {!responses || responses.length === 0 ? (
          <Text style={styles.noResponses}>No video responses recorded.</Text>
        ) : (
          <View style={styles.responsesGrid}>
            {responses.map((r, i) => (
              <View key={i} style={styles.responseCard}>
                <Text style={styles.responseQ}>Question {r.questionId}</Text>
                <Text style={styles.responseMeta}>
                  Duration: {Math.floor(r.recordingDuration / 60)}:{((r.recordingDuration % 60) + '').padStart(2, '0')}
                </Text>
                <Text style={styles.responseMeta}>
                  Recorded: {r.timestamp ? new Date(r.timestamp).toLocaleString() : '—'}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Actions */}
        <View style={styles.actionsRow}>
          <AppButton
            title="Back to Dashboard"
            onPress={() => navigation.navigate('Dashboard')}
            variant="outline"
            style={styles.actionBtn}
            icon={<Ionicons name="arrow-back" size={16} color={COLORS.primary} />}
          />
          <AppButton
            title="New Test"
            onPress={() => navigation.navigate('TestSelect')}
            style={styles.actionBtn}
            icon={<Ionicons name="add-circle-outline" size={16} color={COLORS.white} />}
          />
        </View>

        {/* Important notice */}
        <View style={styles.warningNotice}>
          <Ionicons name="warning-outline" size={16} color={COLORS.warning} />
          <Text style={styles.warningText}>
            <Text style={{ fontWeight: '700' }}>Important: </Text>
            This assessment is for informational purposes only and is not a substitute for professional medical advice,
            diagnosis, or treatment. If you're experiencing a mental health crisis, please contact a professional immediately.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadText: { color: COLORS.textSecondary },
  header: { paddingTop: 60, paddingBottom: 24, paddingHorizontal: SPACING.lg },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  headerTitle: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.white },
  headerMeta: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  typeBadge: { backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: RADIUS.full, paddingHorizontal: SPACING.sm, paddingVertical: 3 },
  typeBadgeText: { fontSize: FONTS.sizes.xs, fontWeight: '700', color: COLORS.white },
  completedDate: { fontSize: FONTS.sizes.xs, color: 'rgba(255,255,255,0.8)' },
  body: { padding: SPACING.lg },
  scoreRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  scoreCard: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: SPACING.md, alignItems: 'center', ...SHADOW.light,
  },
  scoreEmoji: { fontSize: 26, marginBottom: 4 },
  scoreValue: { fontSize: FONTS.sizes.lg, fontWeight: '800', marginBottom: 2 },
  scoreLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, textAlign: 'center' },
  scoreBarWrap: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md },
  scoreBarTrack: { flex: 1, height: 10, backgroundColor: COLORS.border, borderRadius: RADIUS.full, overflow: 'hidden' },
  scoreBarFill: { height: '100%', borderRadius: RADIUS.full },
  scoreBarPct: { fontSize: FONTS.sizes.sm, fontWeight: '700', width: 48, textAlign: 'right' },
  interpretCard: { backgroundColor: '#EFF6FF', borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.lg },
  interpretHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  interpretTitle: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.info },
  interpretText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 20 },
  sectionTitle: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.sm, marginTop: SPACING.md },
  tableCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, overflow: 'hidden', ...SHADOW.light, marginBottom: SPACING.md },
  tableHeader: { flexDirection: 'row', backgroundColor: COLORS.primary, padding: SPACING.sm },
  tableHeadCell: { flex: 1, fontSize: FONTS.sizes.xs, fontWeight: '700', color: COLORS.white },
  tableRow: { flexDirection: 'row', padding: SPACING.sm, alignItems: 'center' },
  tableRowAlt: { backgroundColor: '#F8FAFC' },
  tableCell: { flex: 1, fontSize: FONTS.sizes.xs, color: COLORS.textPrimary },
  answerCell: { flex: 2 },
  scoreBadge: { borderRadius: RADIUS.full, paddingHorizontal: SPACING.sm, paddingVertical: 2 },
  scoreBadgeText: { fontSize: FONTS.sizes.xs, fontWeight: '700' },
  noResponses: { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, marginBottom: SPACING.md },
  responsesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.md },
  responseCard: {
    width: '47%', backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: SPACING.md, ...SHADOW.light,
  },
  responseQ: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  responseMeta: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  actionsRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  actionBtn: { flex: 1 },
  warningNotice: {
    flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.sm,
    backgroundColor: '#FFFBEB', borderRadius: RADIUS.lg, padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  warningText: { flex: 1, fontSize: FONTS.sizes.xs, color: '#92400E', lineHeight: 18 },
});
