import { CompanySettings, OfficeLocation, User } from '../types';

export const COLORS = {
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primaryLight: '#DBEAFE',
  secondary: '#0F172A',
  accent: '#10B981',
  accentLight: '#D1FAE5',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  danger: '#EF4444',
  dangerLight: '#FEE2E2',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  text: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  white: '#FFFFFF',
};

export const PRICING_TIERS = [
  { name: 'Startup', price: 99, employees: '1-10', features: ['Photo check-in/out', 'Basic dashboard', 'Salary calculation'] },
  { name: 'Growing', price: 299, employees: '11-50', features: ['AI face recognition', 'Geofencing', 'Payslip generation', 'WhatsApp alerts'] },
  { name: 'Enterprise', price: 799, employees: '51-500', features: ['API access', 'Compliance reports', 'Priority support', 'Tally integration'] },
];

export const DEMO_OFFICE: OfficeLocation = {
  id: 'office-1',
  name: 'ProofAttend HQ - Mumbai',
  latitude: 19.076,
  longitude: 72.8777,
  radiusMeters: 500,
};

export const DEFAULT_SETTINGS: CompanySettings = {
  geofencingEnabled: true,
  faceRecognitionEnabled: true,
  minFaceMatchPercent: 95,
  workingDaysPerMonth: 26,
  officeLocations: [DEMO_OFFICE],
};

export const DEMO_USERS: User[] = [
  {
    id: 'user-admin',
    name: 'Priya Sharma',
    email: 'priya@proofattend.com',
    role: 'admin',
    employeeId: 'ADM001',
    department: 'Human Resources',
    monthlySalary: 85000,
    companyId: 'company-1',
  },
  {
    id: 'user-emp-1',
    name: 'Rahul Mehta',
    email: 'rahul@company.com',
    role: 'employee',
    employeeId: 'EMP001',
    department: 'Sales',
    monthlySalary: 45000,
    companyId: 'company-1',
  },
  {
    id: 'user-emp-2',
    name: 'Anita Desai',
    email: 'anita@company.com',
    role: 'employee',
    employeeId: 'EMP002',
    department: 'Operations',
    monthlySalary: 38000,
    companyId: 'company-1',
  },
  {
    id: 'user-emp-3',
    name: 'Vikram Singh',
    email: 'vikram@company.com',
    role: 'employee',
    employeeId: 'EMP003',
    department: 'Customer Support',
    monthlySalary: 32000,
    companyId: 'company-1',
  },
];

export const DEMO_CREDENTIALS = [
  { email: 'priya@proofattend.com', password: 'admin123', label: 'HR Admin' },
  { email: 'rahul@company.com', password: 'emp123', label: 'Employee' },
];

export const STORAGE_KEYS = {
  USER: '@proofattend/user',
  ATTENDANCE: '@proofattend/attendance',
  LEAVES: '@proofattend/leaves',
  SETTINGS: '@proofattend/settings',
  PENDING_SYNC: '@proofattend/pending_sync',
};
