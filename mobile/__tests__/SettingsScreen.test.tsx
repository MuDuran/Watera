import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { AppProviders } from '../src/providers/AppProviders';
import { SettingsScreen } from '../src/screens/SettingsScreen';
import { buildCompletedAppState, saveCompletedAppState } from '../testUtils';

describe('SettingsScreen', () => {
  beforeEach(() => {
    AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('renders the initial settings sections', async () => {
    await saveCompletedAppState();

    const { getByText, queryByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByText('Configurações')).toBeTruthy();
      expect(getByText('Meta diária')).toBeTruthy();
      expect(getByText('2.000 ml')).toBeTruthy();
      expect(getByText('Lembretes')).toBeTruthy();
      expect(getByText('Preferências do aplicativo')).toBeTruthy();
      expect(getByText('Ferramentas de teste')).toBeTruthy();
      expect(
        getByText(
          'Ative os lembretes para escolher os horários das notificações.'
        )
      ).toBeTruthy();
      expect(queryByText('Horários de lembrete')).toBeNull();
    });
  });

  it('opens the goal info modal', async () => {
    await saveCompletedAppState();

    const { getAllByText, getByTestId, getByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByTestId('open-settings-goal-info-button')).toBeTruthy();
    });

    fireEvent.press(getByTestId('open-settings-goal-info-button'));

    await waitFor(() => {
      expect(getByText('Sobre a meta diária')).toBeTruthy();
      expect(getByText(/não como prescrição médica/)).toBeTruthy();
    });
  });

  it('updates the daily goal manually', async () => {
    await saveCompletedAppState();

    const { getAllByText, getByTestId, getByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByText('2.000 ml')).toBeTruthy();
    });

    fireEvent.changeText(getByTestId('daily-goal-input'), '2500');
    fireEvent.press(getByTestId('save-daily-goal-button'));

    await waitFor(() => {
      expect(getByText('2.500 ml')).toBeTruthy();
      expect(getByText('Meta diária atualizada com sucesso.')).toBeTruthy();
    });
  });

  it('shows a warning when the manual daily goal is high', async () => {
    await saveCompletedAppState();

    const { getByTestId, getByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByTestId('daily-goal-input')).toBeTruthy();
    });

    fireEvent.changeText(getByTestId('daily-goal-input'), '4500');
    fireEvent.press(getByTestId('save-daily-goal-button'));

    await waitFor(() => {
      expect(getByText('4.500 ml')).toBeTruthy();
      expect(
        getByText(
          'Meta salva. Atenção: esta é uma meta alta para uso diário comum.'
        )
      ).toBeTruthy();
    });
  });

  it('blocks manual daily goals outside the supported range', async () => {
    await saveCompletedAppState();

    const { getByTestId, getByText, queryByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByTestId('daily-goal-input')).toBeTruthy();
    });

    fireEvent.changeText(getByTestId('daily-goal-input'), '9000');
    fireEvent.press(getByTestId('save-daily-goal-button'));

    await waitFor(() => {
      expect(
        getByText('Informe uma meta entre 500 ml e 8.000 ml.')
      ).toBeTruthy();
      expect(queryByText('9.000 ml')).toBeNull();
    });
  });

  it('blocks manual daily goals below the minimum range', async () => {
    await saveCompletedAppState();

    const { getByTestId, getByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByTestId('daily-goal-input')).toBeTruthy();
    });

    fireEvent.changeText(getByTestId('daily-goal-input'), '300');
    fireEvent.press(getByTestId('save-daily-goal-button'));

    await waitFor(() => {
      expect(
        getByText('Informe uma meta entre 500 ml e 8.000 ml.')
      ).toBeTruthy();
    });
  });

  it('recalculates and applies the suggested daily goal', async () => {
    await saveCompletedAppState();

    const { getByTestId, getByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByTestId('recalculate-weight-input')).toBeTruthy();
    });

    fireEvent.changeText(getByTestId('recalculate-weight-input'), '72');
    fireEvent.press(getByText('Masculino'));
    fireEvent.press(getByText('Moderada'));

    await waitFor(() => {
      expect(getByText('3.100 ml')).toBeTruthy();
    });

    fireEvent.press(getByTestId('apply-recalculated-goal-button'));

    await waitFor(() => {
      expect(getByText('Meta recalculada para 3.100 ml.')).toBeTruthy();
    });
  });

  it('updates the active goal when applying a recalculated profile', async () => {
    await saveCompletedAppState();

    const { getByTestId, getByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByTestId('recalculate-weight-input')).toBeTruthy();
    });

    fireEvent.changeText(getByTestId('recalculate-weight-input'), '82');
    fireEvent.press(getByText('Masculino'));
    fireEvent.press(getByText('Intensa'));
    fireEvent.press(getByTestId('apply-recalculated-goal-button'));

    await waitFor(() => {
      expect(getByText('Meta recalculada para 3.800 ml.')).toBeTruthy();
    });
  });

  it('validates the weight used to recalculate the suggested goal', async () => {
    await saveCompletedAppState();

    const { getByTestId, getByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByTestId('recalculate-weight-input')).toBeTruthy();
    });

    fireEvent.changeText(getByTestId('recalculate-weight-input'), '720');
    fireEvent.press(getByTestId('apply-recalculated-goal-button'));

    await waitFor(() => {
      expect(getByText('Informe um peso entre 20 kg e 300 kg.')).toBeTruthy();
    });
  });

  it('turns reminder notifications on from settings', async () => {
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
    });
    (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: true,
    });

    await saveCompletedAppState();

    const { getByTestId, getByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByText('Status: lembretes desativados')).toBeTruthy();
    });

    fireEvent(
      getByTestId('reminder-notifications-switch'),
      'valueChange',
      true
    );

    await waitFor(() => {
      expect(Notifications.requestPermissionsAsync).toHaveBeenCalled();
      expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(4);
      expect(getByText('Status: lembretes ativados')).toBeTruthy();
      expect(getByText('Lembretes ativados no Watera.')).toBeTruthy();
    });
  });

  it('turns reminder notifications off and cancels scheduled reminders', async () => {
    (
      Notifications.getAllScheduledNotificationsAsync as jest.Mock
    ).mockResolvedValueOnce([
      {
        identifier: 'watera-reminder-1',
        content: {
          data: {
            source: 'watera-reminder-notification',
          },
        },
      },
    ]);

    await saveCompletedAppState(
      buildCompletedAppState({
        areReminderNotificationsEnabled: true,
      })
    );

    const { getByTestId, getByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByText('Status: lembretes ativados')).toBeTruthy();
    });

    fireEvent(
      getByTestId('reminder-notifications-switch'),
      'valueChange',
      false
    );

    await waitFor(() => {
      expect(
        Notifications.cancelScheduledNotificationAsync
      ).toHaveBeenCalledWith('watera-reminder-1');
      expect(getByText('Status: lembretes desativados')).toBeTruthy();
      expect(getByText('Lembretes desativados no Watera.')).toBeTruthy();
    });
  });

  it('keeps reminder notifications off when system permission is denied', async () => {
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
    });
    (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
    });

    await saveCompletedAppState();

    const { getByTestId, getByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByText('Status: lembretes desativados')).toBeTruthy();
    });

    fireEvent(
      getByTestId('reminder-notifications-switch'),
      'valueChange',
      true
    );

    await waitFor(() => {
      expect(getByText('Status: lembretes desativados')).toBeTruthy();
      expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
      expect(
        getByText(
          'Não foi possível ativar lembretes sem a permissão do sistema.'
        )
      ).toBeTruthy();
    });
  });

  it('reopens the onboarding with the testing tool', async () => {
    await saveCompletedAppState();

    const { getByTestId, getByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByTestId('reset-onboarding-test-button')).toBeTruthy();
    });

    fireEvent.press(getByTestId('reset-onboarding-test-button'));

    await waitFor(() => {
      expect(getByText('Vamos sugerir sua meta diária')).toBeTruthy();
    });
  });

  it('sends a local test notification from development tools', async () => {
    await saveCompletedAppState(
      buildCompletedAppState({
        areReminderNotificationsEnabled: true,
      })
    );

    const { getByTestId, getByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByTestId('send-test-notification-button')).toBeTruthy();
    });

    fireEvent.press(getByTestId('send-test-notification-button'));

    await waitFor(() => {
      expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          content: {
            title: 'Hora de beber água',
            body: 'Faça um registro no Watera para manter seu progresso.',
            sound: true,
            data: {
              source: 'watera-test-notification',
            },
          },
        })
      );
      expect(
        getByText('Notificação de teste disparada com sucesso.')
      ).toBeTruthy();
    });
  });

  it('does not send a test notification when reminders are disabled', async () => {
    await saveCompletedAppState();

    const { getByTestId, getByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByTestId('send-test-notification-button')).toBeTruthy();
    });

    fireEvent.press(getByTestId('send-test-notification-button'));

    await waitFor(() => {
      expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
      expect(
        getByText('Ative os lembretes para disparar uma notificação de teste.')
      ).toBeTruthy();
    });
  });

  it('turns reminders off when the system denies a test notification', async () => {
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
    });
    (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
    });

    await saveCompletedAppState(
      buildCompletedAppState({
        areReminderNotificationsEnabled: true,
        notificationPermissionPromptStatus: 'accepted',
      })
    );

    const { getByTestId, getByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByText('Status: lembretes ativados')).toBeTruthy();
    });

    fireEvent.press(getByTestId('send-test-notification-button'));

    await waitFor(() => {
      expect(getByText('Permissão de notificação não concedida.')).toBeTruthy();
      expect(getByText('Status: lembretes desativados')).toBeTruthy();
    });
  });

  it('re-schedules reminders when an active reminder time changes', async () => {
    await saveCompletedAppState(
      buildCompletedAppState({
        areReminderNotificationsEnabled: true,
      })
    );

    const { getByTestId, getByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByTestId('settings-reminder-times-edit-morning')).toBeTruthy();
    });

    fireEvent.press(getByTestId('settings-reminder-times-edit-morning'));
    fireEvent.changeText(
      getByTestId('settings-reminder-times-time-input'),
      '07:30'
    );
    fireEvent.changeText(
      getByTestId('settings-reminder-times-label-input'),
      'Ao acordar'
    );
    fireEvent.press(getByTestId('settings-reminder-times-save-button'));

    await waitFor(() => {
      expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          trigger: expect.objectContaining({
            hour: 7,
            minute: 30,
          }),
        })
      );
      expect(
        getByText('Horários atualizados e lembretes reagendados.')
      ).toBeTruthy();
    });
  });
});
