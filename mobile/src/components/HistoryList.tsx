import { StyleSheet, Text, View } from 'react-native';

import { HydrationDayRecord } from '../types/hydration';
import { formatDateKeyForDisplay } from '../utils/date';
import { formatNumber } from '../utils/hydration';

type HistoryListProps = {
  historyDays: HydrationDayRecord[];
};

export function HistoryList({ historyDays }: HistoryListProps) {
  const orderedHistoryDays = [...historyDays].sort((dayA, dayB) =>
    dayB.date.localeCompare(dayA.date)
  );

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Histórico recente</Text>

      {orderedHistoryDays.length === 0 ? (
        <Text style={styles.emptyState}>
          Assim que você concluir mais de um dia de uso, os resumos anteriores
          vão aparecer aqui.
        </Text>
      ) : (
        <View style={styles.list}>
          {orderedHistoryDays.map((day) => (
            <View key={day.date} style={styles.historyRow}>
              <Text style={styles.historyDate}>
                {formatDateKeyForDisplay(day.date)}
              </Text>
              <Text style={styles.historyTotal}>
                {formatNumber(day.totalMl)} ml consumidos
              </Text>
              <Text style={styles.historyMeta}>
                {day.entries.length} registro
                {day.entries.length === 1 ? '' : 's'}
              </Text>
            </View>
          ))}
        </View>
      )}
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
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#12344D',
  },
  emptyState: {
    fontSize: 15,
    lineHeight: 22,
    color: '#4D6C80',
  },
  list: {
    gap: 12,
  },
  historyRow: {
    borderRadius: 18,
    padding: 16,
    backgroundColor: '#F6FBFE',
    gap: 6,
  },
  historyDate: {
    fontSize: 16,
    fontWeight: '700',
    color: '#12344D',
  },
  historyTotal: {
    fontSize: 16,
    color: '#12344D',
  },
  historyMeta: {
    fontSize: 14,
    color: '#6F8797',
  },
});
