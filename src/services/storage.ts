import AsyncStorage from '@react-native-async-storage/async-storage';
import { AttendanceRecord, CompanySettings, LeaveRequest, User } from '../types';
import { DEFAULT_SETTINGS, DEMO_USERS, STORAGE_KEYS } from '../constants';

export async function getStoredUser(): Promise<User | null> {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.USER);
  return data ? JSON.parse(data) : null;
}

export async function setStoredUser(user: User | null): Promise<void> {
  if (user) {
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  } else {
    await AsyncStorage.removeItem(STORAGE_KEYS.USER);
  }
}

export async function getAttendanceRecords(): Promise<AttendanceRecord[]> {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.ATTENDANCE);
  return data ? JSON.parse(data) : [];
}

export async function saveAttendanceRecord(record: AttendanceRecord): Promise<void> {
  const records = await getAttendanceRecords();
  records.unshift(record);
  await AsyncStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(records));
}

export async function updateAttendanceRecords(records: AttendanceRecord[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(records));
}

export async function getLeaveRequests(): Promise<LeaveRequest[]> {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.LEAVES);
  return data ? JSON.parse(data) : [];
}

export async function saveLeaveRequest(request: LeaveRequest): Promise<void> {
  const requests = await getLeaveRequests();
  requests.unshift(request);
  await AsyncStorage.setItem(STORAGE_KEYS.LEAVES, JSON.stringify(requests));
}

export async function updateLeaveRequest(id: string, status: LeaveRequest['status']): Promise<void> {
  const requests = await getLeaveRequests();
  const updated = requests.map((r) => (r.id === id ? { ...r, status } : r));
  await AsyncStorage.setItem(STORAGE_KEYS.LEAVES, JSON.stringify(updated));
}

export async function getSettings(): Promise<CompanySettings> {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
  return data ? JSON.parse(data) : DEFAULT_SETTINGS;
}

export async function saveSettings(settings: CompanySettings): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

export function authenticateUser(email: string, password: string): User | null {
  const credentials: Record<string, string> = {
    'priya@proofattend.com': 'admin123',
    'rahul@company.com': 'emp123',
    'anita@company.com': 'emp123',
    'vikram@company.com': 'emp123',
  };

  if (credentials[email.toLowerCase()] !== password) return null;
  return DEMO_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function seedDemoData(): Promise<void> {
  const existing = await getAttendanceRecords();
  if (existing.length > 0) return;

  const now = new Date();
  const demoRecords: AttendanceRecord[] = [];

  DEMO_USERS.filter((u) => u.role === 'employee').forEach((user, idx) => {
    for (let day = 1; day <= 5; day++) {
      const date = new Date(now);
      date.setDate(date.getDate() - day);
      if (date.getDay() === 0) continue;

      const checkIn = new Date(date);
      checkIn.setHours(9 + (idx % 2), 5 + idx * 3, 0, 0);

      const checkOut = new Date(date);
      checkOut.setHours(18, idx * 2, 0, 0);

      demoRecords.push({
        id: `${user.id}-in-${day}`,
        userId: user.id,
        userName: user.name,
        type: 'check-in',
        photoUri: '',
        timestamp: checkIn.toISOString(),
        location: { latitude: 19.076 + idx * 0.001, longitude: 72.8777, address: 'Mumbai Office' },
        faceMatchPercent: 96 + (idx % 3),
        verified: true,
        suspicious: false,
        synced: true,
        officeLocationId: 'office-1',
      });

      demoRecords.push({
        id: `${user.id}-out-${day}`,
        userId: user.id,
        userName: user.name,
        type: 'check-out',
        photoUri: '',
        timestamp: checkOut.toISOString(),
        location: { latitude: 19.076 + idx * 0.001, longitude: 72.8777, address: 'Mumbai Office' },
        faceMatchPercent: 97 + (idx % 2),
        verified: true,
        suspicious: false,
        synced: true,
        officeLocationId: 'office-1',
      });
    }
  });

  await updateAttendanceRecords(demoRecords);
}
