import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, StatusBar, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AppButton from '../components/AppButton';
import { COLORS, FONTS, RADIUS, SPACING } from '../theme';
import { useAuth } from '../context/AuthContext';

const INFO_ITEMS = [
  {
    icon: 'videocam-outline',
    title: 'What we collect',
    color: COLORS.info,
    bg: '#EFF6FF',
    items: [
      'Video and audio recordings during subjective tests',
      'Your responses to assessment questions',
      'Basic account information needed to manage your test',
    ],
  },
  {
    icon: 'information-circle-outline',
    title: 'Why we collect it',
    color: COLORS.warning,
    bg: '#FFFBEB',
    body: 'We use video/audio and responses to evaluate your assessment. Your data is stored securely and used only for this project.',
  },
  {
    icon: 'lock-closed-outline',
    title: 'Your control',
    color: COLORS.textSecondary,
    bg: '#F8FAFC',
    body: 'You can stop the test at any time. If you do not agree, please do not proceed.',
  },
];

export default function ConsentScreen({ navigation }) {
  const { acceptConsent, logout, loading } = useAuth();

  const handleAccept = async () => {
    try {
      await acceptConsent();
      navigation.reset({ index: 0, routes: [{ name: 'Dashboard' }] });
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  const handleDecline = async () => {
    await logout();
    navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={[COLORS.gradientStart, COLORS.gradientEnd]} style={styles.header}>
        <Ionicons name="shield-checkmark" size={48} color={COLORS.white} style={styles.headerIcon} />
        <Text style={styles.headerTitle}>Informed Consent</Text>
      </LinearGradient>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
        <Text style={styles.intro}>
          To continue, please review and accept this consent for data collection during your assessment.
        </Text>

        {INFO_ITEMS.map((item) => (
          <View key={item.title} style={[styles.infoCard, { backgroundColor: item.bg }]}>
            <View style={styles.infoHeader}>
              <Ionicons name={item.icon} size={20} color={item.color} />
              <Text style={[styles.infoTitle, { color: item.color }]}>{item.title}</Text>
            </View>
            {item.items ? (
              item.items.map((line) => (
                <View key={line} style={styles.bulletRow}>
                  <Text style={styles.bullet}>•</Text>
                  <Text style={styles.bulletText}>{line}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.infoBody}>{item.body}</Text>
            )}
          </View>
        ))}

        <AppButton
          title="I Accept"
          onPress={handleAccept}
          loading={loading}
          variant="success"
          style={styles.acceptBtn}
          icon={<Ionicons name="checkmark-circle-outline" size={18} color={COLORS.white} />}
        />
        <AppButton
          title="Decline & Logout"
          onPress={handleDecline}
          variant="ghost"
          style={styles.declineBtn}
          textStyle={{ color: COLORS.textSecondary }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 70, paddingBottom: 30, alignItems: 'center', paddingHorizontal: SPACING.xl },
  headerIcon: { marginBottom: SPACING.sm },
  headerTitle: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.white },
  body: { flex: 1 },
  bodyContent: { padding: SPACING.lg },
  intro: {
    fontSize: FONTS.sizes.base, color: COLORS.textSecondary,
    lineHeight: 22, marginBottom: SPACING.lg,
  },
  infoCard: {
    borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.sm,
  },
  infoHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  infoTitle: { fontSize: FONTS.sizes.base, fontWeight: '700' },
  bulletRow: { flexDirection: 'row', marginBottom: 4 },
  bullet: { marginRight: SPACING.xs, color: COLORS.textSecondary },
  bulletText: { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 20 },
  infoBody: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, lineHeight: 20 },
  acceptBtn: { marginTop: SPACING.lg },
  declineBtn: { marginTop: SPACING.sm },
});
