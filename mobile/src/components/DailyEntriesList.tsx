import { StyleSheet, Text, View } from 'react-native';

import { HydrationEntry } from '../types/hydration';
import { formatNumber } from '../utils/hydration';

type DailyEntriesListProps = {
  entries: HydrationEntry[];
};

function formatEntryTime(createdAt: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(createdAt));
}

export function DailyEntriesList({ entries }: DailyEntriesListProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Registros de hoje</Text>

      {entries.length === 0 ? (
        <Text style={styles.emptyState}>
          Nenhum registro ainda. Assim que você adicionar água, os horários vão
          aparecer aqui.
        </Text>
      ) : (
        <View style={styles.list}>
          {[...entries].reverse().map((entry) => (
            <View key={entry.id} style={styles.entryRow}>
              <View>
                <Text style={styles.entryAmount}>
                  {formatNumber(entry.amountMl)} ml
                </Text>
                <Text style={styles.entryTime}>
                  Registrado às {formatEntryTime(entry.createdAt)}
                </Text>
              </View>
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
  entryRow: {
    borderRadius: 18,
    padding: 16,
    backgroundColor: '#F6FBFE',
  },
  entryAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#12344D',
    marginBottom: 4,
  },
  entryTime: {
    fontSize: 14,
    color: '#6F8797',
  },
});
