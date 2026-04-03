import {
  calculateProgressPercentage,
  formatNumber,
  getClampedProgress,
  getRemainingMl,
  parseWaterIntake,
  roundWaterIntake,
} from '../src/utils/hydration';

describe('hydration utils', () => {
  describe('parseWaterIntake', () => {
    it('accepts integers and decimals with comma or dot', () => {
      expect(parseWaterIntake('250')).toBe(250);
      expect(parseWaterIntake('180,5')).toBe(180.5);
      expect(parseWaterIntake('325.25')).toBe(325.25);
      expect(parseWaterIntake('10.999')).toBe(10.999);
    });

    it('rejects empty, invalid, zero and negative values', () => {
      expect(parseWaterIntake('')).toBeNull();
      expect(parseWaterIntake('abc')).toBeNull();
      expect(parseWaterIntake('0')).toBeNull();
      expect(parseWaterIntake('-10')).toBeNull();
    });
  });

  describe('roundWaterIntake', () => {
    it('rounds decimal values to the nearest integer', () => {
      expect(roundWaterIntake(180.25)).toBe(180);
      expect(roundWaterIntake(180.5)).toBe(181);
    });
  });

  describe('calculateProgressPercentage', () => {
    it('calculates progress when the goal is valid', () => {
      expect(calculateProgressPercentage(500, 2000)).toBe(25);
    });

    it('returns zero when the goal is invalid', () => {
      expect(calculateProgressPercentage(500, 0)).toBe(0);
    });
  });

  describe('getClampedProgress', () => {
    it('keeps the value between zero and one hundred', () => {
      expect(getClampedProgress(-20)).toBe(0);
      expect(getClampedProgress(52.5)).toBe(52.5);
      expect(getClampedProgress(120)).toBe(100);
    });
  });

  describe('getRemainingMl', () => {
    it('returns the remaining amount when the goal is not reached', () => {
      expect(getRemainingMl(750, 2000)).toBe(1250);
    });

    it('returns zero when the goal is already reached', () => {
      expect(getRemainingMl(2200, 2000)).toBe(0);
    });
  });

  describe('formatNumber', () => {
    it('formats numbers using pt-BR as integers', () => {
      expect(formatNumber(2000)).toBe('2.000');
      expect(formatNumber(180.5)).toBe('181');
      expect(formatNumber(180.25)).toBe('180');
    });
  });
});
