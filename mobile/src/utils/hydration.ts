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
