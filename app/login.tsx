import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../src/components/Button';
import { COLORS, DEMO_CREDENTIALS } from '../src/constants';
import { useApp } from '../src/context/AppContext';

export default function LoginScreen() {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError('');
    setLoading(true);
    const success = await login(email.trim(), password);
    setLoading(false);
    if (!success) {
      setError('Invalid email or password');
      return;
    }
    router.replace('/');
  }

  function quickLogin(credEmail: string, credPassword: string) {
    setEmail(credEmail);
    setPassword(credPassword);
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <View style={styles.logoCircle}>
            <Ionicons name="shield-checkmark" size={40} color={COLORS.white} />
          </View>
          <Text style={styles.brand}>ProofAttend</Text>
          <Text style={styles.tagline}>Photo-proof attendance. Zero disputes.</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.formTitle}>Sign In</Text>

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@company.com"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Enter password"
            placeholderTextColor={COLORS.textMuted}
            secureTextEntry
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Button
            title={loading ? 'Signing in...' : 'Sign In'}
            onPress={handleLogin}
            disabled={loading || !email || !password}
            style={styles.submitBtn}
          />
        </View>

        <View style={styles.demoBox}>
          <Text style={styles.demoTitle}>Demo Accounts</Text>
          {DEMO_CREDENTIALS.map((cred) => (
            <Button
              key={cred.email}
              title={`${cred.label} — ${cred.email}`}
              variant="outline"
              onPress={() => quickLogin(cred.email, cred.password)}
              style={styles.demoBtn}
            />
          ))}
        </View>

        <View style={styles.features}>
          <Feature icon="camera" text="Photo proof every check-in" />
          <Feature icon="scan" text="AI face verification" />
          <Feature icon="location" text="Geofenced attendance" />
          <Feature icon="cloud-offline" text="Works offline" />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Feature({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.featureRow}>
      <Ionicons name={icon} size={18} color={COLORS.accent} />
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.secondary },
  scroll: { flexGrow: 1, padding: 24, paddingTop: 60 },
  hero: { alignItems: 'center', marginBottom: 32 },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  brand: { fontSize: 32, fontWeight: '800', color: COLORS.white },
  tagline: { fontSize: 14, color: COLORS.textMuted, marginTop: 6, textAlign: 'center' },
  form: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
  },
  formTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 20 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 16,
    backgroundColor: COLORS.background,
  },
  error: { color: COLORS.danger, fontSize: 13, marginBottom: 12 },
  submitBtn: { marginTop: 4 },
  demoBox: { marginBottom: 24 },
  demoTitle: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  demoBtn: { marginBottom: 8 },
  features: { gap: 10 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  featureText: { color: COLORS.textMuted, fontSize: 13 },
});
