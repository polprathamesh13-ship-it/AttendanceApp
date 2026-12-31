import { AttendanceRecord, Payslip, User } from '../types';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';

export function getTodayCheckIn(records: AttendanceRecord[], userId: string): AttendanceRecord | undefined {
  const today = new Date();
  return records.find(
    (r) =>
      r.userId === userId &&
      r.type === 'check-in' &&
      isSameDay(parseISO(r.timestamp), today)
  );
}

export function getTodayCheckOut(records: AttendanceRecord[], userId: string): AttendanceRecord | undefined {
  const today = new Date();
  return records.find(
    (r) =>
      r.userId === userId &&
      r.type === 'check-out' &&
      isSameDay(parseISO(r.timestamp), today)
  );
}

export function getMonthlyPresentDays(records: AttendanceRecord[], userId: string, month: Date): number {
  const start = startOfMonth(month);
  const end = endOfMonth(month);
  const checkIns = records.filter(
    (r) =>
      r.userId === userId &&
      r.type === 'check-in' &&
      r.verified &&
      parseISO(r.timestamp) >= start &&
      parseISO(r.timestamp) <= end
  );
  const uniqueDays = new Set(checkIns.map((r) => format(parseISO(r.timestamp), 'yyyy-MM-dd')));
  return uniqueDays.size;
}

export function calculatePayslip(user: User, records: AttendanceRecord[], month: Date, workingDays = 26): Payslip {
  const daysPresent = getMonthlyPresentDays(records, user.id, month);
  const daysAbsent = Math.max(0, workingDays - daysPresent);
  const dailyRate = user.monthlySalary / workingDays;
  const deductions = Math.round(dailyRate * daysAbsent);
  const netSalary = user.monthlySalary - deductions;

  return {
    id: `payslip-${user.id}-${format(month, 'yyyy-MM')}`,
    userId: user.id,
    month: format(month, 'MMMM'),
    year: month.getFullYear(),
    baseSalary: user.monthlySalary,
    daysPresent,
    daysAbsent,
    deductions,
    netSalary,
    generatedAt: new Date().toISOString(),
  };
}

export function getCalendarData(records: AttendanceRecord[], userId: string, month: Date) {
  const start = startOfMonth(month);
  const end = endOfMonth(month);
  const days = eachDayOfInterval({ start, end });

  return days.map((day) => {
    const dayRecords = records.filter(
      (r) => r.userId === userId && isSameDay(parseISO(r.timestamp), day)
    );
    const checkIn = dayRecords.find((r) => r.type === 'check-in');
    const checkOut = dayRecords.find((r) => r.type === 'check-out');

    let status: 'present' | 'absent' | 'partial' | 'weekend' = 'absent';
    if (day.getDay() === 0) status = 'weekend';
    else if (checkIn && checkOut) status = 'present';
    else if (checkIn || checkOut) status = 'partial';

    return { date: day, status, checkIn, checkOut };
  });
}

export function getAdminDashboardStats(records: AttendanceRecord[], totalEmployees: number) {
  const today = new Date();
  const todayRecords = records.filter((r) => isSameDay(parseISO(r.timestamp), today));
  const checkIns = todayRecords.filter((r) => r.type === 'check-in');
  const uniquePresent = new Set(checkIns.map((r) => r.userId)).size;
  const suspicious = todayRecords.filter((r) => r.suspicious).length;
  const lateCheckIns = checkIns.filter((r) => parseISO(r.timestamp).getHours() >= 10).length;

  return {
    totalEmployees,
    presentToday: uniquePresent,
    absentToday: Math.max(0, totalEmployees - uniquePresent),
    lateToday: lateCheckIns,
    suspiciousFlags: suspicious,
    payrollHoursSaved: 7,
    fakeAttendanceReduction: 40,
  };
}

export function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatTime(isoString: string): string {
  return format(parseISO(isoString), 'hh:mm a');
}

export function formatDate(isoString: string): string {
  return format(parseISO(isoString), 'dd MMM yyyy');
}

export function formatDateTime(isoString: string): string {
  return format(parseISO(isoString), 'dd MMM yyyy, hh:mm a');
}
