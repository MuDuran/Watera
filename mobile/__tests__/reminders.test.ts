import {
  createDefaultReminderTimes,
  getReminderTimeLabel,
  isValidReminderTimeValue,
  normalizeReminderTimes,
} from '../src/utils/reminders';

describe('reminders utils', () => {
  it('validates reminder times in HH:MM format', () => {
    expect(isValidReminderTimeValue('08:00')).toBe(true);
    expect(isValidReminderTimeValue('23:59')).toBe(true);
    expect(isValidReminderTimeValue('24:00')).toBe(false);
    expect(isValidReminderTimeValue('8:00')).toBe(false);
    expect(isValidReminderTimeValue('12:75')).toBe(false);
  });

  it('suggests readable labels from the reminder hour', () => {
    expect(getReminderTimeLabel('08:00')).toBe('Manhã');
    expect(getReminderTimeLabel('12:00')).toBe('Antes do almoço');
    expect(getReminderTimeLabel('15:30')).toBe('Tarde');
    expect(getReminderTimeLabel('19:00')).toBe('Início da noite');
  });

  it('normalizes invalid persisted reminder times safely', () => {
    expect(
      normalizeReminderTimes([
        { id: 'valid', time: '09:00', label: '' },
        { id: 'duplicated', time: '09:00', label: 'Duplicado' },
        { id: 'invalid', time: '99:00', label: 'Invalido' },
      ])
    ).toEqual([
      {
        id: 'valid',
        time: '09:00',
        label: 'Manhã',
      },
    ]);

    expect(normalizeReminderTimes(null)).toEqual(createDefaultReminderTimes());
  });
});
