import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  HydrationDayRecord,
  HydrationEntry,
  HydrationHistoryByDate,
  LoadAppStateResult,
  PersistedHydrationState,
  PreviousDaySummary,
} from '../types/hydration';
import { getTodayDateKey } from '../utils/date';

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
    },
    historyByDate: {},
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

function isValidHydrationDayRecord(
  value: unknown
): value is HydrationDayRecord {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const dayRecord = value as Record<string, unknown>;

  return (
    typeof dayRecord.date === 'string' &&
    typeof dayRecord.dailyGoalMl === 'number' &&
    Number.isFinite(dayRecord.dailyGoalMl) &&
    typeof dayRecord.totalMl === 'number' &&
    Number.isFinite(dayRecord.totalMl) &&
    Array.isArray(dayRecord.entries) &&
    dayRecord.entries.every(isValidHydrationEntry)
  );
}

function normalizePersistedHydrationState(
  value: unknown
): PersistedHydrationState | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const state = value as Record<string, unknown>;

  if (!isValidHydrationDayRecord(state.currentDay)) {
    return null;
  }

  const rawHistoryByDate = state.historyByDate;
  const historyByDate: HydrationHistoryByDate = {};

  if (rawHistoryByDate && typeof rawHistoryByDate === 'object') {
    for (const [dateKey, dayRecord] of Object.entries(rawHistoryByDate)) {
      if (isValidHydrationDayRecord(dayRecord)) {
        historyByDate[dateKey] = dayRecord;
      }
    }
  }

  return {
    currentDay: state.currentDay,
    historyByDate,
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
  };
}

function hasMeaningfulHydration(dayRecord: HydrationDayRecord): boolean {
  return dayRecord.totalMl > 0 || dayRecord.entries.length > 0;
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
