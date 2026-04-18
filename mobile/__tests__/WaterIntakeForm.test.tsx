import { fireEvent, render } from '@testing-library/react-native';

import { WaterIntakeForm } from '../src/components/WaterIntakeForm';

describe('WaterIntakeForm', () => {
  it('renders the input flow and calls the handlers', () => {
    const handleChangeText = jest.fn();
    const handleSubmit = jest.fn();
    const handleQuickAmountPress = jest.fn();

    const { getByPlaceholderText, getByTestId } = render(
      <WaterIntakeForm
        inputValue=""
        onChangeText={handleChangeText}
        onSubmit={handleSubmit}
        onQuickAmountPress={handleQuickAmountPress}
        onUndoLastEntry={jest.fn()}
        canUndoLastEntry={false}
        errorMessage={null}
      />
    );

    fireEvent.changeText(getByPlaceholderText('Ex.: 250'), '180,5');
    fireEvent.press(getByTestId('register-water-button'));

    expect(handleChangeText).toHaveBeenCalledWith('180,5');
    expect(handleSubmit).toHaveBeenCalledTimes(1);
  });

  it('renders quick amount actions and calls the handler with the selected value', () => {
    const handleQuickAmountPress = jest.fn();

    const { getByTestId, getByText } = render(
      <WaterIntakeForm
        inputValue=""
        onChangeText={jest.fn()}
        onSubmit={jest.fn()}
        onQuickAmountPress={handleQuickAmountPress}
        onUndoLastEntry={jest.fn()}
        canUndoLastEntry={false}
        errorMessage={null}
      />
    );

    expect(getByText('250 ml')).toBeTruthy();
    expect(getByText('500 ml')).toBeTruthy();
    expect(getByText('1 L')).toBeTruthy();

    fireEvent.press(getByTestId('quick-amount-500'));

    expect(handleQuickAmountPress).toHaveBeenCalledWith(500);
  });

  it('renders the undo action only when it is available', () => {
    const handleUndoLastEntry = jest.fn();

    const { getByTestId, queryByTestId, rerender } = render(
      <WaterIntakeForm
        inputValue=""
        onChangeText={jest.fn()}
        onSubmit={jest.fn()}
        onQuickAmountPress={jest.fn()}
        onUndoLastEntry={handleUndoLastEntry}
        canUndoLastEntry
        errorMessage={null}
      />
    );

    fireEvent.press(getByTestId('undo-last-entry-button'));

    expect(handleUndoLastEntry).toHaveBeenCalledTimes(1);

    rerender(
      <WaterIntakeForm
        inputValue=""
        onChangeText={jest.fn()}
        onSubmit={jest.fn()}
        onQuickAmountPress={jest.fn()}
        onUndoLastEntry={handleUndoLastEntry}
        canUndoLastEntry={false}
        errorMessage={null}
      />
    );

    expect(queryByTestId('undo-last-entry-button')).toBeNull();
  });

  it('shows the validation message when an error exists', () => {
    const { getByText } = render(
      <WaterIntakeForm
        inputValue="10.999"
        onChangeText={jest.fn()}
        onSubmit={jest.fn()}
        onQuickAmountPress={jest.fn()}
        onUndoLastEntry={jest.fn()}
        canUndoLastEntry={false}
        errorMessage="Informe um número maior que zero."
      />
    );

    expect(getByText('Informe um número maior que zero.')).toBeTruthy();
  });
});
