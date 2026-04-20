import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';

import {
  archiveCurrentDayAndStartNewDay,
  getInitialAppState,
  loadAppState,
  saveAppState,
} from '../storage/appStorage';
import {
  CompleteOnboardingInput,
  HydrationDayRecord,
  HydrationReminderTime,
  HydrationUserProfile,
  NotificationPermissionPromptStatus,
  PersistedHydrationState,
  PreviousDaySummary,
} from '../types/hydration';
import {
  calculateProgressPercentage,
  getClampedProgress,
  getRemainingMl,
  parseWaterIntake,
  roundWaterIntake,
} from '../utils/hydration';

type HydrationContextValue = {
  hydrationState: PersistedHydrationState;
  intakeInput: string;
  errorMessage: string | null;
  previousDaySummary: PreviousDaySummary | null;
  requiresDayResetConfirmation: boolean;
  progressPercentage: number;
  remainingMl: number;
  historyDays: HydrationDayRecord[];
  isHydrationStateLoaded: boolean;
  handleInputChange: (value: string) => void;
  handleRegisterWater: () => void;
  handleRegisterQuickAmount: (amountMl: number) => void;
  handleUndoLastEntry: () => void;
  handleConfirmNewDay: () => void;
  handleCompleteOnboarding: (input: CompleteOnboardingInput) => void;
  handleUpdateDailyGoal: (dailyGoalMl: number) => void;
  handleUpdateSuggestedDailyGoal: (userProfile: HydrationUserProfile) => void;
  handleUpdateNotificationPermissionPromptStatus: (
    status: NotificationPermissionPromptStatus
  ) => void;
  handleUpdateReminderNotificationsEnabled: (isEnabled: boolean) => void;
  handleUpdateReminderTimes: (reminderTimes: HydrationReminderTime[]) => void;
  handleResetOnboardingForTesting: () => void;
};

const HydrationContext = createContext<HydrationContextValue | undefined>(
  undefined
);

type HydrationProviderProps = {
  children: ReactNode;
};

