import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

export const REST_TIMER_CHANNEL_ID = 'rest-timer';

let initialized = false;

export async function initializeNotifications(): Promise<void> {
  if (initialized || Platform.OS === 'web') return;
  initialized = true;

  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(REST_TIMER_CHANNEL_ID, {
        name: 'Cronômetro de Descanso',
        description: 'Avisos quando o tempo de descanso entre séries termina',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 300, 150, 300],
        lightColor: '#00D285',
        sound: 'default',
        enableVibrate: true,
      });
    }
  } catch {
    // Gracefully ignore in environments without native notification support
  }
}

export async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    await initializeNotifications();
    const existing = await Notifications.getPermissionsAsync();
    if (existing.status === 'granted') {
      return true;
    }
    const requested = await Notifications.requestPermissionsAsync();
    return requested.status === 'granted';
  } catch {
    return false;
  }
}

export async function scheduleRestFinishedNotification(
  endTimestampMs: number,
  exerciseName?: string
): Promise<string | null> {
  if (Platform.OS === 'web') return null;

  const granted = await ensureNotificationPermission();
  if (!granted) return null;

  const delayMs = endTimestampMs - Date.now();
  if (delayMs <= 500) return null;

  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Descanso finalizado!',
        body: exerciseName
          ? `Hora da próxima série de ${exerciseName}.`
          : 'Seu cronômetro de descanso zerou. Bora pra próxima série!',
        sound: 'default',
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(endTimestampMs),
        channelId: Platform.OS === 'android' ? REST_TIMER_CHANNEL_ID : undefined,
      },
    });
    return id;
  } catch {
    return null;
  }
}

export async function cancelScheduledNotification(
  notificationId: string | null
): Promise<void> {
  if (!notificationId || Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // Ignore if notification already fired or was removed
  }
}
