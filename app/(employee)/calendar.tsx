import { useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { format, addMonths, subMonths } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../src/constants';
import { useApp } from '../../src/context/AppContext';
import { getCalendarData } from '../../src/services/salary';

const CELL_SIZE = (Dimensions.get('window').width - 40) / 7;

const STATUS_COLORS = {
  present: COLORS.accent,
  absent: COLORS.dangerLight,
  partial: COLORS.warningLight,
  weekend: COLORS.border,
};

const STATUS_DOTS = {
  present: COLORS.accent,
  absent: COLORS.danger,
  partial: COLORS.warning,
  weekend: COLORS.textMuted,
};

export default function CalendarScreen() {
  const { user, attendanceRecords } = useApp();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  if (!user) return null;

  const calendarData = getCalendarData(attendanceRecords, user.id, currentMonth);
  const presentCount = calendarData.filter((d) => d.status === 'present').length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Attendance Calendar</Text>
        <Text style={styles.subtitle}>{presentCount} days present this month</Text>

        <View style={styles.monthNav}>
          <Pressable onPress={() => setCurrentMonth(subMonths(currentMonth, 1))} style={styles.navBtn}>
            <Ionicons name="chevron-back" size={22} color={COLORS.primary} />
          </Pressable>
          <Text style={styles.monthLabel}>{format(currentMonth, 'MMMM yyyy')}</Text>
          <Pressable onPress={() => setCurrentMonth(addMonths(currentMonth, 1))} style={styles.navBtn}>
            <Ionicons name="chevron-forward" size={22} color={COLORS.primary} />
          </Pressable>
        </View>

        <View style={styles.weekHeader}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <Text key={d} style={styles.weekDay}>{d}</Text>
          ))}
        </View>

        <View style={styles.grid}>
          {Array.from({ length: calendarData[0]?.date.getDay() ?? 0 }).map((_, i) => (
            <View key={`empty-${i}`} style={styles.dayCell} />
          ))}
          {calendarData.map((day) => (
            <View
              key={day.date.toISOString()}
              style={[styles.dayCell, { backgroundColor: STATUS_COLORS[day.status] }]}
            >
              <Text style={styles.dayNum}>{format(day.date, 'd')}</Text>
              <View style={[styles.dot, { backgroundColor: STATUS_DOTS[day.status] }]} />
            </View>
          ))}
        </View>

        <View style={styles.legend}>
          <LegendItem color={COLORS.accent} label="Present" />
          <LegendItem color={COLORS.warning} label="Partial" />
          <LegendItem color={COLORS.danger} label="Absent" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 20 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, marginBottom: 20 },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  navBtn: { padding: 8 },
  monthLabel: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  weekHeader: { flexDirection: 'row', marginBottom: 8 },
  weekDay: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '700', color: COLORS.textMuted },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    marginBottom: 4,
  },
  dayNum: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  dot: { width: 6, height: 6, borderRadius: 3, marginTop: 2 },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 24 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, color: COLORS.textSecondary },
});
