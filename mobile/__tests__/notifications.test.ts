import * as Notifications from 'expo-notifications';

import {
  cancelHydrationReminderNotifications,
  scheduleHydrationReminderNotifications,
} from '../src/notifications/notifications';
import { createDefaultReminderTimes } from '../src/utils/reminders';

describe('notifications', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('schedules daily hydration reminders from configured times', async () => {
    const result = await scheduleHydrationReminderNotifications(
      createDefaultReminderTimes().slice(0, 2)
    );

    expect(result).toEqual({
      status: 'scheduled',
      notificationIds: ['test-notification-id', 'test-notification-id'],
    });
    expect(Notifications.getAllScheduledNotificationsAsync).toHaveBeenCalled();
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({
          title: 'Hora de beber água',
          body: 'Que tal beber água agora?',
          data: expect.objectContaining({
            source: 'watera-reminder-notification',
            reminderTimeId: 'morning',
            reminderTime: '08:00',
          }),
        }),
        trigger: expect.objectContaining({
          type: 'daily',
          hour: 8,
          minute: 0,
        }),
      })
    );
  });

  it('does not schedule reminders when notification permission is denied', async () => {
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
    });
    (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
    });

    const result = await scheduleHydrationReminderNotifications(
      createDefaultReminderTimes()
    );

    expect(result).toEqual({
      status: 'permission-denied',
    });
    expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('cancels only scheduled Watera reminder notifications', async () => {
    (
      Notifications.getAllScheduledNotificationsAsync as jest.Mock
    ).mockResolvedValueOnce([
      {
        identifier: 'watera-reminder-1',
        content: {
          data: {
            source: 'watera-reminder-notification',
          },
        },
      },
      {
        identifier: 'other-notification',
        content: {
          data: {
            source: 'another-feature',
          },
        },
      },
    ]);

    await cancelHydrationReminderNotifications();

    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith(
      'watera-reminder-1'
    );
    expect(
      Notifications.cancelScheduledNotificationAsync
    ).not.toHaveBeenCalledWith('other-notification');
  });

  it('cleans up reminder notifications when scheduling fails partway', async () => {
    (
      Notifications.getAllScheduledNotificationsAsync as jest.Mock
    ).mockResolvedValueOnce([]);
    (
      Notifications.getAllScheduledNotificationsAsync as jest.Mock
    ).mockResolvedValueOnce([
      {
        identifier: 'partial-watera-reminder',
        content: {
          data: {
            source: 'watera-reminder-notification',
          },
        },
      },
    ]);
    (
      Notifications.scheduleNotificationAsync as jest.Mock
    ).mockRejectedValueOnce(new Error('schedule failed'));

    await expect(
      scheduleHydrationReminderNotifications(createDefaultReminderTimes())
    ).rejects.toThrow('schedule failed');

    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith(
      'partial-watera-reminder'
    );
  });
});
