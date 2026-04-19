import { StatusBar } from 'expo-status-bar';
import { ReactNode, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { HydrationProvider, useHydration } from '../context/HydrationContext';
import {
  hasNotificationPermission,
  requestNotificationPermission,
} from '../notifications/notifications';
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
  const {
    hydrationState,
    isHydrationStateLoaded,
    handleUpdateNotificationPermissionPromptStatus,
    handleUpdateReminderNotificationsEnabled,
  } = useHydration();
  const [
    isCheckingNotificationPermission,
    setIsCheckingNotificationPermission,
  ] = useState(false);

  const shouldHandleNotificationPermissionPrompt =
    isHydrationStateLoaded &&
    hydrationState.hasCompletedOnboarding &&
    hydrationState.notificationPermissionPromptStatus === 'notAsked';

  useEffect(() => {
    let isMounted = true;

    async function checkCurrentNotificationPermission() {
      if (!shouldHandleNotificationPermissionPrompt) {
        return;
      }

      setIsCheckingNotificationPermission(true);

      try {
        const hasPermission = await hasNotificationPermission();

        if (!isMounted) {
          return;
        }

        if (hasPermission) {
          handleUpdateNotificationPermissionPromptStatus('accepted');
          handleUpdateReminderNotificationsEnabled(true);
        }
      } finally {
        if (isMounted) {
          setIsCheckingNotificationPermission(false);
        }
      }
    }

    checkCurrentNotificationPermission();

    return () => {
      isMounted = false;
    };
  }, [shouldHandleNotificationPermissionPrompt]);

  async function handleAcceptNotificationPermission() {
    try {
      const result = await requestNotificationPermission();
      const isPermissionGranted = result.status === 'granted';

      handleUpdateNotificationPermissionPromptStatus(
        isPermissionGranted ? 'accepted' : 'dismissed'
      );
      handleUpdateReminderNotificationsEnabled(isPermissionGranted);
    } catch {
      handleUpdateNotificationPermissionPromptStatus('dismissed');
      handleUpdateReminderNotificationsEnabled(false);
    }
  }

  function handleDismissNotificationPermission() {
    handleUpdateNotificationPermissionPromptStatus('dismissed');
  }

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

  return (
    <>
      {children}
      <NotificationPermissionInvitation
        visible={
          shouldHandleNotificationPermissionPrompt &&
          !isCheckingNotificationPermission
        }
        onAccept={handleAcceptNotificationPermission}
        onDismiss={handleDismissNotificationPermission}
      />
    </>
  );
}

type NotificationPermissionInvitationProps = {
  visible: boolean;
  onAccept: () => void;
  onDismiss: () => void;
};

function NotificationPermissionInvitation({
  visible,
  onAccept,
  onDismiss,
}: NotificationPermissionInvitationProps) {
  return (
    <Modal
      animationType="fade"
      transparent
      visible={visible}
      onRequestClose={onDismiss}
      testID="notification-permission-invitation"
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <Text style={styles.modalEyebrow}>Lembretes</Text>
          <Text style={styles.modalTitle}>Quer receber lembretes de água?</Text>
          <Text style={styles.modalText}>
            O Watera pode enviar notificações para ajudar você a manter o ritmo
            ao longo do dia. Você poderá ajustar essa preferência depois em
            Configurações.
          </Text>
          <Pressable
            style={styles.primaryButton}
            onPress={onAccept}
            testID="allow-notifications-button"
          >
            <Text style={styles.primaryButtonText}>Ativar lembretes</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryButton}
            onPress={onDismiss}
            testID="dismiss-notifications-button"
          >
            <Text style={styles.secondaryButtonText}>Agora não</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF7FB',
  },
  modalBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(18, 52, 77, 0.42)',
  },
  modalCard: {
    width: '100%',
    borderRadius: 24,
    padding: 22,
    gap: 12,
    backgroundColor: '#FFFFFF',
  },
  modalEyebrow: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#0D8DE6',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#12344D',
  },
  modalText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#4D6C80',
  },
  primaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: 13,
    backgroundColor: '#0D8DE6',
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: 13,
    backgroundColor: '#E4F3FC',
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0D8DE6',
  },
});
