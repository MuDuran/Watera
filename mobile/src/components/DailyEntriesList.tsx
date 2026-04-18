import { StyleSheet, Text, View } from 'react-native';

import { HydrationEntry, HydrationGoalChange } from '../types/hydration';
import { formatNumber } from '../utils/hydration';

type DailyEntriesListProps = {
  entries: HydrationEntry[];
  goalChanges?: HydrationGoalChange[];
};

type DailyTimelineItem =
  | {
      type: 'entry';
      item: HydrationEntry;
      createdAt: string;
    }
  | {
      type: 'goalChange';
      item: HydrationGoalChange;
      createdAt: string;
    };

function formatEntryTime(createdAt: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(createdAt));
}

export function DailyEntriesList({
  entries,
  goalChanges = [],
}: DailyEntriesListProps) {
  const timelineItems: DailyTimelineItem[] = [
    ...entries.map((entry) => ({
      type: 'entry' as const,
      item: entry,
      createdAt: entry.createdAt,
    })),
    ...goalChanges.map((goalChange) => ({
      type: 'goalChange' as const,
      item: goalChange,
      createdAt: goalChange.createdAt,
    })),
  ].sort((itemA, itemB) => itemB.createdAt.localeCompare(itemA.createdAt));

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Registros de hoje</Text>

      {timelineItems.length === 0 ? (
        <Text style={styles.emptyState}>
          Nenhum registro ainda. Assim que você adicionar água, os horários vão
          aparecer aqui.
        </Text>
      ) : (
        <View style={styles.list}>
          {timelineItems.map((timelineItem) => {
            if (timelineItem.type === 'goalChange') {
              return (
                <View key={timelineItem.item.id} style={styles.goalChangeRow}>
                  <Text style={styles.goalChangeText}>
                    Meta alterada de{' '}
                    {formatNumber(timelineItem.item.previousGoalMl)} ml para{' '}
                    {formatNumber(timelineItem.item.nextGoalMl)} ml
                  </Text>
                  <Text style={styles.entryTime}>
                    Registrado às {formatEntryTime(timelineItem.item.createdAt)}
                  </Text>
                </View>
              );
            }

            return (
              <View key={timelineItem.item.id} style={styles.entryRow}>
                <View>
                  <Text style={styles.entryAmount}>
                    {formatNumber(timelineItem.item.amountMl)} ml
                  </Text>
                  <Text style={styles.entryTime}>
                    Registrado às {formatEntryTime(timelineItem.item.createdAt)}
                  </Text>
                </View>
              </View>
            );
          })}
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
  entryRow: {
    borderRadius: 18,
    padding: 16,
    backgroundColor: '#F6FBFE',
  },
  goalChangeRow: {
    borderWidth: 1,
    borderColor: '#D7E8F4',
    borderRadius: 18,
    padding: 16,
    backgroundColor: '#F8FCFE',
  },
  entryAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#12344D',
    marginBottom: 4,
  },
  goalChangeText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2A6F98',
    marginBottom: 4,
  },
  entryTime: {
    fontSize: 14,
    color: '#6F8797',
  },
});
