import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildInitialActiveSets,
  computeExerciseStats,
  formatDuration,
  formatKg,
} from '../utils/stats.ts';
import { calculateRemainingFromEnd } from '../utils/timer.ts';

test('computeExerciseStats returns zeros when there is no history', () => {
  const stats = computeExerciseStats([]);
  assert.equal(stats.totalSets, 0);
  assert.equal(stats.totalSessions, 0);
  assert.equal(stats.avgWeightKg, 0);
  assert.equal(stats.maxWeightKg, 0);
  assert.equal(stats.avgReps, 0);
  assert.equal(stats.lastWeightAvgKg, null);
  assert.deepEqual(stats.historyBySession, []);
});

test('computeExerciseStats calculates averages, PR, and session progression', () => {
  const stats = computeExerciseStats([
    // Session 1: 30kg x 12, 35kg x 10, 40kg x 8 => avg kg = 35.0, avg reps = 10.0, vol = 360 + 350 + 320 = 1030
    {
      sessionId: 1,
      workoutName: 'Treino A',
      sessionDate: '2026-12-01T10:00:00.000Z',
      setNumber: 1,
      weightKg: 30,
      reps: 12,
    },
    {
      sessionId: 1,
      workoutName: 'Treino A',
      sessionDate: '2026-12-01T10:00:00.000Z',
      setNumber: 2,
      weightKg: 35,
      reps: 10,
    },
    {
      sessionId: 1,
      workoutName: 'Treino A',
      sessionDate: '2026-12-01T10:00:00.000Z',
      setNumber: 3,
      weightKg: 40,
      reps: 8,
    },
    // Session 2: 40kg x 10, 45kg x 10 => avg kg = 42.5, avg reps = 10.0, vol = 850
    {
      sessionId: 2,
      workoutName: 'Treino A',
      sessionDate: '2026-12-05T10:00:00.000Z',
      setNumber: 1,
      weightKg: 40,
      reps: 10,
    },
    {
      sessionId: 2,
      workoutName: 'Treino A',
      sessionDate: '2026-12-05T10:00:00.000Z',
      setNumber: 2,
      weightKg: 45,
      reps: 10,
    },
  ]);

  assert.equal(stats.totalSets, 5);
  assert.equal(stats.totalSessions, 2);
  assert.equal(stats.avgWeightKg, 38); // (30+35+40+40+45)/5 = 38
  assert.equal(stats.maxWeightKg, 45);
  assert.equal(stats.avgReps, 10);
  assert.equal(stats.avgSessionVolumeKg, 940); // (1030 + 850) / 2
  assert.equal(stats.lastWeightAvgKg, 42.5);
  assert.equal(stats.historyBySession[0].sessionId, 2);
  assert.equal(stats.historyBySession[1].sessionId, 1);
});

test('buildInitialActiveSets pre-fills sets, kg, and reps from the last completed session', () => {
  const drafts = buildInitialActiveSets(7, 3, 12, [
    { setNumber: 1, weightKg: 40, reps: 12 },
    { setNumber: 2, weightKg: 42.5, reps: 10 },
    { setNumber: 3, weightKg: 45, reps: 8 },
    { setNumber: 4, weightKg: 45, reps: 8 },
  ]);

  assert.equal(drafts.length, 4);
  assert.equal(drafts[0].weightKg, '40');
  assert.equal(drafts[0].reps, '12');
  assert.equal(drafts[0].previousLabel, '40 kg × 12');
  assert.equal(drafts[1].weightKg, '42.5');
  assert.equal(drafts[3].setNumber, 4);
  assert.equal(drafts[3].completed, false);
});

test('buildInitialActiveSets falls back to target sets and reps when there is no prior history', () => {
  const drafts = buildInitialActiveSets(9, 3, 15, []);
  assert.equal(drafts.length, 3);
  assert.equal(drafts[0].weightKg, '');
  assert.equal(drafts[0].reps, '15');
  assert.equal(drafts[0].previousLabel, '—');
});

test('calculateRemainingFromEnd tracks 60-second countdown accurately by timestamp', () => {
  const start = 1_000_000;
  const end = start + 60_000;

  const atStart = calculateRemainingFromEnd(end, start, 60);
  assert.equal(atStart.remainingSeconds, 60);
  assert.equal(atStart.progress, 1);
  assert.equal(atStart.isFinished, false);

  const halfway = calculateRemainingFromEnd(end, start + 30_000, 60);
  assert.equal(halfway.remainingSeconds, 30);
  assert.equal(halfway.progress, 0.5);
  assert.equal(halfway.isFinished, false);

  const finished = calculateRemainingFromEnd(end, end + 500, 60);
  assert.equal(finished.remainingSeconds, 0);
  assert.equal(finished.progress, 0);
  assert.equal(finished.isFinished, true);
});

test('formatDuration and formatKg format display values cleanly', () => {
  assert.equal(formatDuration(60), '01:00');
  assert.equal(formatDuration(9), '00:09');
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatKg(40), '40 kg');
  assert.equal(formatKg(42.56), '42.6 kg');
});
