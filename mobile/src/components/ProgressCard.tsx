import { StyleSheet, Text, View } from 'react-native';

import { formatNumber } from '../utils/hydration';

type ProgressCardProps = {
  consumedMl: number;
  dailyGoalMl: number;
  progressPercentage: number;
  remainingMl: number;
};

export function ProgressCard({
  consumedMl,
  dailyGoalMl,
  progressPercentage,
  remainingMl,
}: ProgressCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>Seu progresso de hoje</Text>
      <Text style={styles.consumed}>{formatNumber(consumedMl)} ml</Text>
      <View style={styles.goalRow}>
        <Text style={styles.goalLabel}>Meta diária</Text>
        <Text style={styles.goalValue}>{formatNumber(dailyGoalMl)} ml</Text>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[styles.progressFill, { width: `${progressPercentage}%` }]}
        />
      </View>

      <View style={styles.statsRow}>
        <View>
          <Text style={styles.statLabel}>Progresso</Text>
          <Text style={styles.statValue}>
            {formatNumber(progressPercentage)}%
          </Text>
        </View>

        <View>
          <Text style={styles.statLabel}>Faltam</Text>
          <Text style={styles.statValue}>{formatNumber(remainingMl)} ml</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 24,
    gap: 16,
    shadowColor: '#0B4F6C',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  eyebrow: {
    fontSize: 14,
    color: '#4D6C80',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  consumed: {
    fontSize: 38,
    fontWeight: '700',
    color: '#12344D',
  },
  goal: {
    fontSize: 16,
    color: '#4D6C80',
  },
  goalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingBottom: 4,
  },
  goalLabel: {
    fontSize: 15,
    color: '#6F8797',
  },
  goalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#12344D',
  },
  progressTrack: {
    height: 16,
    borderRadius: 999,
    backgroundColor: '#DDEBF4',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#1A9AF7',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statLabel: {
    fontSize: 13,
    color: '#6F8797',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '600',
    color: '#12344D',
  },
});
