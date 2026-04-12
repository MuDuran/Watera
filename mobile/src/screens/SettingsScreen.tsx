import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function SettingsScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Configurações</Text>
          <Text style={styles.subtitle}>
            Esta área vai reunir as preferências do Watera conforme o produto
            evoluir.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Meta diária</Text>
          <Text style={styles.cardDescription}>
            Aqui vamos permitir ajustar a quantidade de água desejada por dia.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Lembretes</Text>
          <Text style={styles.cardDescription}>
            Esta seção será usada para configurar horários, permissões e
            frequência dos lembretes.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Preferências do aplicativo</Text>
          <Text style={styles.cardDescription}>
            Futuramente, vamos usar este espaço para opções de interface e
            comportamento do app.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EEF7FB',
  },
  content: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 16,
  },
  header: {
    gap: 8,
    paddingTop: 12,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#12344D',
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: '#4D6C80',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    gap: 8,
    shadowColor: '#0B4F6C',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#12344D',
  },
  cardDescription: {
    fontSize: 15,
    lineHeight: 22,
    color: '#4D6C80',
  },
});
