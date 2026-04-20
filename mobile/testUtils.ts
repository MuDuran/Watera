import AsyncStorage from '@react-native-async-storage/async-storage';

import { APP_STATE_STORAGE_KEY } from './src/storage/appStorage';
import { PersistedHydrationState } from './src/types/hydration';
import { createDefaultReminderTimes } from './src/utils/reminders';

export function buildCompletedAppState(
  overrides: Partial<PersistedHydrationState> = {}
): PersistedHydrationState {
  const baseState: PersistedHydrationState = {
    currentDay: {
      date: new Date().toISOString().slice(0, 10),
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

  return {
    ...baseState,
    ...overrides,
    currentDay: {
      ...baseState.currentDay,
      ...overrides.currentDay,
    },
    historyByDate: overrides.historyByDate ?? baseState.historyByDate,
  };
}

export async function saveCompletedAppState(
  state = buildCompletedAppState()
): Promise<void> {
  await AsyncStorage.setItem(APP_STATE_STORAGE_KEY, JSON.stringify(state));
}
