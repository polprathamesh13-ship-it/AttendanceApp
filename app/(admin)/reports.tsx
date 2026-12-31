import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { StatCard } from '../../src/components/StatCard';
import { COLORS, DEMO_USERS, PRICING_TIERS } from '../../src/constants';
import { useApp } from '../../src/context/AppContext';
import { formatCurrency, getAdminDashboardStats } from '../../src/services/salary';

export default function ReportsScreen() {
  const [exportError, setExportError] = useState<string | null>(null);
  const { attendanceRecords, settings } = useApp();
  const employees = DEMO_USERS.filter((u) => u.role === 'employee');
  const stats = getAdminDashboardStats(attendanceRecords, employees.length);
  const totalSalary = employees.reduce((sum, e) => sum + e.monthlySalary, 0);
  const estimatedSavings = Math.round(totalSalary * 0.13);

  async function exportReport() {
    setExportError(null);
    const html = `
      <html><body style="font-family:Arial;padding:40px;">
        <h1>ProofAttend Monthly Report</h1>
        <p>Generated: ${new Date().toLocaleDateString('en-IN')}</p>
        <hr/>
        <h2>Attendance Summary</h2>
        <p>Total Employees: ${stats.totalEmployees}</p>
        <p>Present Today: ${stats.presentToday}</p>
        <p>Absent Today: ${stats.absentToday}</p>
        <p>Suspicious Flags: ${stats.suspiciousFlags}</p>
        <h2>Financial Impact</h2>
        <p>Monthly Salary Bill: ${formatCurrency(totalSalary)}</p>
        <p>Estimated Savings (13% fraud reduction): ${formatCurrency(estimatedSavings)}</p>
        <p>ProofAttend Cost: ₹299/month</p>
        <p>Net Benefit: ${formatCurrency(estimatedSavings - 299)}</p>
        <hr/>
        <p style="color:#666;font-size:11px;">Court-admissible attendance records · Photo verified · Geotagged</p>
      </body></html>
    `;
    try {
      if (Platform.OS === 'web') {
        await Print.printAsync({ html });
        return;
      }

      if (Platform.OS !== 'ios' && Platform.OS !== 'android') {
        throw new Error('Report printing is supported only on web, iOS, and Android.');
      }

      const { uri } = await Print.printToFileAsync({ html });
      if (typeof uri !== 'string' || uri.trim().length === 0) {
        throw new Error('PDF generation did not return a file URI.');
      }

      if (!(await Sharing.isAvailableAsync())) {
        setExportError('The PDF was created, but sharing is not available on this device.');
        return;
      }

      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Share Report' });
    } catch (error) {
      setExportError(error instanceof Error ? error.message : 'Unable to print or share the report.');
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Reports & ROI</Text>
        <Text style={styles.subtitle}>Compliance-ready attendance analytics</Text>

        <View style={styles.statsRow}>
          <StatCard title="Salary Bill" value={formatCurrency(totalSalary)} subtitle="monthly" />
          <StatCard title="Est. Savings" value={formatCurrency(estimatedSavings)} subtitle="annual fraud cut" color={COLORS.accent} />
        </View>

        <View style={styles.roiCard}>
          <Text style={styles.roiTitle}>ROI Calculator</Text>
          <RoiRow label="Fake attendance reduction" value="15% → 2%" />
          <RoiRow label="Payroll time saved" value="8h → 1h/month" />
          <RoiRow label="Salary disputes" value="5/mo → 0/mo" />
          <RoiRow label="ProofAttend cost" value="₹299/month" />
          <View style={styles.roiTotal}>
            <Text style={styles.roiTotalLabel}>Net Annual Benefit</Text>
            <Text style={styles.roiTotalValue}>₹19,36,412</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Export Reports</Text>
          <ReportOption icon="document-text" title="Monthly Attendance PDF" desc="Court-admissible records" />
          <ReportOption icon="cash" title="Payroll Summary" desc="Tally/QuickBooks compatible" />
          <ReportOption icon="shield-checkmark" title="Compliance Report" desc="ITR, ESI, PF formats" />
        </View>

        <Button
          title="Export Monthly Report (PDF)"
          onPress={exportReport}
          icon={<Ionicons name="download" size={20} color={COLORS.white} />}
        />
        {exportError && <Text style={styles.exportError}>{exportError}</Text>}

        <View style={styles.pricingSection}>
          <Text style={styles.sectionTitle}>Your Plan</Text>
          {PRICING_TIERS.slice(1, 2).map((tier) => (
            <View key={tier.name} style={styles.planCard}>
              <Text style={styles.planName}>{tier.name}</Text>
              <Text style={styles.planPrice}>₹{tier.price}/month</Text>
              <Text style={styles.planEmployees}>{tier.employees} employees</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function RoiRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.roiRow}>
      <Text style={styles.roiLabel}>{label}</Text>
      <Text style={styles.roiValue}>{value}</Text>
    </View>
  );
}

function ReportOption({ icon, title, desc }: { icon: keyof typeof Ionicons.glyphMap; title: string; desc: string }) {
  return (
    <View style={styles.reportOption}>
      <Ionicons name={icon} size={22} color={COLORS.primary} />
      <View>
        <Text style={styles.reportTitle}>{title}</Text>
        <Text style={styles.reportDesc}>{desc}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, marginBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  roiCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 20,
  },
  roiTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  roiRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  roiLabel: { fontSize: 13, color: COLORS.textSecondary },
  roiValue: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  roiTotal: {
    marginTop: 12,
    paddingTop: 16,
    borderTopWidth: 2,
    borderTopColor: COLORS.accent,
    alignItems: 'center',
  },
  roiTotalLabel: { fontSize: 13, color: COLORS.textSecondary },
  roiTotalValue: { fontSize: 24, fontWeight: '800', color: COLORS.accent, marginTop: 4 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  reportOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  reportTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  reportDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  pricingSection: { marginTop: 20 },
  planCard: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  planName: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  planPrice: { fontSize: 28, fontWeight: '800', color: COLORS.primary, marginVertical: 4 },
  planEmployees: { fontSize: 12, color: COLORS.textSecondary },
  exportError: { color: COLORS.danger, fontSize: 13, marginTop: 12 },
});
