import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, Dimensions, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import { COLORS, FONTS, RADIUS, SPACING } from '../theme';

const { width } = Dimensions.get('window');

const FEATURES = [
  {
    icon: 'clipboard-outline',
    title: 'MCQ Assessment',
    desc: 'Answer 15 carefully designed multiple-choice questions to assess your mental health status.',
    color: COLORS.primary,
  },
  {
    icon: 'videocam-outline',
    title: 'Video Responses',
    desc: 'Record personalized video responses to subjective questions for deeper insights.',
    color: COLORS.accent,
  },
  {
    icon: 'shield-checkmark-outline',
    title: 'Secure & Private',
    desc: 'Your data is encrypted and stored securely. Your privacy is our priority.',
    color: COLORS.info,
  },
];

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
        {/* ── Hero ── */}
        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.gradientEnd]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroIconWrap}>
            <Ionicons name="heart-circle" size={90} color="rgba(255,255,255,0.18)" />
          </View>
          <Ionicons name="heart-circle-outline" size={48} color={COLORS.white} style={styles.mainIcon} />
          <Text style={styles.heroTitle}>Mental Health{'\n'}Assessment</Text>
          <Text style={styles.heroSub}>
            Take a comprehensive assessment to understand your mental health better.
            Our platform combines evidence-based questionnaires with personalized video responses.
          </Text>
          <View style={styles.heroBtns}>
            <AppButton
              title="Get Started"
              onPress={() => navigation.navigate('Signup')}
              style={styles.heroBtn}
              icon={<Ionicons name="person-add-outline" size={18} color={COLORS.primary} />}
              variant="ghost"
              textStyle={{ color: COLORS.white }}
            />
            <AppButton
              title="Login"
              onPress={() => navigation.navigate('Login')}
              style={[styles.heroBtn, styles.outlineBtn]}
              variant="outline"
              textStyle={{ color: COLORS.white }}
            />
          </View>
        </LinearGradient>

        {/* ── How It Works ── */}
        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>How It Works</Text>
          <Text style={styles.sectionSub}>Simple, secure, and comprehensive mental health assessment</Text>
          {FEATURES.map((f) => (
            <View key={f.title} style={styles.featureCard}>
              <View style={[styles.featureIcon, { backgroundColor: f.color + '18' }]}>
                <Ionicons name={f.icon} size={28} color={f.color} />
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>{f.title}</Text>
                <Text style={styles.featureDesc}>{f.desc}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  hero: {
    paddingTop: 70,
    paddingBottom: 50,
    paddingHorizontal: SPACING.xl,
    minHeight: 420,
    overflow: 'hidden',
  },
  heroIconWrap: {
    position: 'absolute', top: 30, right: -20,
  },
  mainIcon: { marginBottom: SPACING.md },
  heroTitle: {
    fontSize: FONTS.sizes.hero,
    fontWeight: '800',
    color: COLORS.white,
    lineHeight: 44,
    marginBottom: SPACING.md,
  },
  heroSub: {
    fontSize: FONTS.sizes.base,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 22,
    marginBottom: SPACING.xl,
  },
  heroBtns: { flexDirection: 'row', gap: SPACING.sm },
  heroBtn: {
    flex: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  outlineBtn: { borderColor: 'rgba(255,255,255,0.6)' },
  featuresSection: {
    padding: SPACING.lg,
    paddingTop: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  sectionSub: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  featureIcon: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  featureText: { flex: 1 },
  featureTitle: {
    fontSize: FONTS.sizes.base,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  featureDesc: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});
