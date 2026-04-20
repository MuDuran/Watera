import { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { HydrationReminderTime } from '../types/hydration';
import {
  getNextAvailableReminderTime,
  getReminderTimeLabel,
  isValidReminderTimeValue,
  MAX_REMINDER_TIMES,
  sortReminderTimes,
} from '../utils/reminders';

type ReminderTimesEditorProps = {
  reminderTimes: HydrationReminderTime[];
  onChangeReminderTimes: (reminderTimes: HydrationReminderTime[]) => void;
  testIDPrefix: string;
};

export function ReminderTimesEditor({
  reminderTimes,
  onChangeReminderTimes,
  testIDPrefix,
}: ReminderTimesEditorProps) {
  const [editingReminderTime, setEditingReminderTime] =
    useState<HydrationReminderTime | null>(null);
  const [isEditorVisible, setIsEditorVisible] = useState(false);
  const [timeInput, setTimeInput] = useState('');
  const [labelInput, setLabelInput] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isEditingExistingReminder = Boolean(editingReminderTime);

  function openCreateEditor() {
    if (reminderTimes.length >= MAX_REMINDER_TIMES) {
      setErrorMessage('Use no máximo 8 horários de lembrete.');
      return;
    }

    const nextTime = getNextAvailableReminderTime(reminderTimes);

    setEditingReminderTime(null);
    setTimeInput(nextTime);
    setLabelInput(getReminderTimeLabel(nextTime));
    setErrorMessage(null);
    setIsEditorVisible(true);
  }

  function openUpdateEditor(reminderTime: HydrationReminderTime) {
    setEditingReminderTime(reminderTime);
    setTimeInput(reminderTime.time);
    setLabelInput(reminderTime.label);
    setErrorMessage(null);
    setIsEditorVisible(true);
  }

  function closeEditor() {
    setIsEditorVisible(false);
    setEditingReminderTime(null);
    setTimeInput('');
    setLabelInput('');
    setErrorMessage(null);
  }

  function handleSaveReminderTime() {
    const normalizedTime = timeInput.trim();
    const normalizedLabel = labelInput.trim();

    if (!isValidReminderTimeValue(normalizedTime)) {
      setErrorMessage('Use o formato HH:MM, como 08:00 ou 19:30.');
      return;
    }

    const hasDuplicatedTime = reminderTimes.some(
      (reminderTime) =>
        reminderTime.time === normalizedTime &&
        reminderTime.id !== editingReminderTime?.id
    );

    if (hasDuplicatedTime) {
      setErrorMessage('Esse horário já está na lista.');
      return;
    }

    const nextReminderTime: HydrationReminderTime = {
      id:
        editingReminderTime?.id ??
        `reminder-${normalizedTime.replace(':', '')}-${Date.now()}`,
      time: normalizedTime,
      label: normalizedLabel || getReminderTimeLabel(normalizedTime),
    };

    const nextReminderTimes = isEditingExistingReminder
      ? reminderTimes.map((reminderTime) =>
          reminderTime.id === editingReminderTime?.id
            ? nextReminderTime
            : reminderTime
        )
      : [...reminderTimes, nextReminderTime];

    onChangeReminderTimes(sortReminderTimes(nextReminderTimes));
    closeEditor();
  }

  function handleRemoveReminderTime(reminderTimeId: string) {
    if (reminderTimes.length <= 1) {
      setErrorMessage('Mantenha pelo menos um horário de lembrete.');
      return;
    }

    onChangeReminderTimes(
      reminderTimes.filter((reminderTime) => reminderTime.id !== reminderTimeId)
    );
    setErrorMessage(null);
  }

  return (
    <View style={styles.container}>
      <Modal
        animationType="fade"
        transparent
        visible={isEditorVisible}
        onRequestClose={closeEditor}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {isEditingExistingReminder
                ? 'Editar horário'
                : 'Adicionar horário'}
            </Text>
            <Text style={styles.label}>Horário</Text>
            <TextInput
              value={timeInput}
              onChangeText={setTimeInput}
              placeholder="Ex.: 08:00"
              keyboardType="numbers-and-punctuation"
              style={[styles.input, errorMessage ? styles.inputError : null]}
              testID={`${testIDPrefix}-time-input`}
            />
            <Text style={styles.label}>Nome do lembrete</Text>
            <TextInput
              value={labelInput}
              onChangeText={setLabelInput}
              placeholder="Ex.: Manhã"
              style={styles.input}
              testID={`${testIDPrefix}-label-input`}
            />
            {errorMessage ? (
              <Text style={styles.errorText}>{errorMessage}</Text>
            ) : null}
            <Pressable
              style={styles.primaryButton}
              onPress={handleSaveReminderTime}
              testID={`${testIDPrefix}-save-button`}
            >
              <Text style={styles.primaryButtonText}>Salvar horário</Text>
            </Pressable>
            <Pressable
              style={styles.secondaryButton}
              onPress={closeEditor}
              testID={`${testIDPrefix}-cancel-button`}
            >
              <Text style={styles.secondaryButtonText}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <View style={styles.reminderTimesList}>
        {reminderTimes.map((reminderTime) => (
          <View key={reminderTime.id} style={styles.reminderTimeRow}>
            <View style={styles.reminderTimeTextGroup}>
              <Text style={styles.reminderTimeValue}>{reminderTime.time}</Text>
              <Text style={styles.reminderTimeLabel}>{reminderTime.label}</Text>
            </View>
            <View style={styles.reminderTimeActions}>
              <Pressable
                style={styles.smallButton}
                onPress={() => openUpdateEditor(reminderTime)}
                testID={`${testIDPrefix}-edit-${reminderTime.id}`}
              >
                <Text style={styles.smallButtonText}>Editar</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.smallButton,
                  styles.removeButton,
                  reminderTimes.length <= 1 ? styles.smallButtonDisabled : null,
                ]}
                disabled={reminderTimes.length <= 1}
                onPress={() => handleRemoveReminderTime(reminderTime.id)}
                testID={`${testIDPrefix}-remove-${reminderTime.id}`}
              >
                <Text
                  style={[
                    styles.smallButtonText,
                    styles.removeButtonText,
                    reminderTimes.length <= 1
                      ? styles.smallButtonTextDisabled
                      : null,
                  ]}
                >
                  Remover
                </Text>
              </Pressable>
            </View>
          </View>
        ))}
      </View>

      {errorMessage && !isEditorVisible ? (
        <Text style={styles.errorText}>{errorMessage}</Text>
      ) : null}

      <Pressable
        style={[
          styles.secondaryButton,
          reminderTimes.length >= MAX_REMINDER_TIMES
            ? styles.secondaryButtonDisabled
            : null,
        ]}
        disabled={reminderTimes.length >= MAX_REMINDER_TIMES}
        onPress={openCreateEditor}
        testID={`${testIDPrefix}-add-button`}
      >
        <Text style={styles.secondaryButtonText}>Adicionar horário</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  reminderTimesList: {
    gap: 8,
  },
  reminderTimeRow: {
    borderWidth: 1,
    borderColor: '#CFE3EF',
    borderRadius: 18,
    padding: 14,
    gap: 12,
    backgroundColor: '#F8FCFE',
  },
  reminderTimeTextGroup: {
    gap: 2,
  },
  reminderTimeValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#12344D',
  },
  reminderTimeLabel: {
    fontSize: 14,
    color: '#4D6C80',
  },
  reminderTimeActions: {
    flexDirection: 'row',
    gap: 8,
  },
  smallButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: '#E4F3FC',
  },
  smallButtonDisabled: {
    opacity: 0.5,
  },
  smallButtonText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0D8DE6',
  },
  smallButtonTextDisabled: {
    color: '#6F8A9B',
  },
  removeButton: {
    backgroundColor: '#FCE8EA',
  },
  removeButtonText: {
    color: '#D94757',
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
    gap: 10,
    backgroundColor: '#FFFFFF',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#12344D',
  },
  label: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: '700',
    color: '#4D6C80',
  },
  input: {
    borderWidth: 1,
    borderColor: '#CFE3EF',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#12344D',
    backgroundColor: '#F8FCFE',
  },
  inputError: {
    borderColor: '#E65A6A',
  },
  errorText: {
    fontSize: 14,
    color: '#D94757',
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
  secondaryButtonDisabled: {
    opacity: 0.5,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0D8DE6',
  },
});
