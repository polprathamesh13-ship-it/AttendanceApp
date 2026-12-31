import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, DEMO_OFFICE } from '../../src/constants';
import { useApp } from '../../src/context/AppContext';

export default function SettingsScreen() {
  const { settings, updateCompanySettings } = useApp();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Company Settings</Text>
        <Text style={styles.subtitle}>Configure attendance verification rules</Text>

        <View style={styles.section}>
          <SettingRow
            title="Geofencing"
            description="Require employees to be within office radius to check in"
            value={settings.geofencingEnabled}
            onChange={(val) => updateCompanySettings({ ...settings, geofencingEnabled: val })}
          />
          <SettingRow
            title="AI Face Recognition"
            description="Verify employee identity with 95%+ face match"
            value={settings.faceRecognitionEnabled}
            onChange={(val) => updateCompanySettings({ ...settings, faceRecognitionEnabled: val })}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Office Locations</Text>
          {(settings.officeLocations.length > 0 ? settings.officeLocations : [DEMO_OFFICE]).map((office) => (
            <View key={office.id} style={styles.officeCard}>
              <Text style={styles.officeName}>{office.name}</Text>
              <Text style={styles.officeMeta}>
                Radius: {office.radiusMeters}m · {office.latitude.toFixed(4)}, {office.longitude.toFixed(4)}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Verification Thresholds</Text>
          <View style={styles.thresholdCard}>
            <Text style={styles.thresholdLabel}>Minimum Face Match</Text>
            <Text style={styles.thresholdValue}>{settings.minFaceMatchPercent}%</Text>
          </View>
          <View style={styles.thresholdCard}>
            <Text style={styles.thresholdLabel}>Working Days / Month</Text>
            <Text style={styles.thresholdValue}>{settings.workingDaysPerMonth}</Text>
          </View>
        </View>

        <View style={styles.complianceBox}>
          <Text style={styles.complianceTitle}>Compliance & Security</Text>
          <Text style={styles.complianceItem}>✓ GDPR Compliant</Text>
          <Text style={styles.complianceItem}>✓ End-to-end encrypted photos</Text>
          <Text style={styles.complianceItem}>✓ Court-admissible records</Text>
          <Text style={styles.complianceItem}>✓ 99.9% uptime SLA</Text>
          <Text style={styles.complianceItem}>✓ Auto-delete after 1 year</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingRow({
  title,
  description,
  value,
  onChange,
}: {
  title: string;
  description: string;
  value: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingDesc}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: COLORS.border, true: COLORS.primaryLight }}
        thumbColor={value ? COLORS.primary : COLORS.textMuted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, marginBottom: 24 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  settingInfo: { flex: 1, marginRight: 12 },
  settingTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  settingDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4, lineHeight: 18 },
  officeCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  officeName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  officeMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  thresholdCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  thresholdLabel: { fontSize: 14, color: COLORS.textSecondary },
  thresholdValue: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  complianceBox: {
    backgroundColor: COLORS.secondary,
    borderRadius: 16,
    padding: 20,
  },
  complianceTitle: { fontSize: 16, fontWeight: '700', color: COLORS.white, marginBottom: 12 },
  complianceItem: { fontSize: 13, color: COLORS.textMuted, marginBottom: 6 },
});
