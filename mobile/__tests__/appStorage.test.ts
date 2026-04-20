import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  APP_STATE_STORAGE_KEY,
  archiveCurrentDayAndStartNewDay,
  buildPreviousDaySummary,
  getInitialAppState,
  HISTORY_RETENTION_DAYS,
  loadAppState,
  pruneHistoryByRetention,
  saveAppState,
} from '../src/storage/appStorage';
import { PersistedHydrationState } from '../src/types/hydration';
import { createDefaultReminderTimes } from '../src/utils/reminders';

describe('appStorage', () => {
  beforeEach(() => {
    AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('returns the initial state when there is no saved value', async () => {
    const result = await loadAppState('2026-04-04');

    expect(result.state).toEqual(getInitialAppState('2026-04-04'));
    expect(result.previousDaySummary).toBeNull();
    expect(result.requiresDayResetConfirmation).toBe(false);
  });

  it('restores the saved state when it belongs to the same day', async () => {
    const savedState = {
      currentDay: {
        date: '2026-04-04',
        dailyGoalMl: 2000,
        totalMl: 620,
        entries: [
          {
            id: 'entry-1',
            amountMl: 250,
            createdAt: '2026-04-04T09:10:00.000Z',
          },
        ],
        goalChanges: [],
      },
      historyByDate: {},
      hasCompletedOnboarding: true,
      userProfile: {
        weightKg: 70,
        gender: 'preferNotToSay',
        activityLevel: 'moderate',
        suggestedDailyGoalMl: 2000,
      },
      notificationPermissionPromptStatus: 'accepted',
      areReminderNotificationsEnabled: true,
      reminderTimes: createDefaultReminderTimes(),
    };

    await AsyncStorage.setItem(
      APP_STATE_STORAGE_KEY,
      JSON.stringify(savedState)
    );

    const result = await loadAppState('2026-04-04');

    expect(result.state).toEqual(savedState);
    expect(result.previousDaySummary).toBeNull();
    expect(result.requiresDayResetConfirmation).toBe(false);
  });

  it('treats valid legacy saved state as an existing user', async () => {
    const legacySavedState = {
      currentDay: {
        date: '2026-04-04',
        dailyGoalMl: 2000,
        totalMl: 620,
        entries: [
          {
            id: 'entry-1',
            amountMl: 250,
            createdAt: '2026-04-04T09:10:00.000Z',
          },
        ],
      },
      historyByDate: {},
    };

    await AsyncStorage.setItem(
      APP_STATE_STORAGE_KEY,
      JSON.stringify(legacySavedState)
    );

    const result = await loadAppState('2026-04-04');

    expect(result.state).toEqual({
      ...legacySavedState,
      currentDay: {
        ...legacySavedState.currentDay,
        goalChanges: [],
      },
      hasCompletedOnboarding: true,
      userProfile: null,
      notificationPermissionPromptStatus: 'notAsked',
      areReminderNotificationsEnabled: false,
      reminderTimes: createDefaultReminderTimes(),
    });
    expect(result.previousDaySummary).toBeNull();
    expect(result.requiresDayResetConfirmation).toBe(false);
  });

  it('prepares a day summary when the saved state is from another day', async () => {
    const savedState = {
      currentDay: {
        date: '2026-04-03',
        dailyGoalMl: 2100,
        totalMl: 620,
        entries: [
          {
            id: 'entry-1',
            amountMl: 250,
            createdAt: '2026-04-03T09:10:00.000Z',
          },
          {
            id: 'entry-2',
            amountMl: 370,
            createdAt: '2026-04-03T11:40:00.000Z',
          },
        ],
        goalChanges: [],
      },
      historyByDate: {},
      hasCompletedOnboarding: true,
      userProfile: {
        weightKg: 70,
        gender: 'preferNotToSay',
        activityLevel: 'moderate',
        suggestedDailyGoalMl: 2100,
      },
      notificationPermissionPromptStatus: 'dismissed',
      areReminderNotificationsEnabled: false,
      reminderTimes: createDefaultReminderTimes(),
    };

    await AsyncStorage.setItem(
      APP_STATE_STORAGE_KEY,
      JSON.stringify(savedState)
    );

    const result = await loadAppState('2026-04-04');

    expect(result.state).toEqual(savedState);
    expect(result.previousDaySummary).toEqual({
      totalMl: 620,
      entriesCount: 2,
      date: '2026-04-03',
    });
    expect(result.requiresDayResetConfirmation).toBe(true);
  });

  it('falls back to the initial state when the saved JSON is invalid', async () => {
    await AsyncStorage.setItem(APP_STATE_STORAGE_KEY, '{invalid-json');

    const result = await loadAppState('2026-04-04');

    expect(result.state).toEqual(getInitialAppState('2026-04-04'));
    expect(result.previousDaySummary).toBeNull();
    expect(result.requiresDayResetConfirmation).toBe(false);
  });

  it('falls back to the initial state when the saved JSON shape is invalid', async () => {
    await AsyncStorage.setItem(
      APP_STATE_STORAGE_KEY,
      JSON.stringify({
        totalMl: 620,
      })
    );

    const result = await loadAppState('2026-04-04');

    expect(result.state).toEqual(getInitialAppState('2026-04-04'));
    expect(result.previousDaySummary).toBeNull();
    expect(result.requiresDayResetConfirmation).toBe(false);
  });

  it('saves the state in AsyncStorage', async () => {
    const state = getInitialAppState('2026-04-04');

    await saveAppState(state);

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      APP_STATE_STORAGE_KEY,
      JSON.stringify(state)
    );
  });

  it('builds the previous day summary and next day state helpers correctly', () => {
    const previousState: PersistedHydrationState = {
      currentDay: {
        date: '2026-04-03',
        dailyGoalMl: 2000,
        totalMl: 900,
        entries: [
          {
            id: 'entry-1',
            amountMl: 300,
            createdAt: '2026-04-03T08:00:00.000Z',
          },
          {
            id: 'entry-2',
            amountMl: 600,
            createdAt: '2026-04-03T10:00:00.000Z',
          },
        ],
        goalChanges: [],
      },
      historyByDate: {},
      hasCompletedOnboarding: true,
      userProfile: {
        weightKg: 70,
        gender: 'preferNotToSay',
        activityLevel: 'moderate',
        suggestedDailyGoalMl: 2000,
      },
      notificationPermissionPromptStatus: 'accepted',
      areReminderNotificationsEnabled: true,
      reminderTimes: createDefaultReminderTimes(),
    };

    expect(buildPreviousDaySummary(previousState)).toEqual({
      totalMl: 900,
      entriesCount: 2,
      date: '2026-04-03',
    });

    expect(
      archiveCurrentDayAndStartNewDay(previousState, '2026-04-04')
    ).toEqual({
      currentDay: {
        date: '2026-04-04',
        dailyGoalMl: 2000,
        totalMl: 0,
        entries: [],
        goalChanges: [],
      },
      historyByDate: {
        '2026-04-03': previousState.currentDay,
      },
      hasCompletedOnboarding: true,
      userProfile: previousState.userProfile,
      notificationPermissionPromptStatus: 'accepted',
      areReminderNotificationsEnabled: true,
      reminderTimes: previousState.reminderTimes,
    });
  });

  it('does not archive an empty day when the user had no consumption', () => {
    const previousState: PersistedHydrationState = {
      currentDay: {
        date: '2026-04-03',
        dailyGoalMl: 2000,
        totalMl: 0,
        entries: [],
        goalChanges: [],
      },
      historyByDate: {},
      hasCompletedOnboarding: true,
      userProfile: {
        weightKg: 70,
        gender: 'preferNotToSay',
        activityLevel: 'moderate',
        suggestedDailyGoalMl: 2000,
      },
      notificationPermissionPromptStatus: 'dismissed',
      areReminderNotificationsEnabled: false,
      reminderTimes: createDefaultReminderTimes(),
    };

    expect(
      archiveCurrentDayAndStartNewDay(previousState, '2026-04-04')
    ).toEqual({
      currentDay: {
        date: '2026-04-04',
        dailyGoalMl: 2000,
        totalMl: 0,
        entries: [],
        goalChanges: [],
      },
      historyByDate: {},
      hasCompletedOnboarding: true,
      userProfile: previousState.userProfile,
      notificationPermissionPromptStatus: 'dismissed',
      areReminderNotificationsEnabled: false,
      reminderTimes: previousState.reminderTimes,
    });
  });

  it('prunes history to the configured retention window', () => {
    const historyByDate = Object.fromEntries(
      Array.from({ length: HISTORY_RETENTION_DAYS + 2 }, (_, index) => {
        const date = `2026-${String(Math.floor(index / 28) + 1).padStart(
          2,
          '0'
        )}-${String((index % 28) + 1).padStart(2, '0')}`;

        return [
          date,
          {
            date,
            dailyGoalMl: 2000,
            totalMl: index + 1,
            entries: [],
            goalChanges: [],
          },
        ];
      })
    );

    const prunedHistory = pruneHistoryByRetention(historyByDate, 90);

    expect(Object.keys(prunedHistory)).toHaveLength(90);
    expect(prunedHistory['2026-01-01']).toBeUndefined();
    expect(prunedHistory['2026-01-02']).toBeUndefined();
    expect(prunedHistory['2026-04-08']).toBeDefined();
  });
});