export function HydrationProvider({ children }: HydrationProviderProps) {
  const [hydrationState, setHydrationState] = useState(() =>
    getInitialAppState()
  );
  const [intakeInput, setIntakeInput] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isHydrationStateLoaded, setIsHydrationStateLoaded] = useState(false);
  const [previousDaySummary, setPreviousDaySummary] =
    useState<PreviousDaySummary | null>(null);
  const [requiresDayResetConfirmation, setRequiresDayResetConfirmation] =
    useState(false);

  const rawProgress = calculateProgressPercentage(
    hydrationState.currentDay.totalMl,
    hydrationState.currentDay.dailyGoalMl
  );
  const progressPercentage = getClampedProgress(rawProgress);
  const remainingMl = getRemainingMl(
    hydrationState.currentDay.totalMl,
    hydrationState.currentDay.dailyGoalMl
  );
  const historyDays = Object.values(hydrationState.historyByDate);

  useEffect(() => {
    let isMounted = true;

    async function hydrateApp() {
      const result = await loadAppState();

      if (!isMounted) {
        return;
      }

      setHydrationState(result.state);
      setPreviousDaySummary(result.previousDaySummary);
      setRequiresDayResetConfirmation(result.requiresDayResetConfirmation);
      setIsHydrationStateLoaded(true);
    }

    hydrateApp();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrationStateLoaded || requiresDayResetConfirmation) {
      return;
    }

    saveAppState(hydrationState);
  }, [hydrationState, isHydrationStateLoaded, requiresDayResetConfirmation]);

  function registerWaterAmount(amountMl: number) {
    setHydrationState((currentState) => ({
      ...currentState,
      currentDay: {
        ...currentState.currentDay,
        totalMl: currentState.currentDay.totalMl + amountMl,
        entries: [
          ...currentState.currentDay.entries,
          {
            id: `entry-${Date.now()}-${currentState.currentDay.entries.length}`,
            amountMl,
            createdAt: new Date().toISOString(),
          },
        ],
      },
    }));
  }

  function handleRegisterWater() {
    const parsedValue = parseWaterIntake(intakeInput);

    if (parsedValue === null) {
      setErrorMessage('Informe um número maior que zero.');
      return;
    }

    registerWaterAmount(roundWaterIntake(parsedValue));
    setIntakeInput('');
    setErrorMessage(null);
  }

  function handleRegisterQuickAmount(amountMl: number) {
    registerWaterAmount(amountMl);
    setIntakeInput('');
    setErrorMessage(null);
  }

  function handleUndoLastEntry() {
    setHydrationState((currentState) => {
      const entries = currentState.currentDay.entries;
      const lastEntry = entries.at(-1);

      if (!lastEntry) {
        return currentState;
      }

      return {
        ...currentState,
        currentDay: {
          ...currentState.currentDay,
          totalMl: Math.max(
            0,
            currentState.currentDay.totalMl - lastEntry.amountMl
          ),
          entries: entries.slice(0, -1),
        },
      };
    });
    setErrorMessage(null);
  }

  function handleInputChange(value: string) {
    setIntakeInput(value);

    if (errorMessage) {
      setErrorMessage(null);
    }
  }

  function handleConfirmNewDay() {
    setHydrationState((currentState) =>
      archiveCurrentDayAndStartNewDay(currentState)
    );
    setRequiresDayResetConfirmation(false);
    setPreviousDaySummary(null);
  }

  function handleCompleteOnboarding(input: CompleteOnboardingInput) {
    setHydrationState((currentState) => ({
      ...currentState,
      hasCompletedOnboarding: true,
      userProfile: input.userProfile,
      reminderTimes: input.reminderTimes,
      notificationPermissionPromptStatus:
        input.notificationPermissionPromptStatus,
      areReminderNotificationsEnabled: input.areReminderNotificationsEnabled,
      currentDay: {
        ...currentState.currentDay,
        dailyGoalMl: input.userProfile.suggestedDailyGoalMl,
      },
    }));
  }

  function getGoalChangesForUpdatedGoal(
    currentState: PersistedHydrationState,
    nextGoalMl: number
  ) {
    const previousGoalMl = currentState.currentDay.dailyGoalMl;

    if (previousGoalMl === nextGoalMl) {
      return currentState.currentDay.goalChanges;
    }

    return [
      ...currentState.currentDay.goalChanges,
      {
        id: `goal-change-${Date.now()}-${currentState.currentDay.goalChanges.length}`,
        previousGoalMl,
        nextGoalMl,
        createdAt: new Date().toISOString(),
      },
    ];
  }

  function handleUpdateDailyGoal(dailyGoalMl: number) {
    setHydrationState((currentState) => ({
      ...currentState,
      currentDay: {
        ...currentState.currentDay,
        dailyGoalMl,
        goalChanges: getGoalChangesForUpdatedGoal(currentState, dailyGoalMl),
      },
    }));
  }

  function handleUpdateSuggestedDailyGoal(userProfile: HydrationUserProfile) {
    setHydrationState((currentState) => ({
      ...currentState,
      userProfile,
      currentDay: {
        ...currentState.currentDay,
        dailyGoalMl: userProfile.suggestedDailyGoalMl,
        goalChanges: getGoalChangesForUpdatedGoal(
          currentState,
          userProfile.suggestedDailyGoalMl
        ),
      },
    }));
  }

  function handleUpdateNotificationPermissionPromptStatus(
    status: NotificationPermissionPromptStatus
  ) {
    setHydrationState((currentState) => ({
      ...currentState,
      notificationPermissionPromptStatus: status,
    }));
  }

  function handleUpdateReminderNotificationsEnabled(isEnabled: boolean) {
    setHydrationState((currentState) => ({
      ...currentState,
      areReminderNotificationsEnabled: isEnabled,
    }));
  }

  function handleUpdateReminderTimes(reminderTimes: HydrationReminderTime[]) {
    setHydrationState((currentState) => ({
      ...currentState,
      reminderTimes,
    }));
  }

  function handleResetOnboardingForTesting() {
    setHydrationState((currentState) => ({
      ...currentState,
      hasCompletedOnboarding: false,
      userProfile: null,
    }));
  }

  return (
    <HydrationContext.Provider
      value={{
        hydrationState,
        intakeInput,
        errorMessage,
        previousDaySummary,
        requiresDayResetConfirmation,
        progressPercentage,
        remainingMl,
        historyDays,
        isHydrationStateLoaded,
        handleInputChange,
        handleRegisterWater,
        handleRegisterQuickAmount,
        handleUndoLastEntry,
        handleConfirmNewDay,
        handleCompleteOnboarding,
        handleUpdateDailyGoal,
        handleUpdateSuggestedDailyGoal,
        handleUpdateNotificationPermissionPromptStatus,
        handleUpdateReminderNotificationsEnabled,
        handleUpdateReminderTimes,
        handleResetOnboardingForTesting,
      }}
    >
      {children}
    </HydrationContext.Provider>
  );
}

export function useHydration() {
  const context = useContext(HydrationContext);

  if (!context) {
    throw new Error('useHydration must be used within a HydrationProvider');
  }

  return context;
}
