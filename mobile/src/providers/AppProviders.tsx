import { StatusBar } from 'expo-status-bar';
import { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { HydrationProvider, useHydration } from '../context/HydrationContext';
import { OnboardingScreen } from '../screens/OnboardingScreen';

type AppProvidersProps = {
  children: ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <SafeAreaProvider>
      <HydrationProvider>
        <StatusBar style="dark" />
        <AppExperienceGate>{children}</AppExperienceGate>
      </HydrationProvider>
    </SafeAreaProvider>
  );
}

function AppExperienceGate({ children }: AppProvidersProps) {
  const { hydrationState, isHydrationStateLoaded } = useHydration();

  if (!isHydrationStateLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#0D8DE6" />
      </View>
    );
  }

  if (!hydrationState.hasCompletedOnboarding) {
    return <OnboardingScreen />;
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF7FB',
  },
});
