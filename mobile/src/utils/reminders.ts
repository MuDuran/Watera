import { HydrationReminderTime } from '../types/hydration';

export const MAX_REMINDER_TIMES = 8;

export function createDefaultReminderTimes(): HydrationReminderTime[] {
  return [
    { id: 'morning', time: '08:00', label: 'Manhã' },
    { id: 'lunch', time: '11:30', label: 'Antes do almoço' },
    { id: 'afternoon', time: '15:30', label: 'Tarde' },
    { id: 'evening', time: '19:00', label: 'Início da noite' },
  ];
}

export function isValidReminderTimeValue(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function getReminderTimeLabel(time: string): string {
  const hour = Number(time.slice(0, 2));

  if (hour < 11) {
    return 'Manhã';
  }

  if (hour < 14) {
    return 'Antes do almoço';
  }

  if (hour < 18) {
    return 'Tarde';
  }

  return 'Início da noite';
}

export function sortReminderTimes(
  reminderTimes: HydrationReminderTime[]
): HydrationReminderTime[] {
  return [...reminderTimes].sort((firstReminder, secondReminder) =>
    firstReminder.time.localeCompare(secondReminder.time)
  );
}

export function normalizeReminderTimes(
  value: unknown
): HydrationReminderTime[] {
  if (!Array.isArray(value)) {
    return createDefaultReminderTimes();
  }

  const usedTimes = new Set<string>();
  const normalizedReminderTimes: HydrationReminderTime[] = [];

  for (const item of value) {
    if (!item || typeof item !== 'object') {
      continue;
    }

    const reminderTime = item as Record<string, unknown>;
    const id = reminderTime.id;
    const time = reminderTime.time;
    const label = reminderTime.label;

    if (
      typeof id !== 'string' ||
      typeof time !== 'string' ||
      !isValidReminderTimeValue(time) ||
      typeof label !== 'string' ||
      usedTimes.has(time)
    ) {
      continue;
    }

    usedTimes.add(time);
    normalizedReminderTimes.push({
      id,
      time,
      label: label.trim() || getReminderTimeLabel(time),
    });
  }

  if (normalizedReminderTimes.length === 0) {
    return createDefaultReminderTimes();
  }

  return sortReminderTimes(normalizedReminderTimes).slice(
    0,
    MAX_REMINDER_TIMES
  );
}

export function getNextAvailableReminderTime(
  reminderTimes: HydrationReminderTime[]
): string {
  const usedTimes = new Set(reminderTimes.map((item) => item.time));

  for (let hour = 8; hour <= 20; hour += 1) {
    const candidate = `${String(hour).padStart(2, '0')}:00`;

    if (!usedTimes.has(candidate)) {
      return candidate;
    }
  }

  return '08:00';
}
