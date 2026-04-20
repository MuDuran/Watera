import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ReminderTimesEditor } from '../components/ReminderTimesEditor';
import { useHydration } from '../context/HydrationContext';
import {
  formatNumber,
  isHighDailyGoal,
  isValidProfileWeight,
  isValidDailyGoal,
  calculateSuggestedDailyGoalMl,
  parseWaterIntake,
  roundWaterIntake,
} from '../utils/hydration';
import {
  HydrationActivityLevel,
  HydrationProfileGender,
  HydrationReminderTime,
} from '../types/hydration';
import {
  cancelHydrationReminderNotifications,
  requestNotificationPermission,
  scheduleHydrationReminderNotifications,
  scheduleTestHydrationNotification,
} from '../notifications/notifications';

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
}> = [
  { value: 'light', label: 'Leve' },
  { value: 'moderate', label: 'Moderada' },
  { value: 'intense', label: 'Intensa' },
];

export function SettingsScreen() {
  const {
    hydrationState,
    handleResetOnboardingForTesting,
    handleUpdateDailyGoal,
    handleUpdateNotificationPermissionPromptStatus,
    handleUpdateReminderNotificationsEnabled,
    handleUpdateReminderTimes,
    handleUpdateSuggestedDailyGoal,
  } = useHydration();
  const [isGoalInfoVisible, setIsGoalInfoVisible] = useState(false);
  const [dailyGoalInput, setDailyGoalInput] = useState('');
  const [dailyGoalErrorMessage, setDailyGoalErrorMessage] = useState<
    string | null
  >(null);
  const [dailyGoalFeedbackMessage, setDailyGoalFeedbackMessage] = useState<
    string | null
  >(null);
  const [recalculationWeightInput, setRecalculationWeightInput] = useState(
    hydrationState.userProfile?.weightKg
      ? String(hydrationState.userProfile.weightKg)
      : ''
  );
  const [recalculationGender, setRecalculationGender] =
    useState<HydrationProfileGender>(
      hydrationState.userProfile?.gender ?? 'preferNotToSay'
    );
  const [recalculationActivityLevel, setRecalculationActivityLevel] =
    useState<HydrationActivityLevel>(
      hydrationState.userProfile?.activityLevel ?? 'moderate'
    );
  const [recalculationErrorMessage, setRecalculationErrorMessage] = useState<
    string | null
  >(null);
  const [recalculationFeedbackMessage, setRecalculationFeedbackMessage] =
    useState<string | null>(null);
  const [testNotificationFeedbackMessage, setTestNotificationFeedbackMessage] =
    useState<string | null>(null);
  const [reminderFeedbackMessage, setReminderFeedbackMessage] = useState<
    string | null
  >(null);
  const [isReminderToggleUpdating, setIsReminderToggleUpdating] =
    useState(false);

  const parsedRecalculationWeight = parseWaterIntake(recalculationWeightInput);
  const recalculatedDailyGoalMl =
    parsedRecalculationWeight && isValidProfileWeight(parsedRecalculationWeight)
      ? calculateSuggestedDailyGoalMl({
          weightKg: parsedRecalculationWeight,
          gender: recalculationGender,
          activityLevel: recalculationActivityLevel,
        })
      : null;

  function handleDailyGoalInputChange(value: string) {
    setDailyGoalInput(value);

    if (dailyGoalErrorMessage) {
      setDailyGoalErrorMessage(null);
    }

    if (dailyGoalFeedbackMessage) {
      setDailyGoalFeedbackMessage(null);
    }
  }

  function handleSaveDailyGoal() {
    const parsedGoal = parseWaterIntake(dailyGoalInput);

    if (!parsedGoal) {
      setDailyGoalErrorMessage('Informe uma meta maior ou igual a 500 ml.');
      setDailyGoalFeedbackMessage(null);
      return;
    }

    const roundedGoal = roundWaterIntake(parsedGoal);

    if (!isValidDailyGoal(roundedGoal)) {
      setDailyGoalErrorMessage('Informe uma meta entre 500 ml e 8.000 ml.');
      setDailyGoalFeedbackMessage(null);
      return;
    }

    handleUpdateDailyGoal(roundedGoal);
    setDailyGoalInput('');
    setDailyGoalErrorMessage(null);
    setDailyGoalFeedbackMessage(
      isHighDailyGoal(roundedGoal)
        ? 'Meta salva. Atenção: esta é uma meta alta para uso diário comum.'
        : 'Meta diária atualizada com sucesso.'
    );
  }

  function handleRecalculationWeightInputChange(value: string) {
    setRecalculationWeightInput(value);

    if (recalculationErrorMessage) {
      setRecalculationErrorMessage(null);
    }

    if (recalculationFeedbackMessage) {
      setRecalculationFeedbackMessage(null);
    }
  }

  function handleSelectRecalculationGender(value: HydrationProfileGender) {
    setRecalculationGender(value);

    if (recalculationErrorMessage) {
      setRecalculationErrorMessage(null);
    }

    setRecalculationFeedbackMessage(null);
  }

  function handleSelectRecalculationActivityLevel(
    value: HydrationActivityLevel
  ) {
    setRecalculationActivityLevel(value);

    if (recalculationErrorMessage) {
      setRecalculationErrorMessage(null);
    }

    setRecalculationFeedbackMessage(null);
  }

  function handleApplyRecalculatedGoal() {
    if (!parsedRecalculationWeight) {
      setRecalculationErrorMessage('Informe um peso maior que zero.');
      setRecalculationFeedbackMessage(null);
      return;
    }

    if (!isValidProfileWeight(parsedRecalculationWeight)) {
      setRecalculationErrorMessage('Informe um peso entre 20 kg e 300 kg.');
      setRecalculationFeedbackMessage(null);
      return;
    }

    const nextSuggestedGoalMl = calculateSuggestedDailyGoalMl({
      weightKg: parsedRecalculationWeight,
      gender: recalculationGender,
      activityLevel: recalculationActivityLevel,
    });

    handleUpdateSuggestedDailyGoal({
      weightKg: parsedRecalculationWeight,
      gender: recalculationGender,
      activityLevel: recalculationActivityLevel,
      suggestedDailyGoalMl: nextSuggestedGoalMl,
    });
    setRecalculationErrorMessage(null);
    setRecalculationFeedbackMessage(
      `Meta recalculada para ${formatNumber(nextSuggestedGoalMl)} ml.`
    );
  }

  async function handleSendTestNotification() {
    setTestNotificationFeedbackMessage(null);

    if (!hydrationState.areReminderNotificationsEnabled) {
      setTestNotificationFeedbackMessage(
        'Ative os lembretes para disparar uma notificação de teste.'
      );
      return;
    }

    try {
      const result = await scheduleTestHydrationNotification();

      if (result.status === 'permission-denied') {
        handleUpdateReminderNotificationsEnabled(false);
        handleUpdateNotificationPermissionPromptStatus('dismissed');
        setTestNotificationFeedbackMessage(
          'Permissão de notificação não concedida.'
        );
        return;
      }

      setTestNotificationFeedbackMessage(
        'Notificação de teste disparada com sucesso.'
      );
    } catch {
      setTestNotificationFeedbackMessage(
        'Não foi possível disparar a notificação de teste.'
      );
    }
  }

  async function handleToggleReminderNotifications(nextValue: boolean) {
    setReminderFeedbackMessage(null);
    setIsReminderToggleUpdating(true);

    try {
      if (!nextValue) {
        await cancelHydrationReminderNotifications();
        handleUpdateReminderNotificationsEnabled(false);
        setReminderFeedbackMessage('Lembretes desativados no Watera.');
        return;
      }

      const result = await requestNotificationPermission();

      if (result.status === 'denied') {
        handleUpdateReminderNotificationsEnabled(false);
        handleUpdateNotificationPermissionPromptStatus('dismissed');
        setReminderFeedbackMessage(
          'Não foi possível ativar lembretes sem a permissão do sistema.'
        );
        return;
      }

      const scheduleResult = await scheduleHydrationReminderNotifications(
        hydrationState.reminderTimes
      );

      if (scheduleResult.status === 'permission-denied') {
        handleUpdateReminderNotificationsEnabled(false);
        handleUpdateNotificationPermissionPromptStatus('dismissed');
        setReminderFeedbackMessage(
          'Não foi possível ativar lembretes sem a permissão do sistema.'
        );
        return;
      }

      handleUpdateReminderNotificationsEnabled(true);
      handleUpdateNotificationPermissionPromptStatus('accepted');
      setReminderFeedbackMessage('Lembretes ativados no Watera.');
    } catch {
      handleUpdateReminderNotificationsEnabled(false);
      setReminderFeedbackMessage(
        'Não foi possível atualizar os lembretes agora.'
      );
    } finally {
      setIsReminderToggleUpdating(false);
    }
  }

  async function handleChangeReminderTimes(
    nextReminderTimes: HydrationReminderTime[]
  ) {
    setReminderFeedbackMessage(null);

    if (!hydrationState.areReminderNotificationsEnabled) {
      handleUpdateReminderTimes(nextReminderTimes);
      return;
    }

    try {
      const scheduleResult =
        await scheduleHydrationReminderNotifications(nextReminderTimes);

      if (scheduleResult.status === 'permission-denied') {
        handleUpdateReminderNotificationsEnabled(false);
        handleUpdateNotificationPermissionPromptStatus('dismissed');
        setReminderFeedbackMessage(
          'Permissão de notificação não concedida. Os horários foram salvos, mas os lembretes foram desativados.'
        );
        handleUpdateReminderTimes(nextReminderTimes);
        return;
      }

      handleUpdateReminderTimes(nextReminderTimes);
      setReminderFeedbackMessage(
        'Horários atualizados e lembretes reagendados.'
      );
    } catch {
      handleUpdateReminderTimes(nextReminderTimes);
      handleUpdateReminderNotificationsEnabled(false);
      setReminderFeedbackMessage(
        'Os horários foram salvos, mas não foi possível reagendar os lembretes agora. Ative os lembretes novamente para tentar de novo.'
      );
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <Modal
        animationType="fade"
        transparent
        visible={isGoalInfoVisible}
        onRequestClose={() => setIsGoalInfoVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Sobre a meta diária</Text>
            <Text style={styles.modalText}>
              A meta sugerida pelo Watera é uma estimativa baseada em peso,
              perfil e nível de atividade. As referências consultadas reforçam
              que a necessidade de água varia conforme pessoa, clima, atividade
              física, saúde e alimentação.
            </Text>
            <Text style={styles.modalText}>
              Usamos esse cálculo como ponto de partida, não como prescrição
              médica. Você poderá ajustar ou recalcular a meta conforme o app
              evoluir.
            </Text>
            <Pressable
              style={styles.secondaryButton}
              onPress={() => setIsGoalInfoVisible(false)}
              testID="close-settings-goal-info-button"
            >
              <Text style={styles.secondaryButtonText}>Entendi</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Configurações</Text>
          <Text style={styles.subtitle}>
            Esta área vai reunir as preferências do Watera conforme o produto
            evoluir.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.cardTitle}>Meta diária</Text>
            <Pressable
              onPress={() => setIsGoalInfoVisible(true)}
              style={styles.infoButton}
              testID="open-settings-goal-info-button"
            >
              <Text style={styles.infoButtonText}>i</Text>
            </Pressable>
          </View>
          <Text style={styles.goalValue}>
            {formatNumber(hydrationState.currentDay.dailyGoalMl)} ml
          </Text>
          <Text style={styles.cardDescription}>
            Esta é a meta ativa usada no acompanhamento de hoje. Você pode
            ajustar esse valor manualmente ou recalcular uma nova sugestão por
            aqui.
          </Text>
          <Text style={styles.label}>Alterar meta manualmente</Text>
          <TextInput
            value={dailyGoalInput}
            onChangeText={handleDailyGoalInputChange}
            placeholder="Ex.: 2500"
            keyboardType="numeric"
            style={[
              styles.input,
              dailyGoalErrorMessage ? styles.inputError : null,
            ]}
            testID="daily-goal-input"
          />
          {dailyGoalErrorMessage ? (
            <Text style={styles.errorText}>{dailyGoalErrorMessage}</Text>
          ) : null}
          {dailyGoalFeedbackMessage ? (
            <Text
              style={[
                styles.feedbackText,
                dailyGoalFeedbackMessage.includes('Atenção')
                  ? styles.warningText
                  : null,
              ]}
            >
              {dailyGoalFeedbackMessage}
            </Text>
          ) : null}
          <Pressable
            style={styles.primaryButton}
            onPress={handleSaveDailyGoal}
            testID="save-daily-goal-button"
          >
            <Text style={styles.primaryButtonText}>Salvar meta</Text>
          </Pressable>

          <View style={styles.divider} />

          <Text style={styles.cardTitle}>Recalcular sugestão</Text>
          <Text style={styles.cardDescription}>
            Atualize os dados usados pelo Watera para sugerir uma nova meta para
            o dia atual.
          </Text>
          <Text style={styles.label}>Peso atual em kg</Text>
          <TextInput
            value={recalculationWeightInput}
            onChangeText={handleRecalculationWeightInputChange}
            placeholder="Ex.: 72"
            keyboardType="numeric"
            style={[
              styles.input,
              recalculationErrorMessage ? styles.inputError : null,
            ]}
            testID="recalculate-weight-input"
          />
          {recalculationErrorMessage ? (
            <Text style={styles.errorText}>{recalculationErrorMessage}</Text>
          ) : null}

          <Text style={styles.label}>Perfil usado na estimativa</Text>
          <View style={styles.optionsGroup}>
            {genderOptions.map((option) => {
              const isSelected = recalculationGender === option.value;

              return (
                <Pressable
                  key={option.value}
                  onPress={() => handleSelectRecalculationGender(option.value)}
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
          <View style={styles.optionsGroup}>
            {activityOptions.map((option) => {
              const isSelected = recalculationActivityLevel === option.value;

              return (
                <Pressable
                  key={option.value}
                  onPress={() =>
                    handleSelectRecalculationActivityLevel(option.value)
                  }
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

          <View style={styles.suggestedGoalCard}>
            <Text style={styles.suggestedGoalLabel}>Nova sugestão</Text>
            <Text style={styles.suggestedGoalValue}>
              {recalculatedDailyGoalMl
                ? `${formatNumber(recalculatedDailyGoalMl)} ml`
                : 'Informe seu peso'}
            </Text>
          </View>

          {recalculationFeedbackMessage ? (
            <Text style={styles.feedbackText}>
              {recalculationFeedbackMessage}
            </Text>
          ) : null}

          <Pressable
            style={styles.primaryButton}
            onPress={handleApplyRecalculatedGoal}
            testID="apply-recalculated-goal-button"
          >
            <Text style={styles.primaryButtonText}>Aplicar sugestão</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <View style={styles.reminderHeader}>
            <View style={styles.reminderHeaderText}>
              <Text style={styles.cardTitle}>Lembretes</Text>
              <Text style={styles.cardDescription}>
                Controle se o Watera pode usar notificações para lembrar você de
                beber água.
              </Text>
            </View>
            <Switch
              value={hydrationState.areReminderNotificationsEnabled}
              onValueChange={handleToggleReminderNotifications}
              disabled={isReminderToggleUpdating}
              thumbColor={
                hydrationState.areReminderNotificationsEnabled
                  ? '#FFFFFF'
                  : '#F8FCFE'
              }
              trackColor={{ false: '#CFE3EF', true: '#78C7F2' }}
              testID="reminder-notifications-switch"
            />
          </View>
          <Text style={styles.cardDescription}>
            Status:{' '}
            {hydrationState.areReminderNotificationsEnabled
              ? 'lembretes ativados'
              : 'lembretes desativados'}
          </Text>
          {reminderFeedbackMessage ? (
            <Text
              style={[
                styles.feedbackText,
                reminderFeedbackMessage.includes('Não foi possível')
                  ? styles.warningText
                  : null,
              ]}
            >
              {reminderFeedbackMessage}
            </Text>
          ) : null}
          {hydrationState.areReminderNotificationsEnabled ? (
            <>
              <View style={styles.divider} />
              <Text style={styles.cardTitle}>Horários de lembrete</Text>
              <Text style={styles.cardDescription}>
                Ajuste os horários conforme sua rotina. Eles serão usados quando
                os lembretes reais forem agendados.
              </Text>
              <ReminderTimesEditor
                reminderTimes={hydrationState.reminderTimes}
                onChangeReminderTimes={(nextReminderTimes) => {
                  void handleChangeReminderTimes(nextReminderTimes);
                }}
                testIDPrefix="settings-reminder-times"
              />
              <Text style={styles.warningText}>
                Evite beber grandes volumes perto da hora de dormir se isso
                atrapalhar seu sono.
              </Text>
            </>
          ) : (
            <>
              <View style={styles.divider} />
              <Text style={styles.cardDescription}>
                Ative os lembretes para escolher os horários das notificações.
              </Text>
            </>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Preferências do aplicativo</Text>
          <Text style={styles.cardDescription}>
            Futuramente, vamos usar este espaço para opções de interface e
            comportamento do app.
          </Text>
        </View>

        {__DEV__ ? (
          <View style={styles.devCard}>
            <Text style={styles.cardTitle}>Ferramentas de teste</Text>
            <Text style={styles.cardDescription}>
              Use esta opção para simular o primeiro acesso novamente sem apagar
              todo o consumo salvo no app.
            </Text>
            <Pressable
              style={styles.dangerButton}
              onPress={handleResetOnboardingForTesting}
              testID="reset-onboarding-test-button"
            >
              <Text style={styles.dangerButtonText}>
                Reabrir onboarding de teste
              </Text>
            </Pressable>

            <View style={styles.divider} />

            <Text style={styles.cardDescription}>
              Use esta opção para validar notificações locais com uma mensagem
              mockada, sem configurar lembretes reais ainda.
            </Text>
            <Pressable
              style={styles.primaryButton}
              onPress={handleSendTestNotification}
              testID="send-test-notification-button"
            >
              <Text style={styles.primaryButtonText}>
                Disparar notificação de teste
              </Text>
            </Pressable>
            {testNotificationFeedbackMessage ? (
              <Text style={styles.feedbackText}>
                {testNotificationFeedbackMessage}
              </Text>
            ) : null}
          </View>
        ) : null}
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
    gap: 16,
  },
  header: {
    gap: 8,
    paddingTop: 12,
  },
  title: {
    fontSize: 36,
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
    gap: 8,
    shadowColor: '#0B4F6C',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  devCard: {
    backgroundColor: '#FFF7E8',
    borderRadius: 24,
    padding: 20,
    gap: 10,
    borderWidth: 1,
    borderColor: '#F2C46D',
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  reminderHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  reminderHeaderText: {
    flex: 1,
    gap: 6,
  },
  cardTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    color: '#12344D',
  },
  goalValue: {
    fontSize: 30,
    fontWeight: '800',
    color: '#0D8DE6',
  },
  cardDescription: {
    fontSize: 15,
    lineHeight: 22,
    color: '#4D6C80',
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
  feedbackText: {
    fontSize: 14,
    color: '#237B4B',
  },
  divider: {
    height: 1,
    marginVertical: 12,
    backgroundColor: '#D7E8F4',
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
  suggestedGoalCard: {
    borderRadius: 18,
    padding: 16,
    gap: 4,
    backgroundColor: '#E4F3FC',
  },
  suggestedGoalLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#2A6F98',
  },
  suggestedGoalValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#12344D',
  },
  warningText: {
    color: '#A96B00',
  },
  primaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: 13,
    backgroundColor: '#0D8DE6',
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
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
  dangerButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: 13,
    backgroundColor: '#D94757',
  },
  dangerButtonText: {
    fontSize: 15,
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
