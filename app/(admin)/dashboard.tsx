import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AttendanceCard } from '../../src/components/AttendanceCard';
import { Button, Badge } from '../../src/components/Button';
import { StatCard } from '../../src/components/StatCard';
import { COLORS, DEMO_USERS } from '../../src/constants';
import { useApp } from '../../src/context/AppContext';
import { getAdminDashboardStats } from '../../src/services/salary';

export default function AdminDashboard() {
  const { user, attendanceRecords, leaveRequests, logout } = useApp();
  if (!user) return null;

  const employees = DEMO_USERS.filter((u) => u.role === 'employee');
  const stats = getAdminDashboardStats(attendanceRecords, employees.length);
  const todayRecords = attendanceRecords.slice(0, 8);
  const pendingLeaves = leaveRequests.filter((l) => l.status === 'pending');

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Admin Dashboard</Text>
            <Text style={styles.subGreeting}>Welcome, {user.name}</Text>
          </View>
          <Button title="Logout" variant="outline" onPress={handleLogout} style={styles.logoutBtn} />
        </View>

        <View style={styles.banner}>
          <Ionicons name="shield-checkmark" size={20} color={COLORS.primary} />
          <Text style={styles.bannerText}>
            ProofAttend · 100+ companies trust us · 40% fraud reduction
          </Text>
        </View>

        <View style={styles.statsGrid}>
          <StatCard title="Present" value={stats.presentToday} subtitle={`of ${stats.totalEmployees}`} color={COLORS.accent} />
          <StatCard title="Absent" value={stats.absentToday} color={COLORS.danger} />
          <StatCard title="Late" value={stats.lateToday} color={COLORS.warning} />
          <StatCard title="Flags" value={stats.suspiciousFlags} subtitle="suspicious" color={COLORS.danger} />
        </View>

        <View style={styles.metricsRow}>
          <MetricPill label="Payroll saved" value={`${stats.payrollHoursSaved}h/mo`} />
          <MetricPill label="Fraud reduced" value={`${stats.fakeAttendanceReduction}%`} />
        </View>

        {pendingLeaves.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pending Leave Requests</Text>
            {pendingLeaves.map((leave) => (
              <View key={leave.id} style={styles.leaveCard}>
                <Text style={styles.leaveName}>{leave.userName}</Text>
                <Text style={styles.leaveReason}>{leave.reason}</Text>
                <Badge label="Pending" variant="warning" />
              </View>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Attendance Feed</Text>
          {todayRecords.length === 0 ? (
            <Text style={styles.empty}>No attendance records today</Text>
          ) : (
            todayRecords.map((record) => <AttendanceCard key={record.id} record={record} />)
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MetricPill({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metricPill}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  greeting: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  subGreeting: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  logoutBtn: { paddingVertical: 8, paddingHorizontal: 14 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.primaryLight,
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  bannerText: { flex: 1, fontSize: 12, color: COLORS.primary, fontWeight: '600' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  metricsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  metricPill: {
    flex: 1,
    backgroundColor: COLORS.secondary,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  metricValue: { fontSize: 18, fontWeight: '800', color: COLORS.white },
  metricLabel: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  section: { marginTop: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  leaveCard: {
    backgroundColor: COLORS.warningLight,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    gap: 4,
  },
  leaveName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  leaveReason: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 4 },
  empty: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center', padding: 20 },
});
