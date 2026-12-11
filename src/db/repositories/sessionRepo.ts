import { getDatabase } from '../database';
import type {
  DashboardSummary,
  SessionDetail,
  SetLog,
  WorkoutSession,
} from '../../types/models';

export interface CompleteSessionInput {
  workoutId: number | null;
  workoutNameSnapshot: string;
  startedAt: string;
  finishedAt?: string;
  notes?: string;
  sets: Array<{
    exerciseId: number;
    setNumber: number;
    weightKg: number;
    reps: number;
    completedAt?: string;
  }>;
}

export async function saveCompletedSession(
  input: CompleteSessionInput
): Promise<number> {
  const db = await getDatabase();
  const finishedAt = input.finishedAt ?? new Date().toISOString();
  let sessionId = 0;

  await db.withTransactionAsync(async () => {
    const res = await db.runAsync(
      `INSERT INTO workout_sessions (workout_id, workout_name_snapshot, started_at, finished_at, notes)
       VALUES (?, ?, ?, ?, ?);`,
      [
        input.workoutId,
        input.workoutNameSnapshot,
        input.startedAt,
        finishedAt,
        (input.notes ?? '').trim(),
      ]
    );
    sessionId = res.lastInsertRowId;

    for (const s of input.sets) {
      await db.runAsync(
        `INSERT INTO set_logs (session_id, exercise_id, set_number, weight_kg, reps, completed_at)
         VALUES (?, ?, ?, ?, ?, ?);`,
        [
          sessionId,
          s.exerciseId,
          s.setNumber,
          Number.isFinite(s.weightKg) ? s.weightKg : 0,
          Math.max(0, Math.round(s.reps)),
          s.completedAt ?? finishedAt,
        ]
      );
    }
  });

  return sessionId;
}

export async function listSessions(limit = 50): Promise<WorkoutSession[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    id: number;
    workout_id: number | null;
    workout_name_snapshot: string;
    started_at: string;
    finished_at: string;
    notes: string;
    total_sets: number;
    total_volume_kg: number | null;
    exercise_count: number;
  }>(
    `SELECT
      ws.id,
      ws.workout_id,
      ws.workout_name_snapshot,
      ws.started_at,
      ws.finished_at,
      ws.notes,
      COUNT(sl.id) AS total_sets,
      COALESCE(SUM(sl.weight_kg * sl.reps), 0) AS total_volume_kg,
      COUNT(DISTINCT sl.exercise_id) AS exercise_count
    FROM workout_sessions ws
    LEFT JOIN set_logs sl ON sl.session_id = ws.id
    GROUP BY ws.id
    ORDER BY ws.finished_at DESC
    LIMIT ?;`,
    [limit]
  );

  return rows.map((r) => ({
    id: r.id,
    workoutId: r.workout_id,
    workoutNameSnapshot: r.workout_name_snapshot,
    startedAt: r.started_at,
    finishedAt: r.finished_at,
    notes: r.notes,
    totalSets: r.total_sets,
    totalVolumeKg: Math.round((r.total_volume_kg ?? 0) * 10) / 10,
    exerciseCount: r.exercise_count,
  }));
}

export async function getSessionDetail(
  sessionId: number
): Promise<SessionDetail | null> {
  const db = await getDatabase();
  const session = await db.getFirstAsync<{
    id: number;
    workout_id: number | null;
    workout_name_snapshot: string;
    started_at: string;
    finished_at: string;
    notes: string;
  }>('SELECT * FROM workout_sessions WHERE id = ?;', [sessionId]);

  if (!session) return null;

  const setRows = await db.getAllAsync<{
    id: number;
    session_id: number;
    exercise_id: number;
    exercise_name: string;
    muscle_group: string;
    set_number: number;
    weight_kg: number;
    reps: number;
    completed_at: string;
  }>(
    `SELECT
      sl.id,
      sl.session_id,
      sl.exercise_id,
      e.name AS exercise_name,
      e.muscle_group,
      sl.set_number,
      sl.weight_kg,
      sl.reps,
      sl.completed_at
    FROM set_logs sl
    INNER JOIN exercises e ON e.id = sl.exercise_id
    WHERE sl.session_id = ?
    ORDER BY sl.id ASC;`,
    [sessionId]
  );

  const sets: SetLog[] = setRows.map((r) => ({
    id: r.id,
    sessionId: r.session_id,
    exerciseId: r.exercise_id,
    exerciseName: r.exercise_name,
    muscleGroup: r.muscle_group,
    setNumber: r.set_number,
    weightKg: r.weight_kg,
    reps: r.reps,
    completedAt: r.completed_at,
  }));

  const totalVolumeKg =
    Math.round(sets.reduce((acc, s) => acc + s.weightKg * s.reps, 0) * 10) / 10;

  return {
    id: session.id,
    workoutId: session.workout_id,
    workoutNameSnapshot: session.workout_name_snapshot,
    startedAt: session.started_at,
    finishedAt: session.finished_at,
    notes: session.notes,
    totalSets: sets.length,
    totalVolumeKg,
    sets,
  };
}

export async function deleteSession(sessionId: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM workout_sessions WHERE id = ?;', [sessionId]);
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const db = await getDatabase();
  const sevenDaysAgo = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000
  ).toISOString();

  const allTimeRow = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) AS count FROM workout_sessions;'
  );

  const weeklyRow = await db.getFirstAsync<{
    workouts: number;
    sets: number;
    volume: number | null;
  }>(
    `SELECT
      COUNT(DISTINCT ws.id) AS workouts,
      COUNT(sl.id) AS sets,
      COALESCE(SUM(sl.weight_kg * sl.reps), 0) AS volume
    FROM workout_sessions ws
    LEFT JOIN set_logs sl ON sl.session_id = ws.id
    WHERE ws.finished_at >= ?;`,
    [sevenDaysAgo]
  );

  return {
    weeklyWorkouts: weeklyRow?.workouts ?? 0,
    totalWorkoutsAllTime: allTimeRow?.count ?? 0,
    weeklyVolumeKg: Math.round((weeklyRow?.volume ?? 0) * 10) / 10,
    weeklySets: weeklyRow?.sets ?? 0,
  };
}
