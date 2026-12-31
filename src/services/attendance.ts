import { AttendanceRecord, GeoLocation, OfficeLocation } from '../types';

const EARTH_RADIUS_METERS = 6371000;

export function getDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return EARTH_RADIUS_METERS * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function isWithinGeofence(
  userLocation: GeoLocation,
  office: OfficeLocation
): { inside: boolean; distance: number } {
  const distance = getDistanceMeters(
    userLocation.latitude,
    userLocation.longitude,
    office.latitude,
    office.longitude
  );
  return { inside: distance <= office.radiusMeters, distance };
}

export function findNearestOffice(
  userLocation: GeoLocation,
  offices: OfficeLocation[]
): { office: OfficeLocation | null; inside: boolean; distance: number } {
  if (offices.length === 0) {
    return { office: null, inside: true, distance: 0 };
  }

  let nearest = offices[0];
  let minDistance = Infinity;

  for (const office of offices) {
    const { distance } = isWithinGeofence(userLocation, office);
    if (distance < minDistance) {
      minDistance = distance;
      nearest = office;
    }
  }

  const { inside, distance } = isWithinGeofence(userLocation, nearest);
  return { office: nearest, inside, distance };
}

export async function simulateFaceVerification(
  userId: string,
  hasFaceDetected: boolean
): Promise<{ matchPercent: number; verified: boolean; suspicious: boolean; reason?: string }> {
  await new Promise((resolve) => setTimeout(resolve, 800));

  if (!hasFaceDetected) {
    return { matchPercent: 0, verified: false, suspicious: true, reason: 'No face detected in photo' };
  }

  const hash = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const baseMatch = 94 + (hash % 6);
  const matchPercent = Math.min(99, baseMatch + Math.floor(Math.random() * 3));
  const verified = matchPercent >= 95;
  const suspicious = matchPercent < 90;

  return {
    matchPercent,
    verified,
    suspicious,
    reason: suspicious ? 'Low face match confidence - flagged for review' : undefined,
  };
}

export function detectDuplicatePhoto(
  newPhotoUri: string,
  existingRecords: AttendanceRecord[]
): boolean {
  const recent = existingRecords.slice(0, 20);
  return recent.some((r) => r.photoUri && r.photoUri === newPhotoUri);
}

export function formatLocationAddress(location: GeoLocation): string {
  if (location.address) return location.address;
  return `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;
}

export function generateRecordId(): string {
  return `att-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
