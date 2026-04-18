import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useHydration } from '../context/HydrationContext';
import {
  HydrationActivityLevel,
  HydrationProfileGender,
} from '../types/hydration';
import {
  calculateSuggestedDailyGoalMl,
  formatNumber,
  isValidProfileWeight,
  parseWaterIntake,
} from '../utils/hydration';

const genderOptions: Array<{
  value: HydrationProfileGender;
  label: string;
}> = [
  { value: 'female', label: 'Feminino' },
  { value: 'male', label: 'Masculino' },
  { value: 'preferNotToSay', label: 'Prefiro não informar' },
];

const activityOptions: Array<{
  value: HydrationActivityLevel;
  label: string;
  description: string;
}> = [
  {
    value: 'light',
    label: 'Leve',
    description: 'Rotina tranquila, com pouca atividade física.',
  },
  {
    value: 'moderate',
    label: 'Moderada',
    description: 'Alguns treinos ou bastante movimento no dia.',
  },
  {
    value: 'intense',
    label: 'Intensa',
    description: 'Treinos fortes, trabalho físico ou muito suor.',
  },
];

export function OnboardingScreen() {
  const { handleCompleteOnboarding } = useHydration();
  const [weightInput, setWeightInput] = useState('');
  const [gender, setGender] =
    useState<HydrationProfileGender>('preferNotToSay');
  const [activityLevel, setActivityLevel] =
    useState<HydrationActivityLevel>('moderate');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isInfoVisible, setIsInfoVisible] = useState(false);

  const parsedWeight = parseWaterIntake(weightInput);
  const suggestedDailyGoalMl =
    parsedWeight && isValidProfileWeight(parsedWeight)
      ? calculateSuggestedDailyGoalMl({
          weightKg: parsedWeight,
          gender,
          activityLevel,
        })
      : null;

  function handleSubmit() {
    if (!parsedWeight) {
      setErrorMessage('Informe um peso maior que zero.');
      return;
    }

    if (!isValidProfileWeight(parsedWeight)) {
      setErrorMessage('Informe um peso entre 20 kg e 300 kg.');
      return;
    }

    const finalSuggestedDailyGoalMl = calculateSuggestedDailyGoalMl({
      weightKg: parsedWeight,
      gender,
      activityLevel,
    });

    handleCompleteOnboarding({
      weightKg: parsedWeight,
      gender,
      activityLevel,
      suggestedDailyGoalMl: finalSuggestedDailyGoalMl,
    });
  }

  function handleChangeWeight(value: string) {
    setWeightInput(value);

    if (errorMessage) {
      setErrorMessage(null);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <Modal
        animationType="fade"
        transparent
        visible={isInfoVisible}
        onRequestClose={() => setIsInfoVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Como calculamos a meta?</Text>
            <Text style={styles.modalText}>
              O Watera usa uma estimativa baseada no peso, no perfil informado e
              no nível de atividade. Também consideramos referências como
              National Academies, EFSA, Mayo Clinic e Ministério da Saúde, que
              reforçam que a necessidade de água varia por pessoa.
            </Text>
            <Text style={styles.modalText}>
              Esta meta é um ponto de partida para acompanhamento diário, não
              uma prescrição médica. Em caso de condição de saúde específica,
              siga a orientação de um profissional.
            </Text>
            <Pressable
              style={styles.secondaryButton}
              onPress={() => setIsInfoVisible(false)}
              testID="close-onboarding-info-button"
            >
              <Text style={styles.secondaryButtonText}>Entendi</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>Primeiro acesso</Text>
          <Text style={styles.title}>Vamos sugerir sua meta diária</Text>
          <Text style={styles.subtitle}>
            Responda algumas informações simples para o Watera sugerir uma meta
            inicial de hidratação.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.cardTitle}>Dados para estimativa</Text>
            <Pressable
              onPress={() => setIsInfoVisible(true)}
              style={styles.infoButton}
              testID="open-onboarding-info-button"
            >
              <Text style={styles.infoButtonText}>i</Text>
            </Pressable>
          </View>

          <Text style={styles.label}>Peso atual em kg</Text>
          <TextInput
            value={weightInput}
            onChangeText={handleChangeWeight}
            placeholder="Ex.: 72"
            keyboardType="numeric"
            style={[styles.input, errorMessage ? styles.inputError : null]}
            testID="onboarding-weight-input"
          />
          {errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
          ) : null}

          <Text style={styles.label}>Perfil usado na estimativa</Text>
          <View style={styles.optionsGroup}>
            {genderOptions.map((option) => {
              const isSelected = gender === option.value;

              return (
                <Pressable
                  key={option.value}
                  onPress={() => setGender(option.value)}
                  style={[
                    styles.optionButton,
                    isSelected ? styles.optionButtonSelected : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.optionButtonText,
                      isSelected ? styles.optionButtonTextSelected : null,
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Nível de atividade</Text>
          <View style={styles.activityGroup}>
            {activityOptions.map((option) => {
              const isSelected = activityLevel === option.value;

              return (
                <Pressable
                  key={option.value}
                  onPress={() => setActivityLevel(option.value)}
                  style={[
                    styles.activityButton,
                    isSelected ? styles.optionButtonSelected : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.optionButtonText,
                      isSelected ? styles.optionButtonTextSelected : null,
                    ]}
                  >
                    {option.label}
                  </Text>
                  <Text
                    style={[
                      styles.activityDescription,
                      isSelected ? styles.activityDescriptionSelected : null,
                    ]}
                  >
                    {option.description}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.resultCard}>
          <Text style={styles.resultLabel}>Meta sugerida</Text>
          <Text style={styles.resultValue}>
            {suggestedDailyGoalMl
              ? `${formatNumber(suggestedDailyGoalMl)} ml`
              : 'Informe seu peso'}
          </Text>
          <Text style={styles.resultDescription}>
            Você poderá ajustar esse valor depois em Configurações.
          </Text>
        </View>

        <Pressable
          style={styles.primaryButton}
          onPress={handleSubmit}
          testID="finish-onboarding-button"
        >
          <Text style={styles.primaryButtonText}>Usar esta meta</Text>
        </Pressable>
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
    gap: 18,
  },
  header: {
    gap: 8,
    paddingTop: 12,
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#0D8DE6',
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: '#12344D',
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: '#4D6C80',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    gap: 12,
    shadowColor: '#0B4F6C',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    color: '#12344D',
  },
  infoButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E4F3FC',
  },
  infoButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0D8DE6',
  },
  label: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '700',
    color: '#4D6C80',
  },
  input: {
    borderWidth: 1,
    borderColor: '#CFE3EF',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#12344D',
    backgroundColor: '#F8FCFE',
  },
  inputError: {
    borderColor: '#E65A6A',
  },
  errorText: {
    fontSize: 14,
    color: '#D94757',
  },
  optionsGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    borderWidth: 1,
    borderColor: '#CFE3EF',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#F8FCFE',
  },
  optionButtonSelected: {
    borderColor: '#0D8DE6',
    backgroundColor: '#E4F3FC',
  },
  optionButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#4D6C80',
  },
  optionButtonTextSelected: {
    color: '#0D8DE6',
  },
  activityGroup: {
    gap: 8,
  },
  activityButton: {
    borderWidth: 1,
    borderColor: '#CFE3EF',
    borderRadius: 18,
    padding: 14,
    gap: 4,
    backgroundColor: '#F8FCFE',
  },
  activityDescription: {
    fontSize: 13,
    lineHeight: 18,
    color: '#6F8A9B',
  },
  activityDescriptionSelected: {
    color: '#2A6F98',
  },
  resultCard: {
    borderRadius: 24,
    padding: 20,
    gap: 6,
    backgroundColor: '#12344D',
  },
  resultLabel: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#A9DDF7',
  },
  resultValue: {
    fontSize: 34,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  resultDescription: {
    fontSize: 15,
    lineHeight: 22,
    color: '#D5EAF5',
  },
  primaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    paddingVertical: 16,
    backgroundColor: '#0D8DE6',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  modalBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(18, 52, 77, 0.42)',
  },
  modalCard: {
    width: '100%',
    borderRadius: 24,
    padding: 22,
    gap: 12,
    backgroundColor: '#FFFFFF',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#12344D',
  },
  modalText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#4D6C80',
  },
  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: 13,
    backgroundColor: '#E4F3FC',
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0D8DE6',
  },
});
