import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AttendanceCard } from '../../src/components/AttendanceCard';
import { Badge } from '../../src/components/Button';
import { COLORS } from '../../src/constants';
import { useApp } from '../../src/context/AppContext';

export default function GalleryScreen() {
  const { attendanceRecords } = useApp();
  const recordsWithPhotos = attendanceRecords.filter((r) => r.photoUri);
  const allRecords = recordsWithPhotos.length > 0 ? recordsWithPhotos : attendanceRecords;
  const suspicious = allRecords.filter((r) => r.suspicious);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Photo Proof Gallery</Text>
        <Text style={styles.subtitle}>
          Every check-in/out with timestamp, location & face match score
        </Text>

        {suspicious.length > 0 && (
          <View style={styles.alertBox}>
            <Text style={styles.alertTitle}>⚠ {suspicious.length} Suspicious Records</Text>
            <Text style={styles.alertText}>Auto-flagged for duplicate photos or low face match</Text>
          </View>
        )}

        <View style={styles.filters}>
          <Badge label={`All (${allRecords.length})`} />
          <Badge label={`Verified (${allRecords.filter((r) => r.verified).length})`} variant="success" />
          <Badge label={`Flagged (${suspicious.length})`} variant="warning" />
        </View>

        {allRecords.length === 0 ? (
          <Text style={styles.empty}>No photo records yet</Text>
        ) : (
          allRecords.map((record) => <AttendanceCard key={record.id} record={record} />)
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 20 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, marginBottom: 16 },
  alertBox: {
    backgroundColor: COLORS.warningLight,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  alertTitle: { fontSize: 14, fontWeight: '700', color: COLORS.warning },
  alertText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  filters: { flexDirection: 'row', gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  empty: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center', padding: 40 },
});
