import { render, waitFor } from '@testing-library/react-native';

import { AppProviders } from '../src/providers/AppProviders';
import { SettingsScreen } from '../src/screens/SettingsScreen';

describe('SettingsScreen', () => {
  it('renders the initial settings sections', async () => {
    const { getByText } = render(
      <AppProviders>
        <SettingsScreen />
      </AppProviders>
    );

    await waitFor(() => {
      expect(getByText('Configurações')).toBeTruthy();
      expect(getByText('Meta diária')).toBeTruthy();
      expect(getByText('Lembretes')).toBeTruthy();
      expect(getByText('Preferências do aplicativo')).toBeTruthy();
    });
  });
});
