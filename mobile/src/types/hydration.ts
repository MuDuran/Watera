export type HydrationEntry = {
  id: string;
  amountMl: number;
  createdAt: string;
};

export type HydrationDayRecord = {
  date: string;
  dailyGoalMl: number;
  totalMl: number;
  entries: HydrationEntry[];
};

export type HydrationHistoryByDate = Record<string, HydrationDayRecord>;

export type PersistedHydrationState = {
  currentDay: HydrationDayRecord;
  historyByDate: HydrationHistoryByDate;
};

export type PreviousDaySummary = {
  totalMl: number;
  entriesCount: number;
  date: string;
};

export type LoadAppStateResult = {
  state: PersistedHydrationState;
  previousDaySummary: PreviousDaySummary | null;
  requiresDayResetConfirmation: boolean;
};
