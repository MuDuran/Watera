import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  HydrationDayRecord,
  HydrationEntry,
  HydrationGoalChange,
  HydrationHistoryByDate,
  HydrationReminderTime,
  HydrationUserProfile,
  LoadAppStateResult,
  NotificationPermissionPromptStatus,
  PersistedHydrationState,
  PreviousDaySummary,
} from '../types/hydration';
import { getTodayDateKey } from '../utils/date';
import { isValidProfileWeight } from '../utils/hydration';
import {
  createDefaultReminderTimes,
  normalizeReminderTimes,
} from '../utils/reminders';

export const APP_STATE_STORAGE_KEY = '@watera/app-state';
export const DEFAULT_DAILY_GOAL_ML = 2000;
export const HISTORY_RETENTION_DAYS = 90;

export function getInitialAppState(
  todayDate = getTodayDateKey()
): PersistedHydrationState {
  return {
    currentDay: {
      date: todayDate,
      dailyGoalMl: DEFAULT_DAILY_GOAL_ML,
      totalMl: 0,
      entries: [],
      goalChanges: [],
    },
    historyByDate: {},
    hasCompletedOnboarding: false,
    userProfile: null,
    notificationPermissionPromptStatus: 'notAsked',
    areReminderNotificationsEnabled: false,
    reminderTimes: createDefaultReminderTimes(),
  };
}

export function buildPreviousDaySummary(
  state: PersistedHydrationState
): PreviousDaySummary {
  return {
    totalMl: state.currentDay.totalMl,
    entriesCount: state.currentDay.entries.length,
    date: state.currentDay.date,
  };
}

function isValidHydrationEntry(value: unknown): value is HydrationEntry {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const entry = value as Record<string, unknown>;

  return (
    typeof entry.id === 'string' &&
    typeof entry.amountMl === 'number' &&
    Number.isFinite(entry.amountMl) &&
    typeof entry.createdAt === 'string'
  );
}

function isValidHydrationGoalChange(
  value: unknown
): value is HydrationGoalChange {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const goalChange = value as Record<string, unknown>;

  return (
    typeof goalChange.id === 'string' &&
    typeof goalChange.previousGoalMl === 'number' &&
    Number.isFinite(goalChange.previousGoalMl) &&
    typeof goalChange.nextGoalMl === 'number' &&
    Number.isFinite(goalChange.nextGoalMl) &&
    typeof goalChange.createdAt === 'string'
  );
}

function normalizeHydrationDayRecord(
  value: unknown
): HydrationDayRecord | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const dayRecord = value as Record<string, unknown>;
  const date = dayRecord.date;
  const dailyGoalMl = dayRecord.dailyGoalMl;
  const totalMl = dayRecord.totalMl;
  const entries = dayRecord.entries;

  if (
    typeof date !== 'string' ||
    typeof dailyGoalMl !== 'number' ||
    !Number.isFinite(dailyGoalMl) ||
    typeof totalMl !== 'number' ||
    !Number.isFinite(totalMl) ||
    !Array.isArray(entries) ||
    !entries.every(isValidHydrationEntry)
  ) {
    return null;
  }

  const goalChanges =
    Array.isArray(dayRecord.goalChanges) &&
    dayRecord.goalChanges.every(isValidHydrationGoalChange)
      ? dayRecord.goalChanges
      : [];

  return {
    date,
    dailyGoalMl,
    totalMl,
    entries,
    goalChanges,
  };
}

function isValidHydrationUserProfile(
  value: unknown
): value is HydrationUserProfile {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const userProfile = value as Record<string, unknown>;
  const validGenders = ['male', 'female', 'preferNotToSay'];
  const validActivityLevels = ['light', 'moderate', 'intense'];

  return (
    typeof userProfile.weightKg === 'number' &&
    Number.isFinite(userProfile.weightKg) &&
    isValidProfileWeight(userProfile.weightKg) &&
    typeof userProfile.gender === 'string' &&
    validGenders.includes(userProfile.gender) &&
    typeof userProfile.activityLevel === 'string' &&
    validActivityLevels.includes(userProfile.activityLevel) &&
    typeof userProfile.suggestedDailyGoalMl === 'number' &&
    Number.isFinite(userProfile.suggestedDailyGoalMl) &&
    userProfile.suggestedDailyGoalMl > 0
  );
}

function normalizeNotificationPermissionPromptStatus(
  value: unknown
): NotificationPermissionPromptStatus {
  const validStatuses: NotificationPermissionPromptStatus[] = [
    'notAsked',
    'accepted',
    'dismissed',
  ];

  return typeof value === 'string' &&
    validStatuses.includes(value as NotificationPermissionPromptStatus)
    ? (value as NotificationPermissionPromptStatus)
    : 'notAsked';
}

function normalizeHydrationReminderTimes(
  value: unknown
): HydrationReminderTime[] {
  return normalizeReminderTimes(value);
}

