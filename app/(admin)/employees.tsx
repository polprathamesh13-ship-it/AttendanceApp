import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Badge } from '../../src/components/Button';
import { COLORS, DEMO_USERS } from '../../src/constants';
import { useApp } from '../../src/context/AppContext';
import { formatCurrency, getMonthlyPresentDays } from '../../src/services/salary';

export default function EmployeesScreen() {
  const { attendanceRecords, leaveRequests, approveLeave, rejectLeave } = useApp();
  const employees = DEMO_USERS.filter((u) => u.role === 'employee');
  const pendingLeaves = leaveRequests.filter((l) => l.status === 'pending');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Team Management</Text>
        <Text style={styles.subtitle}>{employees.length} employees · Growing Plan (₹299/mo)</Text>

        {employees.map((emp) => {
          const presentDays = getMonthlyPresentDays(attendanceRecords, emp.id, new Date());
          return (
            <View key={emp.id} style={styles.card}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{emp.name.charAt(0)}</Text>
              </View>
              <View style={styles.info}>
                <Text style={styles.name}>{emp.name}</Text>
                <Text style={styles.meta}>{emp.employeeId} · {emp.department}</Text>
                <Text style={styles.salary}>{formatCurrency(emp.monthlySalary)}/mo</Text>
              </View>
              <View style={styles.stats}>
                <Badge label={`${presentDays} days`} variant="success" />
              </View>
            </View>
          );
        })}

        {pendingLeaves.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Leave Approvals</Text>
            {pendingLeaves.map((leave) => (
              <View key={leave.id} style={styles.leaveCard}>
                <Text style={styles.leaveName}>{leave.userName}</Text>
                <Text style={styles.leaveReason}>{leave.reason}</Text>
                <View style={styles.leaveActions}>
                  <Button
                    title="Approve"
                    variant="success"
                    onPress={() => {
                      approveLeave(leave.id);
                      Alert.alert('Approved', `Leave approved for ${leave.userName}`);
                    }}
                    style={styles.leaveBtn}
                  />
                  <Button
                    title="Reject"
                    variant="danger"
                    onPress={() => {
                      rejectLeave(leave.id);
                      Alert.alert('Rejected', `Leave rejected for ${leave.userName}`);
                    }}
                    style={styles.leaveBtn}
                  />
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 20 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, marginBottom: 20 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { fontSize: 20, fontWeight: '700', color: COLORS.primary },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  salary: { fontSize: 12, color: COLORS.primary, fontWeight: '600', marginTop: 4 },
  stats: { alignItems: 'flex-end' },
  section: { marginTop: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  leaveCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  leaveName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  leaveReason: { fontSize: 13, color: COLORS.textSecondary, marginVertical: 8 },
  leaveActions: { flexDirection: 'row', gap: 10 },
  leaveBtn: { flex: 1, paddingVertical: 10 },
});
