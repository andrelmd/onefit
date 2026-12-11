import * as SQLite from 'expo-sqlite';

const DB_NAME = 'onefit.db';
const SCHEMA_VERSION = 1;

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

const STARTER_EXERCISES = [
  { name: 'Supino Reto', muscleGroup: 'Peito', equipment: 'Barra', notes: 'Descida controlada até o peito' },
  { name: 'Supino Inclinado com Halteres', muscleGroup: 'Peito', equipment: 'Halteres', notes: 'Banco em 30°' },
  { name: 'Puxada Frontal', muscleGroup: 'Costas', equipment: 'Polia', notes: 'Pegada aberta pronada' },
  { name: 'Remada Curvada', muscleGroup: 'Costas', equipment: 'Barra', notes: 'Tronco estável e escápulas ativas' },
  { name: 'Agachamento Livre', muscleGroup: 'Pernas', equipment: 'Barra', notes: 'Amplitude completa' },
  { name: 'Leg Press 45°', muscleGroup: 'Pernas', equipment: 'Máquina', notes: 'Não travar os joelhos' },
  { name: 'Desenvolvimento com Halteres', muscleGroup: 'Ombros', equipment: 'Halteres', notes: 'Core firme' },
  { name: 'Elevação Lateral', muscleGroup: 'Ombros', equipment: 'Halteres', notes: 'Subir até a linha dos ombros' },
  { name: 'Rosca Direta', muscleGroup: 'Bíceps', equipment: 'Barra W', notes: 'Cotovelos fixos' },
  { name: 'Tríceps Pulley', muscleGroup: 'Tríceps', equipment: 'Polia / Corda', notes: 'Extensão total no final' },
];

async function runMigrations(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.execAsync('PRAGMA journal_mode = WAL;');

  const versionRow = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version;'
  );
  const currentVersion = versionRow?.user_version ?? 0;

  if (currentVersion < 1) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS exercises (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        muscle_group TEXT NOT NULL,
        equipment TEXT NOT NULL DEFAULT '',
        notes TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS workouts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        accent_color TEXT NOT NULL DEFAULT '#00D285',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS workout_exercises (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        workout_id INTEGER NOT NULL,
        exercise_id INTEGER NOT NULL,
        position INTEGER NOT NULL DEFAULT 0,
        target_sets INTEGER NOT NULL DEFAULT 3,
        target_reps INTEGER NOT NULL DEFAULT 10,
        rest_seconds INTEGER NOT NULL DEFAULT 60,
        FOREIGN KEY (workout_id) REFERENCES workouts(id) ON DELETE CASCADE,
        FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS workout_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        workout_id INTEGER,
        workout_name_snapshot TEXT NOT NULL,
        started_at TEXT NOT NULL,
        finished_at TEXT NOT NULL,
        notes TEXT NOT NULL DEFAULT '',
        FOREIGN KEY (workout_id) REFERENCES workouts(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS set_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id INTEGER NOT NULL,
        exercise_id INTEGER NOT NULL,
        set_number INTEGER NOT NULL,
        weight_kg REAL NOT NULL DEFAULT 0,
        reps INTEGER NOT NULL DEFAULT 0,
        completed_at TEXT NOT NULL,
        FOREIGN KEY (session_id) REFERENCES workout_sessions(id) ON DELETE CASCADE,
        FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_workout_exercises_workout ON workout_exercises(workout_id);
      CREATE INDEX IF NOT EXISTS idx_set_logs_exercise ON set_logs(exercise_id);
      CREATE INDEX IF NOT EXISTS idx_set_logs_session ON set_logs(session_id);
    `);

    const countRow = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM exercises;'
    );
    if ((countRow?.count ?? 0) === 0) {
      const now = new Date().toISOString();
      for (const ex of STARTER_EXERCISES) {
        await db.runAsync(
          'INSERT INTO exercises (name, muscle_group, equipment, notes, created_at) VALUES (?, ?, ?, ?, ?);',
          [ex.name, ex.muscleGroup, ex.equipment, ex.notes, now]
        );
      }
    }

    await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION};`);
  }
}

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await runMigrations(db);
      return db;
    })();
  }
  return dbPromise;
}
