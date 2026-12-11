import type {
  ExerciseSessionSummary,
  ExerciseStats,
  LastExerciseSet,
} from '../types/models';

export interface RawExerciseSetRow {
  sessionId: number;
  workoutName: string;
  sessionDate: string;
  setNumber: number;
  weightKg: number;
  reps: number;
}

export function roundToOneDecimal(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 10) / 10;
}

/**
 * Computes comprehensive averages and session-by-session progression for an exercise.
 */
export function computeExerciseStats(rows: RawExerciseSetRow[]): ExerciseStats {
  if (rows.length === 0) {
    return {
      totalSets: 0,
      totalSessions: 0,
      avgWeightKg: 0,
      maxWeightKg: 0,
      avgReps: 0,
      avgSessionVolumeKg: 0,
      lastWeightAvgKg: null,
      historyBySession: [],
    };
  }

  let weightSum = 0;
  let repsSum = 0;
  let maxWeight = 0;

  const sessionMap = new Map<
    number,
    {
      sessionId: number;
      workoutName: string;
      date: string;
      sets: Array<{ setNumber: number; weightKg: number; reps: number }>;
    }
  >();

  for (const row of rows) {
    weightSum += row.weightKg;
    repsSum += row.reps;
    if (row.weightKg > maxWeight) {
      maxWeight = row.weightKg;
    }

    let bucket = sessionMap.get(row.sessionId);
    if (!bucket) {
      bucket = {
        sessionId: row.sessionId,
        workoutName: row.workoutName,
        date: row.sessionDate,
        sets: [],
      };
      sessionMap.set(row.sessionId, bucket);
    }

    bucket.sets.push({
      setNumber: row.setNumber,
      weightKg: row.weightKg,
      reps: row.reps,
    });
  }

  const historyBySession: ExerciseSessionSummary[] = Array.from(
    sessionMap.values()
  )
    .map((bucket) => {
      bucket.sets.sort((a, b) => a.setNumber - b.setNumber);
      const count = bucket.sets.length;
      const sessWeightSum = bucket.sets.reduce((acc, s) => acc + s.weightKg, 0);
      const sessRepsSum = bucket.sets.reduce((acc, s) => acc + s.reps, 0);
      const sessMaxWeight = bucket.sets.reduce(
        (acc, s) => (s.weightKg > acc ? s.weightKg : acc),
        0
      );
      const sessVolume = bucket.sets.reduce(
        (acc, s) => acc + s.weightKg * s.reps,
        0
      );

      return {
        sessionId: bucket.sessionId,
        workoutName: bucket.workoutName,
        date: bucket.date,
        avgWeightKg: roundToOneDecimal(sessWeightSum / count),
        maxWeightKg: roundToOneDecimal(sessMaxWeight),
        avgReps: roundToOneDecimal(sessRepsSum / count),
        totalVolumeKg: roundToOneDecimal(sessVolume),
        sets: bucket.sets,
      };
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.sessionId - a.sessionId));

  const totalSessions = historyBySession.length;
  const totalVolumeAcrossSessions = historyBySession.reduce(
    (acc, s) => acc + s.totalVolumeKg,
    0
  );

  return {
    totalSets: rows.length,
    totalSessions,
    avgWeightKg: roundToOneDecimal(weightSum / rows.length),
    maxWeightKg: roundToOneDecimal(maxWeight),
    avgReps: roundToOneDecimal(repsSum / rows.length),
    avgSessionVolumeKg: roundToOneDecimal(
      totalVolumeAcrossSessions / totalSessions
    ),
    lastWeightAvgKg: historyBySession[0]?.avgWeightKg ?? null,
    historyBySession,
  };
}

export interface ActiveSetDraft {
  id: string;
  setNumber: number;
  weightKg: string;
  reps: string;
  previousLabel: string;
  completed: boolean;
}

/**
 * Builds the initial set list for an exercise when starting a workout.
 * If the exercise has a previous completed session, pre-fills the exact
 * number of sets, weight (kg), and reps from that last session.
 * Otherwise falls back to the workout's targetSets and targetReps.
 */
export function buildInitialActiveSets(
  exerciseId: number,
  targetSets: number,
  targetReps: number,
  lastSessionSets: LastExerciseSet[]
): ActiveSetDraft[] {
  if (lastSessionSets.length > 0) {
    const sorted = [...lastSessionSets].sort(
      (a, b) => a.setNumber - b.setNumber
    );
    return sorted.map((s, idx) => ({
      id: `${exerciseId}-${idx + 1}`,
      setNumber: idx + 1,
      weightKg: s.weightKg > 0 ? String(s.weightKg) : '',
      reps: String(s.reps),
      previousLabel: `${s.weightKg} kg × ${s.reps}`,
      completed: false,
    }));
  }

  const count = Math.max(1, targetSets);
  return Array.from({ length: count }, (_, idx) => ({
    id: `${exerciseId}-${idx + 1}`,
    setNumber: idx + 1,
    weightKg: '',
    reps: String(Math.max(1, targetReps)),
    previousLabel: '—',
    completed: false,
  }));
}

export function formatKg(value: number): string {
  if (!Number.isFinite(value)) return '0 kg';
  const rounded = roundToOneDecimal(value);
  return Number.isInteger(rounded) ? `${rounded} kg` : `${rounded.toFixed(1)} kg`;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDateShort(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  });
}

export function formatDateTime(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
