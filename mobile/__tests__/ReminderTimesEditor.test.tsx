import { useState } from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import { ReminderTimesEditor } from '../src/components/ReminderTimesEditor';
import { HydrationReminderTime } from '../src/types/hydration';
import { createDefaultReminderTimes } from '../src/utils/reminders';

function renderReminderTimesEditor(
  initialReminderTimes = createDefaultReminderTimes()
) {
  let latestReminderTimes: HydrationReminderTime[] = initialReminderTimes;

  function TestHarness() {
    const [reminderTimes, setReminderTimes] = useState(initialReminderTimes);

    latestReminderTimes = reminderTimes;

    return (
      <ReminderTimesEditor
        reminderTimes={reminderTimes}
        onChangeReminderTimes={setReminderTimes}
        testIDPrefix="test-reminders"
      />
    );
  }

  return {
    ...render(<TestHarness />),
    getReminderTimes: () => latestReminderTimes,
  };
}

describe('ReminderTimesEditor', () => {
  it('adds a reminder time with a custom label', () => {
    const { getByTestId, getByText, getReminderTimes } =
      renderReminderTimesEditor();

    fireEvent.press(getByTestId('test-reminders-add-button'));
    fireEvent.changeText(getByTestId('test-reminders-time-input'), '09:15');
    fireEvent.changeText(getByTestId('test-reminders-label-input'), 'Pausa');
    fireEvent.press(getByTestId('test-reminders-save-button'));

    expect(getByText('09:15')).toBeTruthy();
    expect(getByText('Pausa')).toBeTruthy();
    expect(getReminderTimes()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          time: '09:15',
          label: 'Pausa',
        }),
      ])
    );
  });

  it('edits an existing reminder time', () => {
    const { getByTestId, getByText, getReminderTimes, queryByText } =
      renderReminderTimesEditor();

    fireEvent.press(getByTestId('test-reminders-edit-morning'));
    fireEvent.changeText(getByTestId('test-reminders-time-input'), '07:30');
    fireEvent.changeText(getByTestId('test-reminders-label-input'), 'Acordar');
    fireEvent.press(getByTestId('test-reminders-save-button'));

    expect(queryByText('08:00')).toBeNull();
    expect(getByText('07:30')).toBeTruthy();
    expect(getByText('Acordar')).toBeTruthy();
    expect(getReminderTimes()[0]).toEqual(
      expect.objectContaining({
        id: 'morning',
        time: '07:30',
        label: 'Acordar',
      })
    );
  });

  it('removes a reminder time while keeping the others', () => {
    const { getByTestId, getReminderTimes, queryByText } =
      renderReminderTimesEditor();

    fireEvent.press(getByTestId('test-reminders-remove-lunch'));

    expect(queryByText('11:30')).toBeNull();
    expect(getReminderTimes()).toHaveLength(3);
    expect(getReminderTimes()).not.toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'lunch',
        }),
      ])
    );
  });

  it('blocks duplicated reminder times', () => {
    const { getByTestId, getByText, getReminderTimes } =
      renderReminderTimesEditor();

    fireEvent.press(getByTestId('test-reminders-add-button'));
    fireEvent.changeText(getByTestId('test-reminders-time-input'), '08:00');
    fireEvent.press(getByTestId('test-reminders-save-button'));

    expect(getByText('Esse horário já está na lista.')).toBeTruthy();
    expect(getReminderTimes()).toHaveLength(4);
  });
});
