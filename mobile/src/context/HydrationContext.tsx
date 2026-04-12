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
  HydrationDayRecord,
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
  handleInputChange: (value: string) => void;
  handleRegisterWater: () => void;
  handleConfirmNewDay: () => void;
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

  function handleRegisterWater() {
    const parsedValue = parseWaterIntake(intakeInput);

    if (parsedValue === null) {
      setErrorMessage('Informe um número maior que zero.');
      return;
    }

    const roundedValue = roundWaterIntake(parsedValue);

    setHydrationState((currentState) => ({
      ...currentState,
      currentDay: {
        ...currentState.currentDay,
        totalMl: currentState.currentDay.totalMl + roundedValue,
        entries: [
          ...currentState.currentDay.entries,
          {
            id: `entry-${Date.now()}`,
            amountMl: roundedValue,
            createdAt: new Date().toISOString(),
          },
        ],
      },
    }));
    setIntakeInput('');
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
        handleInputChange,
        handleRegisterWater,
        handleConfirmNewDay,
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
