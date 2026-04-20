export type HydrationEntry = {
  id: string;
  amountMl: number;
  createdAt: string;
};

export type HydrationGoalChange = {
  id: string;
  previousGoalMl: number;
  nextGoalMl: number;
  createdAt: string;
};

export type HydrationDayRecord = {
  date: string;
  dailyGoalMl: number;
  totalMl: number;
  entries: HydrationEntry[];
  goalChanges: HydrationGoalChange[];
};

export type HydrationHistoryByDate = Record<string, HydrationDayRecord>;

export type HydrationActivityLevel = 'light' | 'moderate' | 'intense';

export type HydrationProfileGender = 'male' | 'female' | 'preferNotToSay';

export type HydrationUserProfile = {
  weightKg: number;
  gender: HydrationProfileGender;
  activityLevel: HydrationActivityLevel;
  suggestedDailyGoalMl: number;
};

export type NotificationPermissionPromptStatus =
  | 'notAsked'
  | 'accepted'
  | 'dismissed';

export type HydrationReminderTime = {
  id: string;
  time: string;
  label: string;
};

export type CompleteOnboardingInput = {
  userProfile: HydrationUserProfile;
  reminderTimes: HydrationReminderTime[];
  notificationPermissionPromptStatus: NotificationPermissionPromptStatus;
  areReminderNotificationsEnabled: boolean;
};

export type PersistedHydrationState = {
  currentDay: HydrationDayRecord;
  historyByDate: HydrationHistoryByDate;
  hasCompletedOnboarding: boolean;
  userProfile: HydrationUserProfile | null;
  notificationPermissionPromptStatus: NotificationPermissionPromptStatus;
  areReminderNotificationsEnabled: boolean;
  reminderTimes: HydrationReminderTime[];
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
