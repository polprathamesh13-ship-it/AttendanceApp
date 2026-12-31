import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppProvider } from '../src/context/AppContext';

export default function RootLayout() {
  return (
    <AppProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="(employee)" />
        <Stack.Screen name="(admin)" />
        <Stack.Screen name="checkin" options={{ presentation: 'fullScreenModal' }} />
      </Stack>
    </AppProvider>
  );
}
