import { fireEvent, render } from '@testing-library/react-native';

import { WaterIntakeForm } from '../src/components/WaterIntakeForm';

describe('WaterIntakeForm', () => {
  it('renders the input flow and calls the handlers', () => {
    const handleChangeText = jest.fn();
    const handleSubmit = jest.fn();

    const { getByPlaceholderText, getByTestId } = render(
      <WaterIntakeForm
        inputValue=""
        onChangeText={handleChangeText}
        onSubmit={handleSubmit}
        errorMessage={null}
      />
    );

    fireEvent.changeText(getByPlaceholderText('Ex.: 250'), '180,5');
    fireEvent.press(getByTestId('register-water-button'));

    expect(handleChangeText).toHaveBeenCalledWith('180,5');
    expect(handleSubmit).toHaveBeenCalledTimes(1);
  });

  it('shows the validation message when an error exists', () => {
    const { getByText } = render(
      <WaterIntakeForm
        inputValue="10.999"
        onChangeText={jest.fn()}
        onSubmit={jest.fn()}
        errorMessage="Informe um número maior que zero."
      />
    );

    expect(getByText('Informe um número maior que zero.')).toBeTruthy();
  });
});
