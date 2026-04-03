import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { PreviousDaySummary } from '../types/hydration';
import { formatDateKeyForDisplay } from '../utils/date';
import { formatNumber } from '../utils/hydration';

type DaySummaryModalProps = {
  visible: boolean;
  summary: PreviousDaySummary | null;
  onConfirm: () => void;
};

export function DaySummaryModal({
  visible,
  summary,
  onConfirm,
}: DaySummaryModalProps) {
  if (!visible || !summary) {
    return null;
  }

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Seu dia anterior foi encerrado</Text>
          <Text style={styles.description}>
            No seu ultimo dia registrado, voce bebeu{' '}
            {formatNumber(summary.totalMl)} ml de agua.
          </Text>
          <Text style={styles.description}>
            Foram {formatNumber(summary.entriesCount)} registros em{' '}
            {formatDateKeyForDisplay(summary.date)}.
          </Text>
          <Pressable
            testID="confirm-new-day-button"
            style={styles.button}
            onPress={onConfirm}
          >
            <Text style={styles.buttonText}>Iniciar novo dia</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 52, 77, 0.45)',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 24,
    gap: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#12344D',
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: '#4D6C80',
    textAlign: 'center',
  },
  button: {
    marginTop: 8,
    backgroundColor: '#1A9AF7',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
