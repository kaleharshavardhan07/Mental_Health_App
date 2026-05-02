import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, StatusBar,
  RefreshControl, TouchableOpacity, Alert, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import StatCard from '../components/StatCard';
import TestHistoryCard from '../components/TestHistoryCard';
import AppButton from '../components/AppButton';
import { COLORS, FONTS, RADIUS, SPACING } from '../theme';
import { getDashboard } from '../api/tests';
import { useAuth } from '../context/AuthContext';

export default function DashboardScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [tests, setTests] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await getDashboard();
      setTests(res.data.tests || []);
    } catch (err) {
      // silently fail on first load
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to logout?')) {
        logout().then(() => navigation.reset({ index: 0, routes: [{ name: 'Home' }] }));
      }
      return;
    }

    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout', style: 'destructive',
        onPress: async () => {
          await logout();
          navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
        },
      },
    ]);
  };

  const handleTestAction = (test) => {
    if (test.subjectiveCompleted) {
      navigation.navigate('TestResults', { testId: test._id });
    } else if (test.mcqCompleted) {
      navigation.navigate('SubjectiveTest', { testId: test._id });
    } else {
      navigation.navigate('MCQTest', { testType: test.testType });
    }
  };

  const totalTests     = tests.length;
  const completed      = tests.filter((t) => t.subjectiveCompleted).length;
  const inProgress     = tests.filter((t) => t.mcqCompleted && !t.subjectiveCompleted).length;
  const testTypes      = new Set(tests.map((t) => t.testType)).size;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <LinearGradient colors={[COLORS.gradientStart, COLORS.gradientEnd]} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Dashboard</Text>
            <Text style={styles.welcomeText}>
              Welcome back, {user?.name || 'User'}!
            </Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={22} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        {/* Stat Cards */}
        <View style={styles.statsRow}>
          <StatCard icon="📋" value={totalTests}   label="Total Tests"  color={COLORS.primary} />
          <StatCard icon="✅" value={completed}    label="Completed"    color={COLORS.success} />
          <StatCard icon="⏳" value={inProgress}   label="In Progress"  color={COLORS.warning} />
          <StatCard icon="💊" value={testTypes}    label="Test Types"   color={COLORS.danger}  />
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        {/* New Test Button */}
        <AppButton
          title="Start New Test"
          onPress={() => navigation.navigate('TestSelect')}
          style={styles.newTestBtn}
          icon={<Ionicons name="add-circle-outline" size={20} color={COLORS.white} />}
        />

        {/* Recent Tests */}
        <View style={styles.sectionHeader}>
          <Ionicons name="time-outline" size={18} color={COLORS.textPrimary} />
          <Text style={styles.sectionTitle}>Recent Tests</Text>
        </View>

        {tests.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>No tests yet</Text>
            <Text style={styles.emptySub}>Start your first assessment to see results here.</Text>
            <AppButton
              title="Take Your First Test"
              onPress={() => navigation.navigate('TestSelect')}
              style={styles.emptyBtn}
              icon={<Ionicons name="clipboard-outline" size={18} color={COLORS.white} />}
            />
          </View>
        ) : (
          tests.map((test) => (
            <TestHistoryCard
              key={test._id}
              test={test}
              onPress={() => handleTestAction(test)}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 56, paddingBottom: 30, paddingHorizontal: SPACING.lg },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SPACING.lg },
  greeting: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.white },
  welcomeText: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  logoutBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: RADIUS.full,
    padding: SPACING.sm,
  },
  statsRow: { flexDirection: 'row', marginHorizontal: -SPACING.xs },
  body: { flex: 1 },
  bodyContent: { padding: SPACING.lg },
  newTestBtn: { marginBottom: SPACING.lg },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  sectionTitle: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.textPrimary },
  emptyState: {
    alignItems: 'center', paddingVertical: SPACING.xxl,
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg,
  },
  emptyIcon: { fontSize: 52, marginBottom: SPACING.sm },
  emptyTitle: { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  emptySub: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, textAlign: 'center', marginBottom: SPACING.lg },
  emptyBtn: { alignSelf: 'stretch' },
});
