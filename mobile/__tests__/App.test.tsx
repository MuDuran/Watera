import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render } from '@testing-library/react-native';
import { waitFor } from '@testing-library/react-native';

import App from '../App';
import { APP_STATE_STORAGE_KEY } from '../src/storage/appStorage';

describe('App', () => {
  beforeEach(() => {
    AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('renders the Watera home screen with the default goal', async () => {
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

  it('registers a valid decimal intake and clears the input', async () => {
    const { getAllByText, getByPlaceholderText, getByTestId, getByText } = render(
      <App />
    );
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

  it('shows a validation error for invalid input and clears it on change', async () => {
    const { getByPlaceholderText, getByTestId, getByText, queryByText } = render(
      <App />
    );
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
    await AsyncStorage.setItem(
      APP_STATE_STORAGE_KEY,
      JSON.stringify({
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
          },
        },
      })
    );

    const { getByText } = render(<App />);

    await waitFor(() => {
      expect(getByText('620 ml')).toBeTruthy();
      expect(getByText('250 ml')).toBeTruthy();
      expect(getByText('03/04/2026')).toBeTruthy();
      expect(getByText('1.450 ml consumidos')).toBeTruthy();
    });
  });

  it('shows the previous day summary and only resets after confirmation', async () => {
    await AsyncStorage.setItem(
      APP_STATE_STORAGE_KEY,
      JSON.stringify({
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
