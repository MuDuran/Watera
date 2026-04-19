import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const WATERA_TEST_NOTIFICATION_CHANNEL_ID = 'watera-test-reminders';

export type TestNotificationResult =
  | {
      status: 'scheduled';
      notificationId: string;
    }
  | {
      status: 'permission-denied';
    };

export type NotificationPermissionRequestResult =
  | {
      status: 'granted';
    }
  | {
      status: 'denied';
    };

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function ensureNotificationPermission(): Promise<boolean> {
  const currentPermission = await Notifications.getPermissionsAsync();

  if (currentPermission.granted) {
    return true;
  }

  const requestedPermission = await Notifications.requestPermissionsAsync();

  return requestedPermission.granted;
}

export async function hasNotificationPermission(): Promise<boolean> {
  const currentPermission = await Notifications.getPermissionsAsync();

  return currentPermission.granted;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionRequestResult> {
  const hasPermission = await ensureNotificationPermission();

  return {
    status: hasPermission ? 'granted' : 'denied',
  };
}

async function configureAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }

  await Notifications.setNotificationChannelAsync(
    WATERA_TEST_NOTIFICATION_CHANNEL_ID,
    {
      name: 'Watera Testes',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#1A9AF7',
    }
  );
}

export async function scheduleTestHydrationNotification(): Promise<TestNotificationResult> {
  const hasPermission = await ensureNotificationPermission();

  if (!hasPermission) {
    return {
      status: 'permission-denied',
    };
  }

  await configureAndroidNotificationChannel();

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Hora de beber água',
      body: 'Faça um registro no Watera para manter seu progresso.',
      sound: true,
      data: {
        source: 'watera-test-notification',
      },
    },
    trigger:
      Platform.OS === 'android'
        ? {
            channelId: WATERA_TEST_NOTIFICATION_CHANNEL_ID,
          }
        : null,
  });

  return {
    status: 'scheduled',
    notificationId,
  };
}
