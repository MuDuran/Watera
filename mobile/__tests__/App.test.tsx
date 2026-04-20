import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { fireEvent, render } from '@testing-library/react-native';
import { waitFor } from '@testing-library/react-native';

import App from '../App';
import { buildCompletedAppState, saveCompletedAppState } from '../testUtils';

describe('App', () => {
  beforeEach(() => {
    AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('renders the onboarding flow on the first access', async () => {
    const { getByText } = render(<App />);

    await waitFor(() => {
      expect(getByText('Vamos sugerir sua meta diária')).toBeTruthy();
      expect(getByText('Dados para estimativa')).toBeTruthy();
      expect(getByText('Meta sugerida')).toBeTruthy();
    });
  });

  it('finishes onboarding and opens the home screen with the suggested goal', async () => {
    const { getAllByText, getByTestId, getByText } = render(<App />);

    await waitFor(() => {
      expect(getByText('Vamos sugerir sua meta diária')).toBeTruthy();
    });

    fireEvent.changeText(getByTestId('onboarding-weight-input'), '72');
    fireEvent.press(getByText('Masculino'));
    fireEvent.press(getByText('Moderada'));
    fireEvent.press(getByTestId('continue-onboarding-reminders-button'));

    await waitFor(() => {
      expect(getByText('Quer receber lembretes?')).toBeTruthy();
      expect(getByText('Lembretes do Watera')).toBeTruthy();
    });

    fireEvent.press(getByTestId('finish-onboarding-without-reminders-button'));

    await waitFor(() => {
      expect(getByText('Watera')).toBeTruthy();
      expect(getAllByText('3.100 ml')).toHaveLength(2);
    });
  });

  it('shows a validation error for unrealistic onboarding weight', async () => {
    const { getByTestId, getByText } = render(<App />);

    await waitFor(() => {
      expect(getByText('Vamos sugerir sua meta diária')).toBeTruthy();
    });

    fireEvent.changeText(getByTestId('onboarding-weight-input'), '720');
    fireEvent.press(getByTestId('continue-onboarding-reminders-button'));

    await waitFor(() => {
      expect(getByText('Informe um peso entre 20 kg e 300 kg.')).toBeTruthy();
    });
  });

  it('renders the Watera home screen with the saved goal', async () => {
    await saveCompletedAppState();

    const { getAllByText, getByText } = render(<App />);

    await waitFor(() => {
      expect(getByText('Watera')).toBeTruthy();
      expect(
        getByText('Acompanhe sua hidratação de hoje de forma simples.')
      ).toBeTruthy();
      expect(getByText('Meta diária')).toBeTruthy();
      expect(getAllByText('2.000 ml')).toHaveLength(2);
      expect(getByText('0 ml')).toBeTruthy();
      expect(getByText('Registros de hoje')).toBeTruthy();
      expect(getByText('Histórico recente')).toBeTruthy();
    });
  });

  it('asks for notification permission during the reminder onboarding step', async () => {
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
    });
    (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: true,
    });

    const { getByTestId, getByText } = render(<App />);

    await waitFor(() => {
      expect(getByText('Vamos sugerir sua meta diária')).toBeTruthy();
    });

    fireEvent.changeText(getByTestId('onboarding-weight-input'), '72');
    fireEvent.press(getByText('Masculino'));
    fireEvent.press(getByText('Moderada'));
    fireEvent.press(getByTestId('continue-onboarding-reminders-button'));

    await waitFor(() => {
      expect(getByText('Quer receber lembretes?')).toBeTruthy();
    });

    fireEvent.press(getByTestId('finish-onboarding-with-reminders-button'));

    await waitFor(() => {
      expect(getByText('Configure seus horários')).toBeTruthy();
    });

    fireEvent.press(
      getByTestId('finish-onboarding-after-reminder-times-button')
    );

    await waitFor(() => {
      expect(Notifications.requestPermissionsAsync).toHaveBeenCalled();
      expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(4);
      expect(getByText('Watera')).toBeTruthy();
    });
  });

  it('registers a valid decimal intake and clears the input', async () => {
    await saveCompletedAppState();

    const { getAllByText, getByPlaceholderText, getByTestId, getByText } =
      render(<App />);
    await waitFor(() => {
      expect(getByPlaceholderText('Ex.: 250')).toBeTruthy();
    });
    const input = getByPlaceholderText('Ex.: 250');

    fireEvent.changeText(input, '180,5');
    fireEvent.press(getByTestId('register-water-button'));

    await waitFor(() => {
      expect(getAllByText('181 ml')).toHaveLength(2);
      expect(getByText('9%')).toBeTruthy();
      expect(getByText('1.819 ml')).toBeTruthy();
      expect(input.props.value).toBe('');
      expect(getAllByText(/Registrado às/)).toHaveLength(1);
    });
  });

  it('registers water intake from quick amount actions', async () => {
    await saveCompletedAppState();

    const { getAllByText, getByTestId, getByText } = render(<App />);

    await waitFor(() => {
      expect(getByTestId('quick-amount-250')).toBeTruthy();
    });

    fireEvent.press(getByTestId('quick-amount-250'));
    fireEvent.press(getByTestId('quick-amount-500'));
    fireEvent.press(getByTestId('quick-amount-1000'));

    await waitFor(() => {
      expect(getAllByText('1.750 ml')).toHaveLength(1);
      expect(getByText('88%')).toBeTruthy();
      expect(getAllByText('250 ml').length).toBeGreaterThanOrEqual(1);
      expect(getAllByText('500 ml').length).toBeGreaterThanOrEqual(1);
      expect(getByText('1.000 ml')).toBeTruthy();
      expect(getAllByText(/Registrado às/)).toHaveLength(3);
    });
  });

  it('undoes only the last water intake entry from the current day', async () => {
    await saveCompletedAppState();

    const { getAllByText, getByTestId, getByText, queryByTestId } = render(
      <App />
    );

    await waitFor(() => {
      expect(queryByTestId('undo-last-entry-button')).toBeNull();
    });

    fireEvent.press(getByTestId('quick-amount-250'));
    fireEvent.press(getByTestId('quick-amount-500'));

    await waitFor(() => {
      expect(getAllByText('750 ml')).toHaveLength(1);
      expect(getAllByText(/Registrado às/)).toHaveLength(2);
      expect(getByTestId('undo-last-entry-button')).toBeTruthy();
    });

    fireEvent.press(getByTestId('undo-last-entry-button'));

    await waitFor(() => {
      expect(getAllByText('250 ml').length).toBeGreaterThanOrEqual(1);
      expect(getByText('13%')).toBeTruthy();
      expect(getByText('1.750 ml')).toBeTruthy();
      expect(getAllByText(/Registrado às/)).toHaveLength(1);
    });

    fireEvent.press(getByTestId('undo-last-entry-button'));

    await waitFor(() => {
      expect(getByText('0 ml')).toBeTruthy();
      expect(queryByTestId('undo-last-entry-button')).toBeNull();
    });
  });

  it('shows a validation error for invalid input and clears it on change', async () => {
    await saveCompletedAppState();

    const { getByPlaceholderText, getByTestId, getByText, queryByText } =
      render(<App />);
    await waitFor(() => {
      expect(getByPlaceholderText('Ex.: 250')).toBeTruthy();
    });
    const input = getByPlaceholderText('Ex.: 250');
    const errorMessage = 'Informe um número maior que zero.';

    fireEvent.changeText(input, 'abc');
    fireEvent.press(getByTestId('register-water-button'));

    await waitFor(() => {
      expect(getByText(errorMessage)).toBeTruthy();
    });

    fireEvent.changeText(input, '100');

    await waitFor(() => {
      expect(queryByText(errorMessage)).toBeNull();
    });
  });

  it('restores the saved total when the app opens on the same day', async () => {
    await saveCompletedAppState(
      buildCompletedAppState({
        currentDay: {
          date: new Date().toISOString().slice(0, 10),
          dailyGoalMl: 2000,
          totalMl: 620,
          entries: [
            {
              id: 'entry-1',
              amountMl: 250,
              createdAt: '2026-04-04T09:10:00.000Z',
            },
          ],
          goalChanges: [],
        },
        historyByDate: {
          '2026-04-03': {
            date: '2026-04-03',
            dailyGoalMl: 2000,
            totalMl: 1450,
            entries: [
              {
                id: 'entry-older',
                amountMl: 300,
                createdAt: '2026-04-03T08:00:00.000Z',
              },
            ],
            goalChanges: [],
          },
        },
      })
    );

    const { getAllByText, getByText } = render(<App />);

    await waitFor(() => {
      expect(getByText('620 ml')).toBeTruthy();
      expect(getAllByText('250 ml').length).toBeGreaterThanOrEqual(1);
      expect(getByText('03/04/2026')).toBeTruthy();
      expect(getByText('1.450 ml consumidos')).toBeTruthy();
    });
  });

  it('shows the previous day summary and only resets after confirmation', async () => {
    await saveCompletedAppState(
      buildCompletedAppState({
        currentDay: {
          date: '2026-04-03',
          dailyGoalMl: 2000,
          totalMl: 620,
          entries: [
            {
              id: 'entry-1',
              amountMl: 250,
              createdAt: '2026-04-03T09:10:00.000Z',
            },
            {
              id: 'entry-2',
              amountMl: 370,
              createdAt: '2026-04-03T11:40:00.000Z',
            },
          ],
          goalChanges: [],
        },
        historyByDate: {},
      })
    );

    const { getByTestId, getByText, queryByText } = render(<App />);

    await waitFor(() => {
      expect(getByText('Seu dia anterior foi encerrado')).toBeTruthy();
      expect(
        getByText('No seu último dia registrado, você bebeu 620 ml de água.')
      ).toBeTruthy();
      expect(getByText('Foram 2 registros em 03/04/2026.')).toBeTruthy();
      expect(getByText('620 ml')).toBeTruthy();
    });

    fireEvent.press(getByTestId('confirm-new-day-button'));

    await waitFor(() => {
      expect(queryByText('Seu dia anterior foi encerrado')).toBeNull();
      expect(getByText('0 ml')).toBeTruthy();
    });
  });
});
