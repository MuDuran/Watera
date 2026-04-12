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
      expect(getByText('Configuracoes')).toBeTruthy();
      expect(getByText('Meta diaria')).toBeTruthy();
      expect(getByText('Lembretes')).toBeTruthy();
      expect(getByText('Preferencias do aplicativo')).toBeTruthy();
    });
  });
});
