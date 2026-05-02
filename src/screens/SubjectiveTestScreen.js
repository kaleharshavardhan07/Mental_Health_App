import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, StatusBar,
  TouchableOpacity, Alert, Platform,
} from 'react-native';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AppButton from '../components/AppButton';
import { COLORS, FONTS, RADIUS, SPACING, SHADOW } from '../theme';
import { getSubjectiveTest, completeSubjective, uploadVideo } from '../api/tests';

const READING_TIME  = 14;   // seconds
const RECORDING_TIME = 180; // 3 minutes

export default function SubjectiveTestScreen({ navigation, route }) {
  const { testId } = route.params;

  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [micPermission,    requestMicPermission]    = useMicrophonePermissions();

  const [phase, setPhase]     = useState('permission'); // permission | instructions | reading | recording | done
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ]   = useState(0);
  const [readingLeft,  setReadingLeft]  = useState(READING_TIME);
  const [recordingLeft, setRecordingLeft] = useState(RECORDING_TIME);
  const [isRecording, setIsRecording] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null); // null | 'uploading' | 'done' | 'error'
  const [testType, setTestType] = useState('');
  const [loading, setLoading]   = useState(true);
  const [completing, setCompleting] = useState(false);

  const cameraRef  = useRef(null);
  const readTimer  = useRef(null);
  const recTimer   = useRef(null);

  useEffect(() => {
    getSubjectiveTest(testId)
      .then((res) => {
        setQuestions(res.data.questions || []);
        setTestType(res.data.testType || '');
      })
      .catch(() => Alert.alert('Error', 'Failed to load test'))
      .finally(() => setLoading(false));
    return () => {
      clearInterval(readTimer.current);
      clearInterval(recTimer.current);
    };
  }, [testId]);

  const grantPermissions = async () => {
    const cam = await requestCameraPermission();
    const mic = await requestMicPermission();
    if (cam.granted && mic.granted) {
      setPhase('instructions');
    } else {
      Alert.alert('Permissions required', 'Camera and microphone access are needed for this test.');
    }
  };

  const startTest = () => {
    setPhase('reading');
    beginReadingTimer();
  };

  const beginReadingTimer = () => {
    let left = READING_TIME;
    setReadingLeft(left);
    clearInterval(readTimer.current);
    readTimer.current = setInterval(() => {
      left -= 1;
      setReadingLeft(left);
      if (left <= 0) {
        clearInterval(readTimer.current);
        startRecording();
      }
    }, 1000);
  };

  const startRecording = async () => {
    setPhase('recording');
    setIsRecording(true);
    setUploadStatus(null);
    setRecordingLeft(RECORDING_TIME);
    
    clearInterval(recTimer.current);
    recTimer.current = setInterval(() => {
      setRecordingLeft((prev) => {
        if (prev <= 1) {
          clearInterval(recTimer.current);
          stopRecording();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Give the Native UI Manager a moment to apply the layout changes (like showing the Stop button)
    // before we instruct the native camera to begin recording, which prevents the "stopped before any data" crash.
    setTimeout(async () => {
      try {
        const video = await cameraRef.current?.recordAsync();
        if (video) {
          handleVideoReady(video);
        }
      } catch (e) {
        console.error('recordAsync error', e);
        setIsRecording(false);
      }
    }, 500);
  };

  const stopRecording = async () => {
    clearInterval(recTimer.current);
    setIsRecording(false);
    try {
      await cameraRef.current?.stopRecording();
    } catch (_) {}
  };

  const extendTime = () => setRecordingLeft((t) => t + 60);

  const handleVideoReady = async (video) => {
    setUploadStatus('uploading');
    const duration = RECORDING_TIME - recordingLeft;
    try {
      await uploadVideo(testId, currentQ + 1, duration, video.uri, 'video/mp4');
      setUploadStatus('done');
    } catch (err) {
      setUploadStatus('error');
      console.error('Upload error', err.message);
    }
  };

  const handleNext = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ((q) => q + 1);
      setPhase('reading');
      setUploadStatus(null);
      setReadingLeft(READING_TIME);
      setRecordingLeft(RECORDING_TIME);
      beginReadingTimer();
    }
  };

  const handleComplete = async () => {
    setCompleting(true);
    try {
      await completeSubjective(testId);
      navigation.replace('TestResults', { testId });
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setCompleting(false);
    }
  };

  const fmtTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const totalQ = questions.length;
  const progress = totalQ > 0 ? ((currentQ + 1) / totalQ) * 100 : 0;
  const question = questions[currentQ];

  if (loading) return <View style={styles.center}><Text style={styles.loadText}>Loading…</Text></View>;

  /* ── Permission Screen ── */
  if (phase === 'permission') {
    return (
      <View style={styles.root}>
        <LinearGradient colors={[COLORS.gradientStart, COLORS.gradientEnd]} style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Subjective Video Test</Text>
        </LinearGradient>
        <View style={styles.permissionBody}>
          <Ionicons name="videocam-outline" size={64} color={COLORS.primary} />
          <Text style={styles.permTitle}>Camera & Microphone Required</Text>
          <Text style={styles.permSub}>
            Please grant camera and microphone permissions to continue with the video test.
          </Text>
          <AppButton
            title="Grant Permissions"
            onPress={grantPermissions}
            style={styles.permBtn}
            icon={<Ionicons name="videocam-outline" size={18} color={COLORS.white} />}
          />
        </View>
      </View>
    );
  }

  /* ── Instructions Screen ── */
  if (phase === 'instructions') {
    return (
      <View style={styles.root}>
        <LinearGradient colors={[COLORS.gradientStart, COLORS.gradientEnd]} style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Subjective Video Test</Text>
        </LinearGradient>
        <ScrollView contentContainerStyle={styles.instrBody}>
          <View style={styles.instrCard}>
            <Text style={styles.instrTitle}>How this test works</Text>
            {[
              ['⏱', 'Reading time: You get 14 seconds to read each question.'],
              ['🎥', 'Recording time: You get 3 minutes to answer on video.'],
              ['➕', 'Extend time: You can add +1 minute using the "Extend Time" button.'],
            ].map(([icon, text]) => (
              <View key={text} style={styles.instrRow}>
                <Text style={styles.instrIcon}>{icon}</Text>
                <Text style={styles.instrText}>{text}</Text>
              </View>
            ))}
          </View>
          {/* Mini camera preview */}
          <CameraView ref={cameraRef} style={styles.preview} facing="front" />
          <Text style={styles.previewHint}>Align your face in the camera before starting.</Text>
          <AppButton
            title="OK, Start Test"
            onPress={startTest}
            variant="success"
            style={styles.startBtn}
            icon={<Ionicons name="checkmark-circle-outline" size={18} color={COLORS.white} />}
          />
        </ScrollView>
      </View>
    );
  }

  /* ── Reading / Recording Screens ── */
  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={[COLORS.gradientStart, COLORS.gradientEnd]} style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Subjective Video Test</Text>
          <Text style={styles.headerBadge}>Q {currentQ + 1}/{totalQ}</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.body}>
        {/* Question */}
        <View style={styles.questionCard}>
          <Text style={styles.questionText}>{question?.question}</Text>
        </View>

        {/* Reading timer */}
        {phase === 'reading' && (
          <View style={styles.timerCard}>
            <Ionicons name="time-outline" size={20} color={COLORS.info} />
            <Text style={styles.timerText}>Reading Time: {readingLeft}s</Text>
          </View>
        )}

        {/* Camera + controls */}
        {(phase === 'recording' || phase === 'reading') && (
          <View style={styles.cameraSection}>
            <View style={{ width: '100%', height: 220, marginBottom: 8, borderRadius: 24, overflow: 'hidden' }}>
              <CameraView ref={cameraRef} style={{ flex: 1 }} facing="front" mode="video" />
              {isRecording && (
                <View style={styles.recIndicator}>
                  <View style={styles.recDot} />
                  <Text style={styles.recLabel}>Recording</Text>
                </View>
              )}
            </View>

            {phase === 'recording' && (
              <View style={styles.recControls}>
                <View style={styles.recTimerRow}>
                  <Ionicons name="stopwatch-outline" size={18} color={COLORS.warning} />
                  <Text style={styles.recTimerText}>{fmtTime(recordingLeft)}</Text>
                </View>
                <AppButton
                  title="Stop Recording"
                  onPress={stopRecording}
                  variant="danger"
                  disabled={!isRecording}
                  style={styles.stopBtn}
                  icon={<Ionicons name="stop" size={16} color={COLORS.white} />}
                />
                <AppButton
                  title="Extend Time (+1 min)"
                  onPress={extendTime}
                  variant="outline"
                  style={styles.extendBtn}
                  icon={<Ionicons name="add-circle-outline" size={16} color={COLORS.primary} />}
                />
              </View>
            )}
          </View>
        )}

        {/* Upload status */}
        {uploadStatus === 'uploading' && (
          <View style={styles.statusCard}>
            <Ionicons name="cloud-upload-outline" size={20} color={COLORS.info} />
            <Text style={styles.statusText}>Uploading video…</Text>
          </View>
        )}
        {uploadStatus === 'done' && (
          <View style={[styles.statusCard, { backgroundColor: '#F0FDF4' }]}>
            <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.success} />
            <Text style={[styles.statusText, { color: COLORS.success }]}>Video uploaded successfully!</Text>
          </View>
        )}
        {uploadStatus === 'error' && (
          <View style={[styles.statusCard, { backgroundColor: '#FFF1F2' }]}>
            <Ionicons name="alert-circle-outline" size={20} color={COLORS.danger} />
            <Text style={[styles.statusText, { color: COLORS.danger }]}>Upload failed — continue anyway.</Text>
          </View>
        )}

        {/* Navigation */}
        {(uploadStatus === 'done' || uploadStatus === 'error') && (
          <View style={styles.navRow}>
            {currentQ < totalQ - 1 ? (
              <AppButton
                title="Next Question"
                onPress={handleNext}
                style={{ flex: 1 }}
                icon={<Ionicons name="arrow-forward" size={16} color={COLORS.white} />}
              />
            ) : (
              <AppButton
                title="Complete Test"
                onPress={handleComplete}
                variant="success"
                loading={completing}
                style={{ flex: 1 }}
                icon={<Ionicons name="checkmark-circle-outline" size={16} color={COLORS.white} />}
              />
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadText: { color: COLORS.textSecondary },
  header: { paddingTop: 56, paddingBottom: 16, paddingHorizontal: SPACING.lg },
  backBtn: { marginBottom: SPACING.sm },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  headerTitle: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.white },
  headerBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: SPACING.sm, paddingVertical: 3,
    borderRadius: RADIUS.full, fontSize: FONTS.sizes.xs, color: COLORS.white, fontWeight: '700',
  },
  progressTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: RADIUS.full, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.white, borderRadius: RADIUS.full },
  body: { padding: SPACING.lg },
  questionCard: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg,
    marginBottom: SPACING.md, ...SHADOW.light,
  },
  questionText: { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.textPrimary, lineHeight: 26 },
  timerCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: '#EFF6FF', borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: SPACING.md,
  },
  timerText: { fontSize: FONTS.sizes.base, color: COLORS.info, fontWeight: '700' },
  cameraSection: { marginBottom: SPACING.md },
  camera: { width: '100%', height: 220, borderRadius: RADIUS.xl, overflow: 'hidden', marginBottom: SPACING.sm },
  recIndicator: {
    position: 'absolute', top: SPACING.sm, left: SPACING.sm,
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.sm, paddingVertical: 4,
  },
  recDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.danger },
  recLabel: { fontSize: FONTS.sizes.xs, color: COLORS.white, fontWeight: '700' },
  recControls: { gap: SPACING.sm },
  recTimerRow: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: '#FFFBEB', borderRadius: RADIUS.lg, padding: SPACING.md,
  },
  recTimerText: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.warning },
  stopBtn: {},
  extendBtn: {},
  statusCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: '#EFF6FF', borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: SPACING.md,
  },
  statusText: { fontSize: FONTS.sizes.sm, color: COLORS.info, fontWeight: '600' },
  navRow: { flexDirection: 'row' },
  // Permission screen
  permissionBody: {
    flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl,
  },
  permTitle: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.textPrimary, textAlign: 'center', marginTop: SPACING.md },
  permSub: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 22, marginVertical: SPACING.lg },
  permBtn: { alignSelf: 'stretch' },
  // Instructions
  instrBody: { padding: SPACING.lg },
  instrCard: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg,
    marginBottom: SPACING.lg, ...SHADOW.light,
  },
  instrTitle: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.md },
  instrRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.sm },
  instrIcon: { fontSize: 18, width: 26 },
  instrText: { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 20 },
  preview: { width: '100%', height: 200, borderRadius: RADIUS.xl, overflow: 'hidden', marginBottom: SPACING.sm },
  previewHint: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, textAlign: 'center', marginBottom: SPACING.lg },
  startBtn: {},
});
