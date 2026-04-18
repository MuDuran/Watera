import AsyncStorage from '@react-native-async-storage/async-storage';
import { render, waitFor } from '@testing-library/react-native';

import { AppProviders } from '../src/providers/AppProviders';
import { HistoryScreen } from '../src/screens/HistoryScreen';
import { buildCompletedAppState, saveCompletedAppState } from '../testUtils';

describe('HistoryScreen', () => {
  beforeEach(() => {
    AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('renders the archived days from the persisted history', async () => {
    await saveCompletedAppState(
      buildCompletedAppState({
        currentDay: {
          date: new Date().toISOString().slice(0, 10),
          dailyGoalMl: 2000,
          totalMl: 300,
          entries: [],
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

    const { getByText } = render(
      <AppProviders>
        <HistoryScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByText('Histórico')).toBeTruthy();
      expect(getByText('03/04/2026')).toBeTruthy();
      expect(getByText('1.450 ml consumidos')).toBeTruthy();
    });
  });
});
