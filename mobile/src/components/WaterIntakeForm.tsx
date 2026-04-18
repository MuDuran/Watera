import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type WaterIntakeFormProps = {
  inputValue: string;
  onChangeText: (value: string) => void;
  onSubmit: () => void;
  onQuickAmountPress: (amountMl: number) => void;
  onUndoLastEntry: () => void;
  canUndoLastEntry: boolean;
  errorMessage: string | null;
};

const QUICK_AMOUNTS = [
  { label: '250 ml', value: 250 },
  { label: '500 ml', value: 500 },
  { label: '1 L', value: 1000 },
];

export function WaterIntakeForm({
  inputValue,
  onChangeText,
  onSubmit,
  onQuickAmountPress,
  onUndoLastEntry,
  canUndoLastEntry,
  errorMessage,
}: WaterIntakeFormProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Registrar consumo</Text>
      <Text style={styles.description}>
        Informe quantos ml você bebeu agora para atualizar seu progresso.
      </Text>

      <TextInput
        testID="water-intake-input"
        style={[styles.input, errorMessage ? styles.inputError : null]}
        placeholder="Ex.: 250"
        placeholderTextColor="#7F96A5"
        keyboardType="numeric"
        value={inputValue}
        onChangeText={onChangeText}
      />

      <View style={styles.quickActions}>
        {QUICK_AMOUNTS.map((amount) => (
          <Pressable
            key={amount.value}
            testID={`quick-amount-${amount.value}`}
            style={styles.quickButton}
            onPress={() => onQuickAmountPress(amount.value)}
          >
            <Text style={styles.quickButtonText}>{amount.label}</Text>
          </Pressable>
        ))}
      </View>

      {errorMessage ? (
        <Text style={styles.errorText}>{errorMessage}</Text>
      ) : null}

      <Pressable
        testID="register-water-button"
        style={styles.button}
        onPress={onSubmit}
      >
        <Text style={styles.buttonText}>Registrar consumo</Text>
      </Pressable>

      {canUndoLastEntry ? (
        <Pressable
          testID="undo-last-entry-button"
          style={styles.undoButton}
          onPress={onUndoLastEntry}
        >
          <Text style={styles.undoButtonText}>Desfazer último registro</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 24,
    gap: 14,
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
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: '#4D6C80',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 10,
  },
  quickButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#B8DDF5',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#F3FAFF',
  },
  quickButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#167FC8',
  },
  input: {
    borderWidth: 1,
    borderColor: '#C6DAE8',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 18,
    color: '#12344D',
    backgroundColor: '#F8FBFD',
  },
  inputError: {
    borderColor: '#D64545',
  },
  errorText: {
    fontSize: 14,
    color: '#D64545',
  },
  button: {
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
  undoButton: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  undoButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#4D6C80',
  },
});
