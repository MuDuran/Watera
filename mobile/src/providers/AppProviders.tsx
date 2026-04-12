import { StatusBar } from 'expo-status-bar';
import { ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { HydrationProvider } from '../context/HydrationContext';

type AppProvidersProps = {
  children: ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <SafeAreaProvider>
      <HydrationProvider>
        <StatusBar style="dark" />
        {children}
      </HydrationProvider>
    </SafeAreaProvider>
  );
}
