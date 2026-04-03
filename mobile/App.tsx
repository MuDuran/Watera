import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

import { DailyEntriesList } from './src/components/DailyEntriesList';
import { DaySummaryModal } from './src/components/DaySummaryModal';
import { HistoryList } from './src/components/HistoryList';
import {
  archiveCurrentDayAndStartNewDay,
  getInitialAppState,
  loadAppState,
  saveAppState,
} from './src/storage/appStorage';
import { ProgressCard } from './src/components/ProgressCard';
import { WaterIntakeForm } from './src/components/WaterIntakeForm';
import { PreviousDaySummary } from './src/types/hydration';
import {
  calculateProgressPercentage,
  formatNumber,
  getClampedProgress,
  getRemainingMl,
  parseWaterIntake,
  roundWaterIntake,
} from './src/utils/hydration';

export default function App() {
  const [hydrationState, setHydrationState] = useState(() => getInitialAppState());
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
    if (!isHydrationStateLoaded) {
      return;
    }

    if (requiresDayResetConfirmation) {
      return;
    }

    saveAppState(hydrationState);
  }, [hydrationState, isHydrationStateLoaded, requiresDayResetConfirmation]);

  function handleRegisterWater() {
    const parsedValue = parseWaterIntake(intakeInput);

    if (parsedValue === null) {
      setErrorMessage('Informe um numero maior que zero.');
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
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <DaySummaryModal
          visible={requiresDayResetConfirmation}
          summary={previousDaySummary}
          onConfirm={handleConfirmNewDay}
        />
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Watera</Text>
            <Text style={styles.subtitle}>
              Acompanhe sua hidratacao de hoje de forma simples.
            </Text>
          </View>

          <ProgressCard
            consumedMl={hydrationState.currentDay.totalMl}
            dailyGoalMl={hydrationState.currentDay.dailyGoalMl}
            progressPercentage={progressPercentage}
            remainingMl={remainingMl}
          />

          <WaterIntakeForm
            inputValue={intakeInput}
            onChangeText={handleInputChange}
            onSubmit={handleRegisterWater}
            errorMessage={errorMessage}
          />

          <DailyEntriesList entries={hydrationState.currentDay.entries} />
          <HistoryList historyDays={historyDays} />
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EEF7FB',
  },
  content: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 20,
  },
  header: {
    gap: 8,
    paddingTop: 12,
    alignItems: 'center',
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#12344D',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: '#4D6C80',
    textAlign: 'center',
  },
});
