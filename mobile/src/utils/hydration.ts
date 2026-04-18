import {
  HydrationActivityLevel,
  HydrationProfileGender,
} from '../types/hydration';

export const MIN_PROFILE_WEIGHT_KG = 20;
export const MAX_PROFILE_WEIGHT_KG = 300;
export const MIN_DAILY_GOAL_ML = 500;
export const HIGH_DAILY_GOAL_WARNING_ML = 4000;
export const MAX_DAILY_GOAL_ML = 8000;

export function parseWaterIntake(input: string): number | null {
  const normalized = input.replace(',', '.').trim();

  if (!normalized) {
    return null;
  }

  if (!/^\d+(\.\d+)?$/.test(normalized)) {
    return null;
  }

  const parsed = Number(normalized);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
}

export function roundWaterIntake(value: number): number {
  return Math.round(value);
}

export function isValidProfileWeight(weightKg: number): boolean {
  return weightKg >= MIN_PROFILE_WEIGHT_KG && weightKg <= MAX_PROFILE_WEIGHT_KG;
}

export function isValidDailyGoal(goalMl: number): boolean {
  return goalMl >= MIN_DAILY_GOAL_ML && goalMl <= MAX_DAILY_GOAL_ML;
}

export function isHighDailyGoal(goalMl: number): boolean {
  return goalMl > HIGH_DAILY_GOAL_WARNING_ML && goalMl <= MAX_DAILY_GOAL_ML;
}

export function calculateSuggestedDailyGoalMl({
  weightKg,
  gender,
  activityLevel,
}: {
  weightKg: number;
  gender: HydrationProfileGender;
  activityLevel: HydrationActivityLevel;
}): number {
  const baselineByWeight = weightKg * 35;
  const genderAdjustment =
    gender === 'male' ? 250 : gender === 'female' ? 0 : 125;
  const activityAdjustmentByLevel: Record<HydrationActivityLevel, number> = {
    light: 0,
    moderate: 350,
    intense: 700,
  };

  const suggestedGoal =
    baselineByWeight +
    genderAdjustment +
    activityAdjustmentByLevel[activityLevel];

  return Math.round(suggestedGoal / 50) * 50;
}

export function calculateProgressPercentage(
  consumedMl: number,
  dailyGoalMl: number
): number {
  if (dailyGoalMl <= 0) {
    return 0;
  }

  return (consumedMl / dailyGoalMl) * 100;
}

export function getClampedProgress(progressPercentage: number): number {
  return Math.max(0, Math.min(progressPercentage, 100));
}

export function getRemainingMl(
  consumedMl: number,
  dailyGoalMl: number
): number {
  return Math.max(dailyGoalMl - consumedMl, 0);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}
