import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DailyEntriesList } from '../components/DailyEntriesList';
import { DaySummaryModal } from '../components/DaySummaryModal';
import { HistoryList } from '../components/HistoryList';
import { ProgressCard } from '../components/ProgressCard';
import { WaterIntakeForm } from '../components/WaterIntakeForm';
import { useHydration } from '../context/HydrationContext';

export function TodayScreen() {
  const {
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
    handleRegisterQuickAmount,
    handleUndoLastEntry,
    handleConfirmNewDay,
  } = useHydration();

  return (
    <SafeAreaView style={styles.safeArea}>
      <DaySummaryModal
        visible={requiresDayResetConfirmation}
        summary={previousDaySummary}
        onConfirm={handleConfirmNewDay}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Watera</Text>
          <Text style={styles.subtitle}>
            Acompanhe sua hidratação de hoje de forma simples.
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
          onQuickAmountPress={handleRegisterQuickAmount}
          onUndoLastEntry={handleUndoLastEntry}
          canUndoLastEntry={hydrationState.currentDay.entries.length > 0}
          errorMessage={errorMessage}
        />

        <DailyEntriesList
          entries={hydrationState.currentDay.entries}
          goalChanges={hydrationState.currentDay.goalChanges}
        />
        <HistoryList historyDays={historyDays} />
      </ScrollView>
    </SafeAreaView>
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
