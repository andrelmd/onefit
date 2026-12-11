export interface RestTimerCalculation {
  remainingSeconds: number;
  progress: number; // 0 (empty) to 1 (full)
  isFinished: boolean;
}

/**
 * Computes exact remaining seconds and progress based on an absolute end timestamp.
 * Using timestamps prevents drift when the app is backgrounded.
 */
export function calculateRemainingFromEnd(
  endTimeMs: number,
  nowMs: number,
  totalSeconds: number
): RestTimerCalculation {
  const diffMs = endTimeMs - nowMs;
  if (diffMs <= 0) {
    return {
      remainingSeconds: 0,
      progress: 0,
      isFinished: true,
    };
  }

  const remainingSeconds = Math.ceil(diffMs / 1000);
  const safeTotal = Math.max(1, totalSeconds);
  const progress = Math.min(1, Math.max(0, diffMs / (safeTotal * 1000)));

  return {
    remainingSeconds,
    progress,
    isFinished: false,
  };
}

export function clampRestSeconds(seconds: number): number {
  return Math.max(5, Math.min(600, Math.round(seconds)));
}
