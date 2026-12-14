export type SpeedUnit = "wpm" | "cpm" | "wps" | "cps" | "wph";

export function normalizeZero(value: number): number {
  return Object.is(value, -0) || Math.abs(value) < 1e-12 ? 0 : value;
}

export function roundTo1(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return normalizeZero(Math.round(value * 10) / 10);
}

export function roundTo2(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return normalizeZero(Math.round(value * 100) / 100);
}

export function mean(values: number[]): number {
  if (values.length === 0) return 0;
  let sum = 0;
  for (const val of values) {
    sum += val;
  }
  return sum / values.length;
}

export function stdDev(values: number[]): number {
  if (values.length === 0) return 0;
  const avg = mean(values);
  let varianceSum = 0;
  for (const val of values) {
    const diff = val - avg;
    varianceSum += diff * diff;
  }
  return Math.sqrt(varianceSum / values.length);
}

/**
 * Monkeytype's kogasa consistency mapping:
 * maps coefficient of variation (stdDev / mean) smoothly onto [0, 100].
 */
export function kogasa(cov: number): number {
  if (!Number.isFinite(cov) || cov < 0) return 0;
  const x = cov;
  const raw = 100 * (1 - Math.tanh(x + (x ** 3) / 3 + (x ** 5) / 5));
  return Math.max(0, Math.min(100, raw));
}

export function calculateWpm(charCount: number, durationSeconds: number): number {
  if (!Number.isFinite(charCount) || !Number.isFinite(durationSeconds)) return 0;
  if (charCount <= 0 || durationSeconds <= 0) return 0;
  return roundTo2(charCount / 5 / (durationSeconds / 60));
}

export function convertSpeedUnit(wpm: number, unit: SpeedUnit): number {
  if (!Number.isFinite(wpm) || wpm <= 0) return 0;
  switch (unit) {
    case "wpm":
      return roundTo2(wpm);
    case "cpm":
      return roundTo2(wpm * 5);
    case "wps":
      return roundTo2(wpm / 60);
    case "cps":
      return roundTo2((wpm * 5) / 60);
    case "wph":
      return roundTo2(wpm * 60);
  }
}
