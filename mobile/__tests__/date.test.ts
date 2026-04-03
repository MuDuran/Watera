import {
  formatDateKeyForDisplay,
  getTodayDateKey,
} from '../src/utils/date';

describe('date utils', () => {
  it('returns the local date in YYYY-MM-DD format', () => {
    const date = new Date(2026, 3, 4, 9, 30, 0);

    expect(getTodayDateKey(date)).toBe('2026-04-04');
  });

  it('formats a date key for display in pt-BR', () => {
    expect(formatDateKeyForDisplay('2026-04-04')).toBe('04/04/2026');
  });
});
