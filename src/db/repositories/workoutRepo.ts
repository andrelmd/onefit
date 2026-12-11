import { getDatabase } from '../database';
import type {
  Workout,
  WorkoutExercise,
  WorkoutInput,
  WorkoutWithExercises,
} from '../../types/models';

interface WorkoutListRow {
  id: number;
  name: string;
  description: string;
  accent_color: string;
  created_at: string;
  updated_at: string;
  exercise_count: number;
  total_sets: number | null;
}

interface WorkoutExerciseRow {
  id: number;
  workout_id: number;
  exercise_id: number;
  position: number;
  target_sets: number;
  target_reps: number;
  rest_seconds: number;
  exercise_name: string;
  muscle_group: string;
  equipment: string;
}

export async function listWorkouts(): Promise<Workout[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<WorkoutListRow>(
    `SELECT
      w.id,
      w.name,
      w.description,
      w.accent_color,
      w.created_at,
      w.updated_at,
      COUNT(we.id) AS exercise_count,
      COALESCE(SUM(we.target_sets), 0) AS total_sets
    FROM workouts w
    LEFT JOIN workout_exercises we ON we.workout_id = w.id
    GROUP BY w.id
    ORDER BY w.updated_at DESC;`
  );

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    accentColor: r.accent_color,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    exerciseCount: r.exercise_count,
    totalSets: r.total_sets ?? 0,
  }));
}

export async function getWorkoutWithExercises(
  workoutId: number
): Promise<WorkoutWithExercises | null> {
  const db = await getDatabase();
  const workoutRow = await db.getFirstAsync<{
    id: number;
    name: string;
    description: string;
    accent_color: string;
    created_at: string;
    updated_at: string;
  }>('SELECT * FROM workouts WHERE id = ?;', [workoutId]);

  if (!workoutRow) return null;

  const exerciseRows = await db.getAllAsync<WorkoutExerciseRow>(
    `SELECT
      we.id,
      we.workout_id,
      we.exercise_id,
      we.position,
      we.target_sets,
      we.target_reps,
      we.rest_seconds,
      e.name AS exercise_name,
      e.muscle_group,
      e.equipment
    FROM workout_exercises we
    INNER JOIN exercises e ON e.id = we.exercise_id
    WHERE we.workout_id = ?
    ORDER BY we.position ASC, we.id ASC;`,
    [workoutId]
  );

  const exercises: WorkoutExercise[] = exerciseRows.map((r) => ({
    id: r.id,
    workoutId: r.workout_id,
    exerciseId: r.exercise_id,
    position: r.position,
    targetSets: r.target_sets,
    targetReps: r.target_reps,
    restSeconds: r.rest_seconds,
    exerciseName: r.exercise_name,
    muscleGroup: r.muscle_group,
    equipment: r.equipment,
  }));

  return {
    id: workoutRow.id,
    name: workoutRow.name,
    description: workoutRow.description,
    accentColor: workoutRow.accent_color,
    createdAt: workoutRow.created_at,
    updatedAt: workoutRow.updated_at,
    exerciseCount: exercises.length,
    totalSets: exercises.reduce((sum, item) => sum + item.targetSets, 0),
    exercises,
  };
}

export async function createWorkout(input: WorkoutInput): Promise<number> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  let createdId = 0;

  await db.withTransactionAsync(async () => {
    const res = await db.runAsync(
      'INSERT INTO workouts (name, description, accent_color, created_at, updated_at) VALUES (?, ?, ?, ?, ?);',
      [
        input.name.trim(),
        (input.description ?? '').trim(),
        input.accentColor ?? '#00D285',
        now,
        now,
      ]
    );
    createdId = res.lastInsertRowId;

    for (let i = 0; i < input.exercises.length; i++) {
      const item = input.exercises[i];
      await db.runAsync(
        `INSERT INTO workout_exercises (workout_id, exercise_id, position, target_sets, target_reps, rest_seconds)
         VALUES (?, ?, ?, ?, ?, ?);`,
        [
          createdId,
          item.exerciseId,
          i,
          Math.max(1, item.targetSets),
          Math.max(1, item.targetReps),
          Math.max(10, item.restSeconds || 60),
        ]
      );
    }
  });

  return createdId;
}

export async function updateWorkout(
  workoutId: number,
  input: WorkoutInput
): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE workouts SET name = ?, description = ?, accent_color = ?, updated_at = ? WHERE id = ?;',
      [
        input.name.trim(),
        (input.description ?? '').trim(),
        input.accentColor ?? '#00D285',
        now,
        workoutId,
      ]
    );

    await db.runAsync('DELETE FROM workout_exercises WHERE workout_id = ?;', [
      workoutId,
    ]);

    for (let i = 0; i < input.exercises.length; i++) {
      const item = input.exercises[i];
      await db.runAsync(
        `INSERT INTO workout_exercises (workout_id, exercise_id, position, target_sets, target_reps, rest_seconds)
         VALUES (?, ?, ?, ?, ?, ?);`,
        [
          workoutId,
          item.exerciseId,
          i,
          Math.max(1, item.targetSets),
          Math.max(1, item.targetReps),
          Math.max(10, item.restSeconds || 60),
        ]
      );
    }
  });
}

export async function deleteWorkout(workoutId: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM workouts WHERE id = ?;', [workoutId]);
}
