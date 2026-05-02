import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, StatusBar,
  TouchableOpacity, Modal, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import { COLORS, FONTS, RADIUS, SPACING, SHADOW } from '../theme';
import { getTestTypes } from '../api/tests';

const TEST_ICONS = {
  depression: '😔',
  anxiety:    '😰',
  stress:     '😓',
  ptsd:       '😢',
};

export default function TestSelectScreen({ navigation }) {
  const [testTypes, setTestTypes] = useState([]);
  const [selected, setSelected]   = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTestTypes()
      .then((res) => setTestTypes(res.data.testTypes || []))
      .catch(() => {
        // fallback defaults
        setTestTypes([
          { id: 'depression', name: 'Depression', icon: '😔' },
          { id: 'anxiety',    name: 'Anxiety',    icon: '😰' },
          { id: 'stress',     name: 'OCD',        icon: '😓' },
          { id: 'ptsd',       name: 'PTSD',       icon: '😢' },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  const openConfirm = (type) => {
    setSelected(type);
    setModalVisible(true);
  };

  const startTest = (isRealPatient) => {
    setModalVisible(false);
    if (!selected) return;
    navigation.navigate('MCQTest', { testType: selected.id, verified: isRealPatient });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={[COLORS.gradientStart, COLORS.gradientEnd]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Ionicons name="clipboard-outline" size={40} color={COLORS.white} style={styles.headerIcon} />
        <Text style={styles.headerTitle}>Select Test Type</Text>
        <Text style={styles.headerSub}>Choose the mental health assessment you'd like to take</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.grid}>
          {testTypes.map((type) => (
            <TouchableOpacity
              key={type.id}
              style={styles.typeCard}
              activeOpacity={0.85}
              onPress={() => openConfirm(type)}
            >
              <Text style={styles.typeEmoji}>{type.icon || TEST_ICONS[type.id] || '🧠'}</Text>
              <Text style={styles.typeName}>{type.name}</Text>
              <View style={styles.startRow}>
                <Ionicons name="play-circle" size={16} color={COLORS.primary} />
                <Text style={styles.startText}>Start Test</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.notice}>
          <Ionicons name="information-circle-outline" size={18} color={COLORS.info} />
          <Text style={styles.noticeText}>
            Each test consists of 15 multiple-choice questions followed by 8 video-recorded subjective questions.
            Make sure you have camera and microphone access enabled.
          </Text>
        </View>
      </ScrollView>

      {/* Confirmation Modal — same as the Bootstrap modal in test-select.ejs */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Ionicons name="shield-checkmark-outline" size={22} color={COLORS.primary} />
              <Text style={styles.modalTitle}>Confirm Patient Data</Text>
            </View>

            <Text style={styles.modalBody}>
              You are about to start the{' '}
              <Text style={styles.bold}>{selected?.name}</Text> assessment.
            </Text>
            <Text style={styles.modalSub}>
              For building our dataset, it is important to know whether these answers and video recordings
              belong to a <Text style={styles.bold}>real patient</Text> and are being used with their{' '}
              <Text style={styles.bold}>informed consent</Text>.
            </Text>

            <View style={[styles.warningBox]}>
              <Ionicons name="warning-outline" size={16} color={COLORS.warning} />
              <Text style={styles.warningText}>
                Please select "Yes, real patient" only if:{'\n'}
                • You are recording data from an actual patient.{'\n'}
                • The patient has agreed to use this data for research.
              </Text>
            </View>

            <View style={styles.modalBtns}>
              <AppButton title="Cancel" onPress={() => setModalVisible(false)}
                variant="ghost" style={styles.modalBtn} />
              <AppButton title="No, demo" onPress={() => setModalVisible(false)}
                variant="outline" style={styles.modalBtn} />
              <AppButton title="Yes, real patient" onPress={() => startTest(true)}
                variant="success" style={styles.modalBtn} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 60, paddingBottom: 30, paddingHorizontal: SPACING.xl, alignItems: 'center' },
  backBtn: { position: 'absolute', top: 56, left: SPACING.lg },
  headerIcon: { marginBottom: SPACING.sm },
  headerTitle: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.white, marginBottom: 4 },
  headerSub: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.8)', textAlign: 'center' },
  body: { padding: SPACING.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.lg },
  typeCard: {
    width: '47%',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    alignItems: 'center',
    ...SHADOW.light,
  },
  typeEmoji: { fontSize: 44, marginBottom: SPACING.sm },
  typeName: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.sm },
  startRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  startText: { fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: '600' },
  notice: {
    flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.sm,
    backgroundColor: '#EFF6FF', borderRadius: RADIUS.lg, padding: SPACING.md,
  },
  noticeText: { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.info, lineHeight: 20 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: SPACING.lg },
  modal: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: SPACING.lg, ...SHADOW.medium,
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md },
  modalTitle: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.textPrimary },
  modalBody: { fontSize: FONTS.sizes.base, color: COLORS.textPrimary, marginBottom: SPACING.sm },
  modalSub: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 20, marginBottom: SPACING.md },
  bold: { fontWeight: '700' },
  warningBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.sm,
    backgroundColor: '#FFFBEB', borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.md,
  },
  warningText: { flex: 1, fontSize: FONTS.sizes.xs, color: '#92400E', lineHeight: 18 },
  modalBtns: { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap' },
  modalBtn: { flex: 1, paddingVertical: SPACING.sm },
});
