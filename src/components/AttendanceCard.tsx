import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AttendanceRecord } from '../types';
import { COLORS } from '../constants';
import { formatDateTime, formatTime } from '../services/salary';
import { Badge } from './Button';

interface Props {
  record: AttendanceRecord;
  compact?: boolean;
}

export function AttendanceCard({ record, compact }: Props) {
  return (
    <View style={[styles.card, record.suspicious && styles.suspicious]}>
      <View style={styles.row}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{record.userName.charAt(0)}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{record.userName}</Text>
          <Text style={styles.meta}>
            {compact ? formatTime(record.timestamp) : formatDateTime(record.timestamp)}
          </Text>
          <Text style={styles.location}>
            {record.location.address ?? `${record.location.latitude.toFixed(4)}, ${record.location.longitude.toFixed(4)}`}
          </Text>
        </View>
        <View style={styles.badges}>
          <Badge
            label={record.type === 'check-in' ? 'IN' : 'OUT'}
            variant={record.type === 'check-in' ? 'success' : 'default'}
          />
          <Badge
            label={`${record.faceMatchPercent}%`}
            variant={record.verified ? 'success' : 'warning'}
          />
        </View>
      </View>
      {record.suspicious && record.suspiciousReason ? (
        <Text style={styles.warning}>⚠ {record.suspiciousReason}</Text>
      ) : null}
      {!record.synced ? <Text style={styles.offline}>Pending sync (offline)</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  suspicious: {
    borderColor: COLORS.warning,
    backgroundColor: '#FFFBEB',
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  location: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  badges: { alignItems: 'flex-end', gap: 6 },
  warning: { fontSize: 12, color: COLORS.warning, marginTop: 8, fontWeight: '600' },
  offline: { fontSize: 11, color: COLORS.textMuted, marginTop: 6, fontStyle: 'italic' },
});
