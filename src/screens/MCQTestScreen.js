import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, StatusBar,
  TouchableOpacity, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import { COLORS, FONTS, RADIUS, SPACING, SHADOW } from '../theme';
import { getMCQTest, submitMCQ, skipMCQ } from '../api/tests';

export default function MCQTestScreen({ navigation, route }) {
  const { testType, verified = false } = route.params;

  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ]   = useState(0);
  const [answers, setAnswers]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getMCQTest(testType, verified)
      .then((res) => {
        const qs = res.data.questions || [];
        setQuestions(qs);
        setAnswers(new Array(qs.length).fill(null));
      })
      .catch(() => Alert.alert('Error', 'Failed to load questions'))
      .finally(() => setLoading(false));
  }, [testType]);

  const totalQ = questions.length;
  const question = questions[currentQ];
  const progress = totalQ > 0 ? ((currentQ + 1) / totalQ) * 100 : 0;

  const selectAnswer = (option) => {
    const updated = [...answers];
    updated[currentQ] = option;
    setAnswers(updated);
  };

  const handleNext = () => {
    if (!answers[currentQ]) {
      Alert.alert('Please select an answer before proceeding.');
      return;
    }
    setCurrentQ((q) => q + 1);
  };

  const handlePrev = () => setCurrentQ((q) => q - 1);

  const handleSkip = () => {
    Alert.alert(
      'Skip MCQ',
      'Are you sure you want to skip the MCQ section and proceed directly to the video test?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Skip', onPress: async () => {
            setSubmitting(true);
            try {
              const res = await skipMCQ(testType, verified);
              navigation.replace('SubjectiveTest', { testId: res.data.testId });
            } catch (err) {
              Alert.alert('Error', err.message);
            } finally {
              setSubmitting(false);
            }
          },
        },
      ]
    );
  };

  const handleSubmit = async () => {
    if (answers.some((a) => a === null)) {
      Alert.alert('Please answer all questions before submitting.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitMCQ(testType, answers, verified);
      navigation.replace('SubjectiveTest', { testId: res.data.testId });
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading questions…</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      {/* Header */}
      <LinearGradient colors={[COLORS.gradientStart, COLORS.gradientEnd]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>MCQ Assessment</Text>
          <Text style={styles.headerBadge}>
            Question {currentQ + 1}/{totalQ}
          </Text>
        </View>
        {/* Progress bar */}
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {question && (
          <View style={styles.card}>
            <Text style={styles.questionText}>{question.question}</Text>
            <View style={styles.options}>
              {question.options.map((opt) => {
                const selected = answers[currentQ] === opt;
                return (
                  <TouchableOpacity
                    key={opt}
                    style={[styles.optionItem, selected && styles.optionSelected]}
                    onPress={() => selectAnswer(opt)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.radio, selected && styles.radioSelected]}>
                      {selected && <View style={styles.radioDot} />}
                    </View>
                    <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                      {opt}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* Navigation Buttons */}
        <View style={styles.navRow}>
          {currentQ > 0 && (
            <AppButton title="Previous" onPress={handlePrev} variant="outline"
              style={styles.navBtn}
              icon={<Ionicons name="arrow-back" size={16} color={COLORS.primary} />}
            />
          )}
          <AppButton
            title="Skip to Video"
            onPress={handleSkip}
            variant="warning"
            loading={submitting}
            style={[styles.navBtn, styles.skipBtn]}
            icon={<Ionicons name="play-skip-forward-outline" size={16} color={COLORS.white} />}
          />
          {currentQ < totalQ - 1 ? (
            <AppButton title="Next" onPress={handleNext} style={styles.navBtn}
              icon={<Ionicons name="arrow-forward" size={16} color={COLORS.white} />}
            />
          ) : (
            <AppButton title="Submit Test" onPress={handleSubmit} variant="success"
              loading={submitting} style={styles.navBtn}
              icon={<Ionicons name="checkmark-circle-outline" size={16} color={COLORS.white} />}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: COLORS.textSecondary },
  header: { paddingTop: 56, paddingBottom: 20, paddingHorizontal: SPACING.lg },
  backBtn: { marginBottom: SPACING.sm },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  headerTitle: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.white },
  headerBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: SPACING.sm, paddingVertical: 3,
    borderRadius: RADIUS.full,
    fontSize: FONTS.sizes.xs, color: COLORS.white, fontWeight: '700',
  },
  progressTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: RADIUS.full, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.white, borderRadius: RADIUS.full },
  body: { padding: SPACING.lg },
  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: SPACING.lg, ...SHADOW.light, marginBottom: SPACING.lg,
  },
  questionText: {
    fontSize: FONTS.sizes.md, fontWeight: '700',
    color: COLORS.textPrimary, lineHeight: 26, marginBottom: SPACING.lg,
  },
  options: { gap: SPACING.sm },
  optionItem: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md, padding: SPACING.md,
    backgroundColor: COLORS.background,
  },
  optionSelected: { borderColor: COLORS.primary, backgroundColor: '#EEF2FF' },
  radio: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },
  radioSelected: { borderColor: COLORS.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  optionText: { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.textPrimary },
  optionTextSelected: { color: COLORS.primary, fontWeight: '600' },
  navRow: { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap' },
  navBtn: { flex: 1 },
  skipBtn: { flexBasis: '100%' },
});
