import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../src/components/Button';
import { COLORS } from '../src/constants';
import { useApp } from '../src/context/AppContext';
import {
  findNearestOffice,
  generateRecordId,
  simulateFaceVerification,
} from '../src/services/attendance';
import { AttendanceType } from '../src/types';

export default function CheckInScreen() {
  const { type } = useLocalSearchParams<{ type: AttendanceType }>();
  const attendanceType: AttendanceType = type === 'check-out' ? 'check-out' : 'check-in';
  const { user, settings, recordAttendance } = useApp();
  const cameraRef = useRef<CameraView>(null);

  const [permission, requestPermission] = useCameraPermissions();
  const [locationPermission, setLocationPermission] = useState<boolean | null>(null);
  const [step, setStep] = useState<'camera' | 'processing' | 'success' | 'error'>('camera');
  const [resultMessage, setResultMessage] = useState('');

  useEffect(() => {
    Location.requestForegroundPermissionsAsync().then(({ status }) => {
      setLocationPermission(status === 'granted');
    });
  }, []);

  if (!user) return null;

  if (!permission) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionBox}>
          <Ionicons name="camera" size={48} color={COLORS.primary} />
          <Text style={styles.permissionTitle}>Camera Access Required</Text>
          <Text style={styles.permissionText}>
            ProofAttend needs camera access to capture photo proof of your attendance.
          </Text>
          <Button title="Grant Permission" onPress={requestPermission} />
          <Button title="Cancel" variant="outline" onPress={() => router.back()} style={{ marginTop: 12 }} />
        </View>
      </SafeAreaView>
    );
  }

  async function captureAndVerify() {
    if (!cameraRef.current) return;
    setStep('processing');

    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7, base64: false });
      if (!photo?.uri) throw new Error('Failed to capture photo');

      let location: { latitude: number; longitude: number; address?: string } = {
        latitude: 19.076,
        longitude: 72.8777,
        address: 'Mumbai Office',
      };
      if (locationPermission) {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        location = {
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        };
      }

      if (settings.geofencingEnabled) {
        const { inside, distance, office } = findNearestOffice(location, settings.officeLocations);
        if (!inside && office) {
          setStep('error');
          setResultMessage(
            `You are ${Math.round(distance)}m away from ${office.name}. Move within ${office.radiusMeters}m to check in.`
          );
          return;
        }
        if (office) location.address = office.name;
      }

      const faceResult = await simulateFaceVerification(user!.id, true);

      if (settings.faceRecognitionEnabled && !faceResult.verified) {
        setStep('error');
        setResultMessage(`Face verification failed (${faceResult.matchPercent}% match). Please try again with better lighting.`);
        return;
      }

      await recordAttendance({
        id: generateRecordId(),
        userId: user!.id,
        userName: user!.name,
        type: attendanceType,
        photoUri: photo.uri,
        timestamp: new Date().toISOString(),
        location,
        faceMatchPercent: faceResult.matchPercent,
        verified: faceResult.verified,
        suspicious: faceResult.suspicious,
        suspiciousReason: faceResult.reason,
        synced: true,
        officeLocationId: settings.officeLocations[0]?.id,
      });

      setStep('success');
      setResultMessage(
        `${attendanceType === 'check-in' ? 'Check-in' : 'Check-out'} recorded with ${faceResult.matchPercent}% face match`
      );
    } catch {
      setStep('error');
      setResultMessage('Something went wrong. Please try again.');
    }
  }

  if (step === 'processing') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.processingTitle}>Verifying...</Text>
          <Text style={styles.processingText}>AI face recognition in progress</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (step === 'success') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerBox}>
          <Ionicons name="checkmark-circle" size={72} color={COLORS.accent} />
          <Text style={styles.successTitle}>Verified!</Text>
          <Text style={styles.successText}>{resultMessage}</Text>
          <Button title="Done" onPress={() => router.back()} style={{ marginTop: 24, minWidth: 200 }} />
        </View>
      </SafeAreaView>
    );
  }

  if (step === 'error') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerBox}>
          <Ionicons name="alert-circle" size={72} color={COLORS.danger} />
          <Text style={styles.errorTitle}>Verification Failed</Text>
          <Text style={styles.errorText}>{resultMessage}</Text>
          <Button title="Try Again" onPress={() => setStep('camera')} style={{ marginTop: 24, minWidth: 200 }} />
          <Button title="Cancel" variant="outline" onPress={() => router.back()} style={{ marginTop: 12, minWidth: 200 }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.cameraContainer}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing="front"
      />

      <SafeAreaView style={styles.overlay}>
        <View style={styles.topBar}>
          <Button title="✕" variant="outline" onPress={() => router.back()} style={styles.closeBtn} />
          <Text style={styles.cameraTitle}>
            {attendanceType === 'check-in' ? 'Check In' : 'Check Out'}
          </Text>
          <View style={{ width: 48 }} />
        </View>

        <View style={styles.faceGuide}>
          <View style={styles.faceRing} />
          <Text style={styles.guideText}>Position your face in the frame</Text>
          <View style={styles.detectedBadge}>
            <Ionicons name="scan" size={14} color={COLORS.white} />
            <Text style={styles.detectedText}>AI verification on capture</Text>
          </View>
        </View>

        <View style={styles.bottomBar}>
          <View style={styles.infoPills}>
            <InfoPill icon="time" text="Timestamp" />
            <InfoPill icon="location" text="Geotag" />
            <InfoPill icon="scan" text="AI Verify" />
          </View>
          <Button
            title={`Capture & ${attendanceType === 'check-in' ? 'Check In' : 'Check Out'}`}
            onPress={captureAndVerify}
            icon={<Ionicons name="camera" size={22} color={COLORS.white} />}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

function InfoPill({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.pill}>
      <Ionicons name={icon} size={12} color={COLORS.white} />
      <Text style={styles.pillText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.secondary, justifyContent: 'center' },
  cameraContainer: { flex: 1, backgroundColor: '#000' },
  overlay: { flex: 1, justifyContent: 'space-between' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  closeBtn: { width: 48, paddingVertical: 8 },
  cameraTitle: { fontSize: 18, fontWeight: '700', color: COLORS.white },
  faceGuide: { alignItems: 'center' },
  faceRing: {
    width: 220,
    height: 280,
    borderRadius: 110,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.6)',
    borderStyle: 'dashed',
  },
  guideText: { color: COLORS.white, fontSize: 14, marginTop: 16, fontWeight: '600' },
  detectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 12,
  },
  detectedText: { color: COLORS.white, fontSize: 12, fontWeight: '700' },
  bottomBar: { padding: 20, gap: 16 },
  infoPills: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  pillText: { color: COLORS.white, fontSize: 11, fontWeight: '600' },
  permissionBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  permissionTitle: { fontSize: 20, fontWeight: '800', color: COLORS.white, marginTop: 16 },
  permissionText: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', marginVertical: 16, lineHeight: 22 },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  processingTitle: { fontSize: 20, fontWeight: '700', color: COLORS.white, marginTop: 20 },
  processingText: { fontSize: 14, color: COLORS.textMuted, marginTop: 8 },
  successTitle: { fontSize: 24, fontWeight: '800', color: COLORS.white, marginTop: 16 },
  successText: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', marginTop: 8 },
  errorTitle: { fontSize: 24, fontWeight: '800', color: COLORS.white, marginTop: 16 },
  errorText: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', marginTop: 8, lineHeight: 22 },
});
