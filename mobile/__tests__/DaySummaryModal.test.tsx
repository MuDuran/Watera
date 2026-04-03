import { fireEvent, render } from '@testing-library/react-native';

import { DaySummaryModal } from '../src/components/DaySummaryModal';

describe('DaySummaryModal', () => {
  it('does not render when hidden or when there is no summary', () => {
    const hidden = render(
      <DaySummaryModal visible={false} summary={null} onConfirm={jest.fn()} />
    );

    expect(hidden.queryByText('Seu dia anterior foi encerrado')).toBeNull();
  });

  it('renders the previous day summary and confirms the new day', () => {
    const onConfirm = jest.fn();
    const { getByText, getByTestId } = render(
      <DaySummaryModal
        visible
        summary={{ totalMl: 1560, entriesCount: 5, date: '2026-04-03' }}
        onConfirm={onConfirm}
      />
    );

    expect(getByText('Seu dia anterior foi encerrado')).toBeTruthy();
    expect(
      getByText('No seu ultimo dia registrado, voce bebeu 1.560 ml de agua.')
    ).toBeTruthy();
    expect(getByText('Foram 5 registros em 03/04/2026.')).toBeTruthy();

    fireEvent.press(getByTestId('confirm-new-day-button'));

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
