import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as Network from 'expo-network';
import {
  AttendanceRecord,
  CompanySettings,
  LeaveRequest,
  User,
} from '../types';
import {
  authenticateUser,
  getAttendanceRecords,
  getLeaveRequests,
  getSettings,
  getStoredUser,
  saveAttendanceRecord,
  saveLeaveRequest,
  saveSettings,
  seedDemoData,
  setStoredUser,
  updateAttendanceRecords,
  updateLeaveRequest,
} from '../services/storage';

interface AppContextValue {
  user: User | null;
  isLoading: boolean;
  isOnline: boolean;
  attendanceRecords: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  settings: CompanySettings;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  recordAttendance: (record: AttendanceRecord) => Promise<void>;
  submitLeaveRequest: (request: LeaveRequest) => Promise<void>;
  approveLeave: (id: string) => Promise<void>;
  rejectLeave: (id: string) => Promise<void>;
  updateCompanySettings: (settings: CompanySettings) => Promise<void>;
  refreshData: () => Promise<void>;
  pendingSyncCount: number;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [settings, setSettings] = useState<CompanySettings>({
    geofencingEnabled: true,
    faceRecognitionEnabled: true,
    minFaceMatchPercent: 95,
    workingDaysPerMonth: 26,
    officeLocations: [],
  });

  const refreshData = useCallback(async () => {
    const [records, leaves, companySettings] = await Promise.all([
      getAttendanceRecords(),
      getLeaveRequests(),
      getSettings(),
    ]);
    setAttendanceRecords(records);
    setLeaveRequests(leaves);
    setSettings(companySettings);
  }, []);

  useEffect(() => {
    async function init() {
      await seedDemoData();
      const storedUser = await getStoredUser();
      setUser(storedUser);
      await refreshData();
      setIsLoading(false);
    }
    init();
  }, [refreshData]);

  useEffect(() => {
    let mounted = true;
    async function checkNetwork() {
      const state = await Network.getNetworkStateAsync();
      if (mounted) setIsOnline(state.isConnected ?? true);
    }
    checkNetwork();
    const interval = setInterval(checkNetwork, 10000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const authenticated = authenticateUser(email, password);
    if (!authenticated) return false;
    await setStoredUser(authenticated);
    setUser(authenticated);
    await refreshData();
    return true;
  }, [refreshData]);

  const logout = useCallback(async () => {
    await setStoredUser(null);
    setUser(null);
  }, []);

  const recordAttendance = useCallback(async (record: AttendanceRecord) => {
    const syncedRecord = { ...record, synced: isOnline };
    await saveAttendanceRecord(syncedRecord);
    setAttendanceRecords((prev) => [syncedRecord, ...prev]);
  }, [isOnline]);

  const submitLeaveRequest = useCallback(async (request: LeaveRequest) => {
    await saveLeaveRequest(request);
    setLeaveRequests((prev) => [request, ...prev]);
  }, []);

  const approveLeave = useCallback(async (id: string) => {
    await updateLeaveRequest(id, 'approved');
    setLeaveRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'approved' as const } : r))
    );
  }, []);

  const rejectLeave = useCallback(async (id: string) => {
    await updateLeaveRequest(id, 'rejected');
    setLeaveRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'rejected' as const } : r))
    );
  }, []);

  const updateCompanySettings = useCallback(async (newSettings: CompanySettings) => {
    await saveSettings(newSettings);
    setSettings(newSettings);
  }, []);

  const pendingSyncCount = useMemo(
    () => attendanceRecords.filter((r) => !r.synced).length,
    [attendanceRecords]
  );

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isOnline,
      attendanceRecords,
      leaveRequests,
      settings,
      login,
      logout,
      recordAttendance,
      submitLeaveRequest,
      approveLeave,
      rejectLeave,
      updateCompanySettings,
      refreshData,
      pendingSyncCount,
    }),
    [
      user,
      isLoading,
      isOnline,
      attendanceRecords,
      leaveRequests,
      settings,
      login,
      logout,
      recordAttendance,
      submitLeaveRequest,
      approveLeave,
      rejectLeave,
      updateCompanySettings,
      refreshData,
      pendingSyncCount,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
