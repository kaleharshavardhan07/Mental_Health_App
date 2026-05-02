import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, StatusBar, Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import { COLORS, FONTS, RADIUS, SPACING } from '../theme';
import { useAuth } from '../context/AuthContext';

const GENDER_OPTIONS = ['', 'Male', 'Female', 'Other', 'Prefer not to say'];

export default function SignupScreen({ navigation }) {
  const { signup, loading } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', age: '', gender: '' });
  const [errors, setErrors] = useState({});

  const set = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  const validate = () => {
    const e = {};
    if (!form.name.trim())    e.name = 'Full name is required';
    if (!form.email.trim())   e.email = 'Email is required';
    if (!form.password)       e.password = 'Password is required';
    if (form.password.length < 6) e.password = 'Minimum 6 characters';
    if (!form.age)            e.age = 'Age is required';
    if (!form.gender)         e.gender = 'Please select a gender';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignup = async () => {
    if (!validate()) return;
    try {
      await signup(form.name.trim(), form.email.trim(), form.password, parseInt(form.age), form.gender);
      navigation.reset({ index: 0, routes: [{ name: 'Consent' }] });
    } catch (err) {
      Alert.alert('Sign Up Failed', err.message);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={[COLORS.gradientStart, COLORS.gradientEnd]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Ionicons name="person-add-outline" size={48} color={COLORS.white} style={styles.headerIcon} />
        <Text style={styles.headerTitle}>Create Account</Text>
        <Text style={styles.headerSub}>Join us to start your mental health journey</Text>
      </LinearGradient>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <AppInput label="Full Name" value={form.name} onChangeText={set('name')}
            placeholder="John Doe" error={errors.name} />
          <AppInput label="Email Address" value={form.email} onChangeText={set('email')}
            keyboardType="email-address" autoCapitalize="none"
            placeholder="you@example.com" error={errors.email} />
          <AppInput label="Password" value={form.password} onChangeText={set('password')}
            secureTextEntry placeholder="Min. 6 characters" error={errors.password} />

          <View style={styles.row}>
            <View style={styles.halfField}>
              <AppInput label="Age" value={form.age} onChangeText={set('age')}
                keyboardType="numeric" placeholder="25" error={errors.age} />
            </View>
            <View style={styles.halfField}>
              <Text style={styles.pickerLabel}>Gender</Text>
              <View style={[styles.pickerWrap, errors.gender && styles.pickerError]}>
                <Picker selectedValue={form.gender} onValueChange={set('gender')} style={styles.picker}>
                  {GENDER_OPTIONS.map((g) => (
                    <Picker.Item key={g} label={g || 'Select...'} value={g} />
                  ))}
                </Picker>
              </View>
              {errors.gender ? <Text style={styles.errorText}>{errors.gender}</Text> : null}
            </View>
          </View>

          <AppButton title="Create Account" onPress={handleSignup} loading={loading}
            style={styles.submitBtn}
            icon={<Ionicons name="person-add-outline" size={18} color={COLORS.white} />}
          />
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.link}> Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 60, paddingBottom: 36, paddingHorizontal: SPACING.xl, alignItems: 'center' },
  backBtn: { position: 'absolute', top: 56, left: SPACING.lg },
  headerIcon: { marginBottom: SPACING.sm },
  headerTitle: { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.white, marginBottom: 4 },
  headerSub: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.8)' },
  body: { flex: 1 },
  bodyContent: { padding: SPACING.lg, paddingTop: SPACING.xl },
  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, shadowRadius: 16, elevation: 5,
  },
  row: { flexDirection: 'row', gap: SPACING.sm },
  halfField: { flex: 1 },
  pickerLabel: {
    fontSize: FONTS.sizes.sm, fontWeight: '600',
    color: COLORS.textPrimary, marginBottom: SPACING.xs,
  },
  pickerWrap: {
    borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md, backgroundColor: COLORS.white, overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  pickerError: { borderColor: COLORS.danger },
  picker: { height: 48 },
  errorText: { fontSize: FONTS.sizes.xs, color: COLORS.danger, marginTop: -SPACING.sm, marginBottom: SPACING.sm },
  submitBtn: { marginTop: SPACING.xs },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.md },
  footerText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary },
  link: { fontSize: FONTS.sizes.sm, color: COLORS.primary, fontWeight: '700' },
});
