import { render } from '@testing-library/react-native';

import { DailyEntriesList } from '../src/components/DailyEntriesList';

describe('DailyEntriesList', () => {
  it('shows an empty state when there are no entries', () => {
    const { getByText } = render(<DailyEntriesList entries={[]} />);

    expect(getByText('Registros de hoje')).toBeTruthy();
    expect(
      getByText(
        'Nenhum registro ainda. Assim que voce adicionar agua, os horarios vao aparecer aqui.'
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
    expect(getAllByText(/Registrado as/)).toHaveLength(2);
  });
});
