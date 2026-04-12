import { AppProviders } from './src/providers/AppProviders';
import { TodayScreen } from './src/screens/TodayScreen';

export default function App() {
  return (
    <AppProviders>
      <TodayScreen />
    </AppProviders>
  );
}
