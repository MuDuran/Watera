import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type WaterIntakeFormProps = {
  inputValue: string;
  onChangeText: (value: string) => void;
  onSubmit: () => void;
  errorMessage: string | null;
};

export function WaterIntakeForm({
  inputValue,
  onChangeText,
  onSubmit,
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
});
