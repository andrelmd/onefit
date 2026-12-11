import { getDatabase } from '../database';
import type {
  Exercise,
  ExerciseInput,
  ExerciseStats,
  LastExerciseSet,
} from '../../types/models';
import { computeExerciseStats, type RawExerciseSetRow } from '../../utils/stats';

interface ExerciseRow {
  id: number;
  name: string;
  muscle_group: string;
  equipment: string;
  notes: string;
  created_at: string;
}

function mapExercise(row: ExerciseRow): Exercise {
  return {
    id: row.id,
    name: row.name,
    muscleGroup: row.muscle_group,
    equipment: row.equipment,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

export async function listExercises(search?: string, muscleGroup?: string): Promise<Exercise[]> {
  const db = await getDatabase();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (search && search.trim().length > 0) {
    conditions.push('(LOWER(name) LIKE ? OR LOWER(equipment) LIKE ?)');
    const q = `%${search.trim().toLowerCase()}%`;
    params.push(q, q);
  }

  if (muscleGroup && muscleGroup !== 'Todos') {
    conditions.push('muscle_group = ?');
    params.push(muscleGroup);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = await db.getAllAsync<ExerciseRow>(
    `SELECT * FROM exercises ${where} ORDER BY name COLLATE NOCASE ASC;`,
    params
  );

  return rows.map(mapExercise);
}

export async function getExerciseById(id: number): Promise<Exercise | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<ExerciseRow>(
    'SELECT * FROM exercises WHERE id = ?;',
    [id]
  );
  return row ? mapExercise(row) : null;
}

export async function createExercise(input: ExerciseInput): Promise<number> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const result = await db.runAsync(
    'INSERT INTO exercises (name, muscle_group, equipment, notes, created_at) VALUES (?, ?, ?, ?, ?);',
    [
      input.name.trim(),
      input.muscleGroup.trim(),
      (input.equipment ?? '').trim(),
      (input.notes ?? '').trim(),
      now,
    ]
  );
  return result.lastInsertRowId;
}

export async function updateExercise(id: number, input: ExerciseInput): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE exercises SET name = ?, muscle_group = ?, equipment = ?, notes = ? WHERE id = ?;',
    [
      input.name.trim(),
      input.muscleGroup.trim(),
      (input.equipment ?? '').trim(),
      (input.notes ?? '').trim(),
      id,
    ]
  );
}

export async function deleteExercise(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM exercises WHERE id = ?;', [id]);
}

export async function getExerciseStats(exerciseId: number): Promise<ExerciseStats> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    session_id: number;
    workout_name_snapshot: string;
    finished_at: string;
    set_number: number;
    weight_kg: number;
    reps: number;
  }>(
    `SELECT
      sl.session_id,
      ws.workout_name_snapshot,
      ws.finished_at,
      sl.set_number,
      sl.weight_kg,
      sl.reps
    FROM set_logs sl
    INNER JOIN workout_sessions ws ON ws.id = sl.session_id
    WHERE sl.exercise_id = ?
    ORDER BY ws.finished_at DESC, sl.set_number ASC;`,
    [exerciseId]
  );

  const normalized: RawExerciseSetRow[] = rows.map((r) => ({
    sessionId: r.session_id,
    workoutName: r.workout_name_snapshot,
    sessionDate: r.finished_at,
    setNumber: r.set_number,
    weightKg: r.weight_kg,
    reps: r.reps,
  }));

  return computeExerciseStats(normalized);
}

/**
 * Fetches the sets (setNumber, weightKg, reps) from the most recent completed
 * session for a given exercise, used to pre-fill active workouts.
 */
export async function getLastSessionSetsForExercise(
  exerciseId: number
): Promise<LastExerciseSet[]> {
  const db = await getDatabase();
  const latestSession = await db.getFirstAsync<{ session_id: number }>(
    `SELECT sl.session_id
     FROM set_logs sl
     INNER JOIN workout_sessions ws ON ws.id = sl.session_id
     WHERE sl.exercise_id = ?
     ORDER BY ws.finished_at DESC, ws.id DESC
     LIMIT 1;`,
    [exerciseId]
  );

  if (!latestSession) {
    return [];
  }

  const rows = await db.getAllAsync<{
    set_number: number;
    weight_kg: number;
    reps: number;
  }>(
    `SELECT set_number, weight_kg, reps
     FROM set_logs
     WHERE session_id = ? AND exercise_id = ?
     ORDER BY set_number ASC;`,
    [latestSession.session_id, exerciseId]
  );

  return rows.map((r) => ({
    setNumber: r.set_number,
    weightKg: r.weight_kg,
    reps: r.reps,
  }));
}

/**
 * Fetches average weight (kg) and session count for all exercises that have history,
 * useful for quick badges in the exercise list.
 */
export async function getExerciseAverageWeightMap(): Promise<
  Record<number, { avgWeightKg: number; maxWeightKg: number; totalSets: number }>
> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    exercise_id: number;
    avg_weight: number;
    max_weight: number;
    total_sets: number;
  }>(
    `SELECT
      exercise_id,
      AVG(weight_kg) AS avg_weight,
      MAX(weight_kg) AS max_weight,
      COUNT(*) AS total_sets
     FROM set_logs
     GROUP BY exercise_id;`
  );

  const map: Record<
    number,
    { avgWeightKg: number; maxWeightKg: number; totalSets: number }
  > = {};
  for (const r of rows) {
    map[r.exercise_id] = {
      avgWeightKg: Math.round(r.avg_weight * 10) / 10,
      maxWeightKg: Math.round(r.max_weight * 10) / 10,
      totalSets: r.total_sets,
    };
  }
  return map;
}
