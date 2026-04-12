import { render } from '@testing-library/react-native';

import { ProgressCard } from '../src/components/ProgressCard';

describe('ProgressCard', () => {
  it('renders the hydration summary with formatted values', () => {
    const { getByText } = render(
      <ProgressCard
        consumedMl={181}
        dailyGoalMl={2000}
        progressPercentage={9.05}
        remainingMl={1819}
      />
    );

    expect(getByText('Seu progresso de hoje')).toBeTruthy();
    expect(getByText('181 ml')).toBeTruthy();
    expect(getByText('Meta diária')).toBeTruthy();
    expect(getByText('2.000 ml')).toBeTruthy();
    expect(getByText('9%')).toBeTruthy();
    expect(getByText('1.819 ml')).toBeTruthy();
  });
});
