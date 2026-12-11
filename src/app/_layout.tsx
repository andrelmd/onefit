import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getDatabase } from '@/db/database';
import { RestTimerProvider } from '@/hooks/useRestTimer';
import { COLORS } from '@/theme/tokens';

export default function RootLayout() {
  useEffect(() => {
    getDatabase().catch(() => {});
  }, []);

  return (
    <SafeAreaProvider>
      <RestTimerProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.bgBase },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="workout/editor"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="workout/[id]"
            options={{ gestureEnabled: false }}
          />
          <Stack.Screen name="exercise/[id]" />
        </Stack>
      </RestTimerProvider>
    </SafeAreaProvider>
  );
}