function normalizePersistedHydrationState(
  value: unknown
): PersistedHydrationState | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const state = value as Record<string, unknown>;

  const currentDay = normalizeHydrationDayRecord(state.currentDay);

  if (!currentDay) {
    return null;
  }

  const rawHistoryByDate = state.historyByDate;
  const historyByDate: HydrationHistoryByDate = {};

  if (rawHistoryByDate && typeof rawHistoryByDate === 'object') {
    for (const [dateKey, dayRecord] of Object.entries(rawHistoryByDate)) {
      const normalizedDayRecord = normalizeHydrationDayRecord(dayRecord);

      if (normalizedDayRecord) {
        historyByDate[dateKey] = normalizedDayRecord;
      }
    }
  }

  const hasOnboardingFlag = typeof state.hasCompletedOnboarding === 'boolean';

  return {
    currentDay,
    historyByDate,
    hasCompletedOnboarding: hasOnboardingFlag
      ? state.hasCompletedOnboarding === true
      : true,
    userProfile: isValidHydrationUserProfile(state.userProfile)
      ? state.userProfile
      : null,
    notificationPermissionPromptStatus:
      normalizeNotificationPermissionPromptStatus(
        state.notificationPermissionPromptStatus
      ),
    areReminderNotificationsEnabled:
      state.areReminderNotificationsEnabled === true,
    reminderTimes: normalizeHydrationReminderTimes(state.reminderTimes),
  };
}

function createEmptyDayRecord(
  dailyGoalMl: number,
  todayDate: string
): HydrationDayRecord {
  return {
    date: todayDate,
    dailyGoalMl,
    totalMl: 0,
    entries: [],
    goalChanges: [],
  };
}

function hasMeaningfulHydration(dayRecord: HydrationDayRecord): boolean {
  return (
    dayRecord.totalMl > 0 ||
    dayRecord.entries.length > 0 ||
    dayRecord.goalChanges.length > 0
  );
}

export function pruneHistoryByRetention(
  historyByDate: HydrationHistoryByDate,
  retentionDays = HISTORY_RETENTION_DAYS
): HydrationHistoryByDate {
  const orderedEntries = Object.entries(historyByDate).sort(
    ([dateA], [dateB]) => dateB.localeCompare(dateA)
  );

  return Object.fromEntries(orderedEntries.slice(0, retentionDays));
}

export function archiveCurrentDayAndStartNewDay(
  previousState: PersistedHydrationState,
  todayDate = getTodayDateKey(),
  retentionDays = HISTORY_RETENTION_DAYS
): PersistedHydrationState {
  const nextHistorySource = hasMeaningfulHydration(previousState.currentDay)
    ? {
        ...previousState.historyByDate,
        [previousState.currentDay.date]: previousState.currentDay,
      }
    : previousState.historyByDate;

  const nextHistoryByDate = pruneHistoryByRetention(
    nextHistorySource,
    retentionDays
  );

  return {
    currentDay: createEmptyDayRecord(
      previousState.currentDay.dailyGoalMl,
      todayDate
    ),
    historyByDate: nextHistoryByDate,
    hasCompletedOnboarding: previousState.hasCompletedOnboarding,
    userProfile: previousState.userProfile,
    notificationPermissionPromptStatus:
      previousState.notificationPermissionPromptStatus,
    areReminderNotificationsEnabled:
      previousState.areReminderNotificationsEnabled,
    reminderTimes: previousState.reminderTimes,
  };
}

export async function loadAppState(
  todayDate = getTodayDateKey()
): Promise<LoadAppStateResult> {
  const savedValue = await AsyncStorage.getItem(APP_STATE_STORAGE_KEY);

  if (!savedValue) {
    return {
      state: getInitialAppState(todayDate),
      previousDaySummary: null,
      requiresDayResetConfirmation: false,
    };
  }

  try {
    const parsedState = normalizePersistedHydrationState(
      JSON.parse(savedValue)
    );

    if (!parsedState) {
      return {
        state: getInitialAppState(todayDate),
        previousDaySummary: null,
        requiresDayResetConfirmation: false,
      };
    }

    if (parsedState.currentDay.date === todayDate) {
      return {
        state: parsedState,
        previousDaySummary: null,
        requiresDayResetConfirmation: false,
      };
    }

    return {
      state: parsedState,
      previousDaySummary: buildPreviousDaySummary(parsedState),
      requiresDayResetConfirmation: true,
    };
  } catch {
    return {
      state: getInitialAppState(todayDate),
      previousDaySummary: null,
      requiresDayResetConfirmation: false,
    };
  }
}

export async function saveAppState(
  state: PersistedHydrationState
): Promise<void> {
  await AsyncStorage.setItem(APP_STATE_STORAGE_KEY, JSON.stringify(state));
}
