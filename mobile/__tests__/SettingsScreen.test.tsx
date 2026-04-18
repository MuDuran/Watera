import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { AppProviders } from '../src/providers/AppProviders';
import { APP_STATE_STORAGE_KEY } from '../src/storage/appStorage';
import { SettingsScreen } from '../src/screens/SettingsScreen';
import { saveCompletedAppState } from '../testUtils';

describe('SettingsScreen', () => {
  beforeEach(() => {
    AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('renders the initial settings sections', async () => {
    await saveCompletedAppState();

    const { getByText } = render(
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
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        APP_STATE_STORAGE_KEY,
        expect.stringContaining('"previousGoalMl":2000')
      );
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        APP_STATE_STORAGE_KEY,
        expect.stringContaining('"nextGoalMl":2500')
      );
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
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        APP_STATE_STORAGE_KEY,
        expect.stringContaining('"previousGoalMl":2000')
      );
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        APP_STATE_STORAGE_KEY,
        expect.stringContaining('"nextGoalMl":3800')
      );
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
});
