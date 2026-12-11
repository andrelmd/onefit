export const MUSCLE_GROUPS = [
  'Peito',
  'Costas',
  'Pernas',
  'Ombros',
  'Bíceps',
  'Tríceps',
  'Core',
  'Cardio',
  'Corpo Inteiro',
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export interface Exercise {
  id: number;
  name: string;
  muscleGroup: string;
  equipment: string;
  notes: string;
  createdAt: string;
}

export interface ExerciseInput {
  name: string;
  muscleGroup: string;
  equipment?: string;
  notes?: string;
}

export interface Workout {
  id: number;
  name: string;
  description: string;
  accentColor: string;
  createdAt: string;
  updatedAt: string;
  exerciseCount?: number;
  totalSets?: number;
}

export interface WorkoutExercise {
  id: number;
  workoutId: number;
  exerciseId: number;
  position: number;
  targetSets: number;
  targetReps: number;
  restSeconds: number;
  exerciseName: string;
  muscleGroup: string;
  equipment: string;
}

export interface WorkoutWithExercises extends Workout {
  exercises: WorkoutExercise[];
}

export interface WorkoutExerciseInput {
  exerciseId: number;
  targetSets: number;
  targetReps: number;
  restSeconds: number;
}

export interface WorkoutInput {
  name: string;
  description?: string;
  accentColor?: string;
  exercises: WorkoutExerciseInput[];
}

export interface WorkoutSession {
  id: number;
  workoutId: number | null;
  workoutNameSnapshot: string;
  startedAt: string;
  finishedAt: string;
  notes: string;
  totalSets?: number;
  totalVolumeKg?: number;
  exerciseCount?: number;
}

export interface SetLog {
  id: number;
  sessionId: number;
  exerciseId: number;
  exerciseName?: string;
  muscleGroup?: string;
  setNumber: number;
  weightKg: number;
  reps: number;
  completedAt: string;
}

export interface SessionDetail extends WorkoutSession {
  sets: SetLog[];
}

export interface ExerciseSessionSummary {
  sessionId: number;
  workoutName: string;
  date: string;
  avgWeightKg: number;
  maxWeightKg: number;
  avgReps: number;
  totalVolumeKg: number;
  sets: Array<{
    setNumber: number;
    weightKg: number;
    reps: number;
  }>;
}

export interface ExerciseStats {
  totalSets: number;
  totalSessions: number;
  avgWeightKg: number;
  maxWeightKg: number;
  avgReps: number;
  avgSessionVolumeKg: number;
  lastWeightAvgKg: number | null;
  historyBySession: ExerciseSessionSummary[];
}

export interface LastExerciseSet {
  setNumber: number;
  weightKg: number;
  reps: number;
}

export interface DashboardSummary {
  weeklyWorkouts: number;
  totalWorkoutsAllTime: number;
  weeklyVolumeKg: number;
  weeklySets: number;
}
