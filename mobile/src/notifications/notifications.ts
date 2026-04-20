import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { HydrationReminderTime } from '../types/hydration';

const WATERA_TEST_NOTIFICATION_CHANNEL_ID = 'watera-test-reminders';
const WATERA_REMINDER_NOTIFICATION_CHANNEL_ID = 'watera-reminders';
const WATERA_REMINDER_NOTIFICATION_SOURCE = 'watera-reminder-notification';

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

export type ReminderNotificationsScheduleResult =
  | {
      status: 'scheduled';
      notificationIds: string[];
    }
  | {
      status: 'permission-denied';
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

async function configureAndroidReminderNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }

  await Notifications.setNotificationChannelAsync(
    WATERA_REMINDER_NOTIFICATION_CHANNEL_ID,
    {
      name: 'Watera Lembretes',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#1A9AF7',
    }
  );
}

function getReminderTimeParts(reminderTime: HydrationReminderTime) {
  const [hour, minute] = reminderTime.time.split(':').map(Number);

  return {
    hour,
    minute,
  };
}

function isWateraReminderNotification(
  notificationRequest: Notifications.NotificationRequest
): boolean {
  return (
    notificationRequest.content.data?.source ===
    WATERA_REMINDER_NOTIFICATION_SOURCE
  );
}

export async function cancelHydrationReminderNotifications(): Promise<void> {
  const scheduledNotifications =
    await Notifications.getAllScheduledNotificationsAsync();
  const wateraReminderNotifications = scheduledNotifications.filter(
    isWateraReminderNotification
  );

  await Promise.all(
    wateraReminderNotifications.map((notificationRequest) =>
      Notifications.cancelScheduledNotificationAsync(
        notificationRequest.identifier
      )
    )
  );
}

export async function scheduleHydrationReminderNotifications(
  reminderTimes: HydrationReminderTime[]
): Promise<ReminderNotificationsScheduleResult> {
  const hasPermission = await ensureNotificationPermission();

  if (!hasPermission) {
    return {
      status: 'permission-denied',
    };
  }

  await configureAndroidReminderNotificationChannel();
  await cancelHydrationReminderNotifications();

  try {
    const notificationIds = await Promise.all(
      reminderTimes.map((reminderTime) => {
        const { hour, minute } = getReminderTimeParts(reminderTime);

        return Notifications.scheduleNotificationAsync({
          content: {
            title: 'Hora de beber água',
            body: 'Que tal beber água agora?',
            sound: true,
            data: {
              source: WATERA_REMINDER_NOTIFICATION_SOURCE,
              reminderTimeId: reminderTime.id,
              reminderTime: reminderTime.time,
            },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour,
            minute,
            channelId:
              Platform.OS === 'android'
                ? WATERA_REMINDER_NOTIFICATION_CHANNEL_ID
                : undefined,
          },
        });
      })
    );

    return {
      status: 'scheduled',
      notificationIds,
    };
  } catch (error) {
    await cancelHydrationReminderNotifications();
    throw error;
  }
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
