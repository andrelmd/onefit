import React, { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GlassBackground } from '@/components/ui/GlassBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatPill } from '@/components/ui/StatPill';
import { ExerciseProgressChart } from '@/components/workout/ExerciseProgressChart';
import {
  getExerciseById,
  getExerciseStats,
} from '@/db/repositories/exerciseRepo';
import { COLORS, RADIUS, SPACING } from '@/theme/tokens';
import type { Exercise, ExerciseStats } from '@/types/models';
import { formatDateTime, formatKg } from '@/utils/stats';

export default function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exerciseId = Number(id);

  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [stats, setStats] = useState<ExerciseStats | null>(null);

  const loadData = useCallback(async () => {
    if (!Number.isFinite(exerciseId)) return;
    const [ex, st] = await Promise.all([
      getExerciseById(exerciseId),
      getExerciseStats(exerciseId),
    ]);
    setExercise(ex);
    setStats(st);
  }, [exerciseId]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  return (
    <GlassBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={styles.subtitle}>
              {exercise?.muscleGroup ?? 'Exercício'}
              {exercise?.equipment ? ` · ${exercise.equipment}` : ''}
            </Text>
            <Text style={styles.title} numberOfLines={1}>
              {exercise?.name ?? 'Carregando...'}
            </Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {exercise?.notes ? (
            <GlassCard style={styles.section}>
              <Text style={styles.notesLabel}>Observações</Text>
              <Text style={styles.notesText}>{exercise.notes}</Text>
            </GlassCard>
          ) : null}

          <View style={styles.statsGrid}>
            <StatPill
              label="Média de carga"
              value={stats && stats.totalSets > 0 ? formatKg(stats.avgWeightKg) : '—'}
              accent={COLORS.emerald}
            />
            <StatPill
              label="Carga máx. (PR)"
              value={stats && stats.totalSets > 0 ? formatKg(stats.maxWeightKg) : '—'}
              accent={COLORS.orange}
            />
          </View>
          <View style={[styles.statsGrid, { marginTop: 10 }]}>
            <StatPill
              label="Média de reps"
              value={stats && stats.totalSets > 0 ? `${stats.avgReps}` : '—'}
              accent={COLORS.blue}
            />
            <StatPill
              label="Volume médio/dia"
              value={
                stats && stats.totalSessions > 0
                  ? formatKg(stats.avgSessionVolumeKg)
                  : '—'
              }
              accent={COLORS.purple}
            />
          </View>

          <GlassCard style={styles.section}>
            <ExerciseProgressChart sessions={stats?.historyBySession ?? []} />
          </GlassCard>

          <Text style={styles.sectionTitle}>
            Histórico por Sessão ({stats?.totalSessions ?? 0})
          </Text>

          {!stats || stats.historyBySession.length === 0 ? (
            <GlassCard>
              <Text style={styles.emptyText}>
                Nenhuma série concluída para este exercício ainda. Adicione-o a um
                treino e registre suas cargas!
              </Text>
            </GlassCard>
          ) : (
            stats.historyBySession.map((session) => (
              <GlassCard key={session.sessionId} style={styles.historyCard}>
                <View style={styles.historyHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.historyWorkout}>
                      {session.workoutName}
                    </Text>
                    <Text style={styles.historyDate}>
                      {formatDateTime(session.date)}
                    </Text>
                  </View>
                  <View style={styles.sessionAvgBadge}>
                    <Text style={styles.sessionAvgText}>
                      Média {formatKg(session.avgWeightKg)}
                    </Text>
                  </View>
                </View>

                <View style={styles.setsWrap}>
                  {session.sets.map((s, idx) => (
                    <View
                      key={`${session.sessionId}-${s.setNumber}-${idx}`}
                      style={styles.setChip}
                    >
                      <Text style={styles.setChipIndex}>S{s.setNumber}</Text>
                      <Text style={styles.setChipValue}>
                        {formatKg(s.weightKg)} × {s.reps}
                      </Text>
                    </View>
                  ))}
                </View>
              </GlassCard>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: 10,
    paddingBottom: 14,
    gap: 12,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.glassFillStrong,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  headerText: {
    flex: 1,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.emerald,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.4,
  },
  content: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 42,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  section: {
    marginTop: 14,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  notesText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 22,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
    textAlign: 'center',
  },
  historyCard: {
    marginBottom: 12,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  historyWorkout: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  historyDate: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  sessionAvgBadge: {
    backgroundColor: COLORS.emeraldSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  sessionAvgText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.emerald,
  },
  setsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  setChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.glassFillStrong,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  setChipIndex: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.blue,
  },
  setChipValue: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
});
