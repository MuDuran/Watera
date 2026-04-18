import { render } from '@testing-library/react-native';

import { HistoryList } from '../src/components/HistoryList';

describe('HistoryList', () => {
  it('shows an empty state when there is no archived history', () => {
    const { getByText } = render(<HistoryList historyDays={[]} />);

    expect(getByText('Histórico recente')).toBeTruthy();
    expect(
      getByText(
        'Assim que você concluir mais de um dia de uso, os resumos anteriores vão aparecer aqui.'
      )
    ).toBeTruthy();
  });

  it('renders archived days in reverse chronological order', () => {
    const { getAllByText, getByText } = render(
      <HistoryList
        historyDays={[
          {
            date: '2026-04-01',
            dailyGoalMl: 2000,
            totalMl: 1450,
            entries: [
              {
                id: 'entry-1',
                amountMl: 250,
                createdAt: '2026-04-01T09:10:00.000Z',
              },
            ],
            goalChanges: [],
          },
          {
            date: '2026-04-02',
            dailyGoalMl: 2000,
            totalMl: 1710,
            entries: [
              {
                id: 'entry-2',
                amountMl: 500,
                createdAt: '2026-04-02T10:40:00.000Z',
              },
              {
                id: 'entry-3',
                amountMl: 300,
                createdAt: '2026-04-02T13:20:00.000Z',
              },
            ],
            goalChanges: [],
          },
        ]}
      />
    );

    expect(getAllByText(/\d{2}\/\d{2}\/\d{4}/)[0].props.children).toBe(
      '02/04/2026'
    );
    expect(getByText('1.710 ml consumidos')).toBeTruthy();
    expect(getByText('2 registros')).toBeTruthy();
  });
});
