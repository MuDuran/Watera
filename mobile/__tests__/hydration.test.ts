import {
  calculateProgressPercentage,
  calculateSuggestedDailyGoalMl,
  formatNumber,
  getClampedProgress,
  getRemainingMl,
  isHighDailyGoal,
  isValidDailyGoal,
  isValidProfileWeight,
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

  describe('calculateSuggestedDailyGoalMl', () => {
    it('calculates a rounded suggested goal from profile data', () => {
      expect(
        calculateSuggestedDailyGoalMl({
          weightKg: 72,
          gender: 'male',
          activityLevel: 'moderate',
        })
      ).toBe(3100);
    });

    it('adds a higher adjustment for intense activity', () => {
      expect(
        calculateSuggestedDailyGoalMl({
          weightKg: 60,
          gender: 'female',
          activityLevel: 'intense',
        })
      ).toBe(2800);
    });
  });

  describe('isValidProfileWeight', () => {
    it('accepts realistic profile weights', () => {
      expect(isValidProfileWeight(20)).toBe(true);
      expect(isValidProfileWeight(72.5)).toBe(true);
      expect(isValidProfileWeight(300)).toBe(true);
    });

    it('rejects weights outside the supported range', () => {
      expect(isValidProfileWeight(19.9)).toBe(false);
      expect(isValidProfileWeight(300.1)).toBe(false);
    });
  });

  describe('isValidDailyGoal', () => {
    it('accepts daily goals inside the supported range', () => {
      expect(isValidDailyGoal(500)).toBe(true);
      expect(isValidDailyGoal(2500)).toBe(true);
      expect(isValidDailyGoal(8000)).toBe(true);
    });

    it('rejects daily goals outside the supported range', () => {
      expect(isValidDailyGoal(499)).toBe(false);
      expect(isValidDailyGoal(8001)).toBe(false);
    });
  });

  describe('isHighDailyGoal', () => {
    it('identifies goals above the common daily range', () => {
      expect(isHighDailyGoal(4000)).toBe(false);
      expect(isHighDailyGoal(4001)).toBe(true);
      expect(isHighDailyGoal(8000)).toBe(true);
      expect(isHighDailyGoal(8001)).toBe(false);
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
