import { render } from '@testing-library/react-native';

import { DailyEntriesList } from '../src/components/DailyEntriesList';

describe('DailyEntriesList', () => {
  it('shows an empty state when there are no entries', () => {
    const { getByText } = render(<DailyEntriesList entries={[]} />);

    expect(getByText('Registros de hoje')).toBeTruthy();
    expect(
      getByText(
        'Nenhum registro ainda. Assim que você adicionar água, os horários vão aparecer aqui.'
      )
    ).toBeTruthy();
  });

  it('renders the entries in reverse chronological order', () => {
    const { getAllByText } = render(
      <DailyEntriesList
        entries={[
          {
            id: 'entry-1',
            amountMl: 250,
            createdAt: '2026-04-04T09:10:00.000Z',
          },
          {
            id: 'entry-2',
            amountMl: 370,
            createdAt: '2026-04-04T11:40:00.000Z',
          },
        ]}
      />
    );

    expect(getAllByText(/ml/)[0].props.children.join('')).toBe('370 ml');
    expect(getAllByText(/Registrado às/)).toHaveLength(2);
  });

  it('renders goal changes mixed with entries by time', () => {
    const { getAllByText, getByText } = render(
      <DailyEntriesList
        entries={[
          {
            id: 'entry-1',
            amountMl: 250,
            createdAt: '2026-04-04T09:10:00.000Z',
          },
        ]}
        goalChanges={[
          {
            id: 'goal-change-1',
            previousGoalMl: 2000,
            nextGoalMl: 2500,
            createdAt: '2026-04-04T10:00:00.000Z',
          },
        ]}
      />
    );

    expect(getByText('Meta alterada de 2.000 ml para 2.500 ml')).toBeTruthy();
    expect(getAllByText(/Registrado às/)).toHaveLength(2);
    expect(getAllByText(/Meta alterada|250 ml/)[0].props.children).toContain(
      'Meta alterada de'
    );
  });
});
