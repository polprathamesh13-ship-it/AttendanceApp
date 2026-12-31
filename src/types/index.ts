export type UserRole = 'employee' | 'admin' | 'hr';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  employeeId: string;
  department: string;
  monthlySalary: number;
  profilePhotoUri?: string;
  companyId: string;
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface OfficeLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
}

export type AttendanceType = 'check-in' | 'check-out';

export interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  type: AttendanceType;
  photoUri: string;
  timestamp: string;
  location: GeoLocation;
  faceMatchPercent: number;
  verified: boolean;
  suspicious: boolean;
  suspiciousReason?: string;
  synced: boolean;
  officeLocationId?: string;
}

export interface LeaveRequest {
  id: string;
  userId: string;
  userName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Payslip {
  id: string;
  userId: string;
  month: string;
  year: number;
  baseSalary: number;
  daysPresent: number;
  daysAbsent: number;
  deductions: number;
  netSalary: number;
  generatedAt: string;
}

export interface CompanySettings {
  geofencingEnabled: boolean;
  faceRecognitionEnabled: boolean;
  minFaceMatchPercent: number;
  workingDaysPerMonth: number;
  officeLocations: OfficeLocation[];
}

export interface DashboardStats {
  totalEmployees: number;
  presentToday: number;
  absentToday: number;
  lateToday: number;
  suspiciousFlags: number;
  payrollHoursSaved: number;
  fakeAttendanceReduction: number;
}
