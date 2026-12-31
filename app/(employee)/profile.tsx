import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { COLORS } from '../../src/constants';
import { useApp } from '../../src/context/AppContext';
import { formatCurrency } from '../../src/services/salary';
import { LeaveRequest } from '../../src/types';

export default function ProfileScreen() {
  const { user, logout, submitLeaveRequest } = useApp();
  const [leaveReason, setLeaveReason] = useState('');
  const [showLeaveForm, setShowLeaveForm] = useState(false);
  if (!user) return null;

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  async function handleLeaveRequest() {
    if (!user || !leaveReason.trim()) {
      Alert.alert('Error', 'Please enter a reason for leave');
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    const request: LeaveRequest = {
      id: `leave-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      startDate: today,
      endDate: today,
      reason: leaveReason,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    await submitLeaveRequest(request);
    setLeaveReason('');
    setShowLeaveForm(false);
    Alert.alert('Submitted', 'Your leave request has been sent to HR for approval.');
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.name.charAt(0)}</Text>
          </View>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.meta}>{user.email}</Text>
          <Text style={styles.meta}>{user.employeeId} · {user.department}</Text>
        </View>

        <View style={styles.infoCard}>
          <InfoRow icon="cash" label="Monthly Salary" value={formatCurrency(user.monthlySalary)} />
          <InfoRow icon="business" label="Company" value="ProofAttend Technologies" />
          <InfoRow icon="shield-checkmark" label="Verification" value="Photo + AI Face Match" />
        </View>

        {!showLeaveForm ? (
          <Button
            title="Request Leave"
            variant="outline"
            onPress={() => setShowLeaveForm(true)}
            icon={<Ionicons name="calendar-outline" size={18} color={COLORS.primary} />}
            style={styles.leaveBtn}
          />
        ) : (
          <View style={styles.leaveForm}>
            <Text style={styles.formTitle}>Leave Request</Text>
            <TextInput
              style={styles.input}
              placeholder="Reason for leave..."
              placeholderTextColor={COLORS.textMuted}
              value={leaveReason}
              onChangeText={setLeaveReason}
              multiline
            />
            <View style={styles.formActions}>
              <Button title="Cancel" variant="outline" onPress={() => setShowLeaveForm(false)} style={styles.formBtn} />
              <Button title="Submit" onPress={handleLeaveRequest} style={styles.formBtn} />
            </View>
          </View>
        )}

        <Button
          title="Sign Out"
          variant="danger"
          onPress={handleLogout}
          icon={<Ionicons name="log-out-outline" size={18} color={COLORS.white} />}
          style={styles.logoutBtn}
        />

        <Text style={styles.version}>ProofAttend v1.0.0 · Enterprise Edition</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={20} color={COLORS.primary} />
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 20 },
  avatarSection: { alignItems: 'center', marginBottom: 24 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: { fontSize: 32, fontWeight: '800', color: COLORS.white },
  name: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  meta: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
    gap: 16,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 12, color: COLORS.textSecondary },
  infoValue: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 2 },
  leaveBtn: { marginBottom: 12 },
  leaveForm: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },
  formTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
    color: COLORS.text,
    marginBottom: 12,
  },
  formActions: { flexDirection: 'row', gap: 10 },
  formBtn: { flex: 1 },
  logoutBtn: { marginTop: 8 },
  version: { textAlign: 'center', fontSize: 11, color: COLORS.textMuted, marginTop: 24 },
});
