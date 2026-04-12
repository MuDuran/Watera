import AsyncStorage from '@react-native-async-storage/async-storage';
import { render, waitFor } from '@testing-library/react-native';

import { AppProviders } from '../src/providers/AppProviders';
import { HistoryScreen } from '../src/screens/HistoryScreen';
import { APP_STATE_STORAGE_KEY } from '../src/storage/appStorage';

describe('HistoryScreen', () => {
  beforeEach(() => {
    AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('renders the archived days from the persisted history', async () => {
    await AsyncStorage.setItem(
      APP_STATE_STORAGE_KEY,
      JSON.stringify({
        currentDay: {
          date: new Date().toISOString().slice(0, 10),
          dailyGoalMl: 2000,
          totalMl: 300,
          entries: [],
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

    const { getByText } = render(
      <AppProviders>
        <HistoryScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByText('Historico')).toBeTruthy();
      expect(getByText('03/04/2026')).toBeTruthy();
      expect(getByText('1.450 ml consumidos')).toBeTruthy();
    });
  });
});
