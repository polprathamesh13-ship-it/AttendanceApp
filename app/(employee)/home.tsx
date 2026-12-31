import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AttendanceCard } from '../../src/components/AttendanceCard';
import { Button } from '../../src/components/Button';
import { StatCard } from '../../src/components/StatCard';
import { COLORS } from '../../src/constants';
import { useApp } from '../../src/context/AppContext';
import {
  formatTime,
  getMonthlyPresentDays,
  getTodayCheckIn,
  getTodayCheckOut,
} from '../../src/services/salary';

export default function EmployeeHome() {
  const { user, attendanceRecords, isOnline, pendingSyncCount } = useApp();
  if (!user) return null;

  const todayCheckIn = getTodayCheckIn(attendanceRecords, user.id);
  const todayCheckOut = getTodayCheckOut(attendanceRecords, user.id);
  const presentDays = getMonthlyPresentDays(attendanceRecords, user.id, new Date());
  const recentRecords = attendanceRecords.filter((r) => r.userId === user.id).slice(0, 5);

  const canCheckIn = !todayCheckIn;
  const canCheckOut = !!todayCheckIn && !todayCheckOut;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {user.name.split(' ')[0]} 👋</Text>
            <Text style={styles.subGreeting}>{user.department} · {user.employeeId}</Text>
          </View>
          <View style={[styles.statusDot, { backgroundColor: isOnline ? COLORS.accent : COLORS.warning }]}>
            <Text style={styles.statusText}>{isOnline ? 'Online' : 'Offline'}</Text>
          </View>
        </View>

        {!isOnline && (
          <View style={styles.offlineBanner}>
            <Ionicons name="cloud-offline" size={18} color={COLORS.warning} />
            <Text style={styles.offlineText}>
              Offline mode — check-ins saved locally{pendingSyncCount > 0 ? ` (${pendingSyncCount} pending)` : ''}
            </Text>
          </View>
        )}

        <View style={styles.actionCard}>
          <Text style={styles.actionTitle}>Today's Attendance</Text>
          <View style={styles.timeRow}>
            <TimeBlock label="Check In" time={todayCheckIn ? formatTime(todayCheckIn.timestamp) : '--:--'} active={!!todayCheckIn} />
            <View style={styles.divider} />
            <TimeBlock label="Check Out" time={todayCheckOut ? formatTime(todayCheckOut.timestamp) : '--:--'} active={!!todayCheckOut} />
          </View>

          {canCheckIn && (
            <Button
              title="Check In with Photo"
              onPress={() => router.push({ pathname: '/checkin', params: { type: 'check-in' } })}
              icon={<Ionicons name="camera" size={20} color={COLORS.white} />}
              style={styles.actionBtn}
            />
          )}
          {canCheckOut && (
            <Button
              title="Check Out with Photo"
              variant="success"
              onPress={() => router.push({ pathname: '/checkin', params: { type: 'check-out' } })}
              icon={<Ionicons name="camera" size={20} color={COLORS.white} />}
              style={styles.actionBtn}
            />
          )}
          {!canCheckIn && !canCheckOut && (
            <View style={styles.completeBox}>
              <Ionicons name="checkmark-circle" size={24} color={COLORS.accent} />
              <Text style={styles.completeText}>Attendance complete for today</Text>
            </View>
          )}
        </View>

        <View style={styles.statsRow}>
          <StatCard title="This Month" value={presentDays} subtitle="days present" color={COLORS.primary} />
          <StatCard title="Face Match" value="98%" subtitle="avg accuracy" color={COLORS.accent} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          {recentRecords.length === 0 ? (
            <Text style={styles.empty}>No attendance records yet. Check in to get started!</Text>
          ) : (
            recentRecords.map((record) => <AttendanceCard key={record.id} record={record} compact />)
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function TimeBlock({ label, time, active }: { label: string; time: string; active: boolean }) {
  return (
    <View style={styles.timeBlock}>
      <Text style={styles.timeLabel}>{label}</Text>
      <Text style={[styles.timeValue, active && styles.timeActive]}>{time}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  greeting: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  subGreeting: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  statusDot: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 11, fontWeight: '700', color: COLORS.white },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.warningLight,
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  offlineText: { flex: 1, fontSize: 12, color: COLORS.warning, fontWeight: '600' },
  actionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  timeRow: { flexDirection: 'row', marginBottom: 20 },
  timeBlock: { flex: 1, alignItems: 'center' },
  timeLabel: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  timeValue: { fontSize: 28, fontWeight: '800', color: COLORS.textMuted, marginTop: 4 },
  timeActive: { color: COLORS.primary },
  divider: { width: 1, backgroundColor: COLORS.border },
  actionBtn: { marginTop: 4 },
  completeBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 12 },
  completeText: { fontSize: 14, fontWeight: '600', color: COLORS.accent },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  section: { marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  empty: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center', padding: 20 },
});
