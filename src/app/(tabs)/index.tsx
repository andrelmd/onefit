import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GlassBackground } from '@/components/ui/GlassBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { OneUIHeader } from '@/components/ui/OneUIHeader';
import { StatPill } from '@/components/ui/StatPill';
import { listWorkouts } from '@/db/repositories/workoutRepo';
import {
  getDashboardSummary,
  listSessions,
} from '@/db/repositories/sessionRepo';
import { useRestTimer } from '@/hooks/useRestTimer';
import { COLORS, RADIUS, SPACING } from '@/theme/tokens';
import type {
  DashboardSummary,
  Workout,
  WorkoutSession,
} from '@/types/models';
import { formatDateTime, formatKg } from '@/utils/stats';

export default function HomeScreen() {
  const [summary, setSummary] = useState<DashboardSummary>({
    weeklyWorkouts: 0,
    totalWorkoutsAllTime: 0,
    weeklyVolumeKg: 0,
    weeklySets: 0,
  });
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [recentSessions, setRecentSessions] = useState<WorkoutSession[]>([]);
  const { startTimer } = useRestTimer();

  const loadDashboard = useCallback(async () => {
    const [sum, wList, sList] = await Promise.all([
      getDashboardSummary(),
      listWorkouts(),
      listSessions(3),
    ]);
    setSummary(sum);
    setWorkouts(wList);
    setRecentSessions(sList);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

  return (
    <GlassBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <OneUIHeader
            title="OneFit"
            subtitle="Seu Painel de Treino"
            rightSlot={
              <Pressable
                onPress={() => startTimer(60, 'Descanso rápido')}
                style={styles.quickTimerBtn}
              >
                <Ionicons name="timer-outline" size={18} color={COLORS.emerald} />
                <Text style={styles.quickTimerText}>1:00</Text>
              </Pressable>
            }
          />

          <View style={styles.section}>
            <GlassCard strong accentColor={COLORS.emerald}>
              <Text style={styles.cardEyebrow}>Últimos 7 dias</Text>
              <Text style={styles.heroNumber}>
                {summary.weeklyWorkouts}{' '}
                <Text style={styles.heroUnit}>
                  {summary.weeklyWorkouts === 1 ? 'treino' : 'treinos'}
                </Text>
              </Text>
              <View style={styles.statsRow}>
                <StatPill
                  label="Séries"
                  value={String(summary.weeklySets)}
                  accent={COLORS.blue}
                />
                <StatPill
                  label="Volume"
                  value={formatKg(summary.weeklyVolumeKg)}
                  accent={COLORS.emerald}
                />
                <StatPill
                  label="Total geral"
                  value={String(summary.totalWorkoutsAllTime)}
                  accent={COLORS.orange}
                />
              </View>
            </GlassCard>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Iniciar Treino</Text>
              <Pressable onPress={() => router.push('/workout/editor')}>
                <Text style={styles.sectionLink}>+ Novo treino</Text>
              </Pressable>
            </View>

            {workouts.length === 0 ? (
              <GlassCard>
                <Text style={styles.emptyTitle}>Pronto para começar?</Text>
                <Text style={styles.emptyDesc}>
                  Crie seu primeiro treino combinando exercícios, séries e
                  repetições alvo.
                </Text>
                <GlassButton
                  label="Criar Treino"
                  icon="add-circle-outline"
                  onPress={() => router.push('/workout/editor')}
                  style={{ marginTop: 14 }}
                />
              </GlassCard>
            ) : (
              workouts.slice(0, 4).map((workout) => (
                <Pressable
                  key={workout.id}
                  onPress={() => router.push(`/workout/${workout.id}`)}
                  style={{ marginBottom: 10 }}
                >
                  <GlassCard
                    accentColor={workout.accentColor}
                    contentStyle={styles.workoutCardRow}
                  >
                    <View
                      style={[
                        styles.colorDot,
                        { backgroundColor: workout.accentColor || COLORS.emerald },
                      ]}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.workoutName}>{workout.name}</Text>
                      <Text style={styles.workoutMeta}>
                        {workout.exerciseCount ?? 0} exercícios ·{' '}
                        {workout.totalSets ?? 0} séries
                      </Text>
                    </View>
                    <View style={styles.playPill}>
                      <Ionicons name="play" size={16} color="#041A11" />
                    </View>
                  </GlassCard>
                </Pressable>
              ))
            )}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Últimos Registros</Text>
              <Pressable onPress={() => router.push('/(tabs)/history')}>
                <Text style={styles.sectionLink}>Ver todos</Text>
              </Pressable>
            </View>

            {recentSessions.length === 0 ? (
              <GlassCard>
                <Text style={styles.emptyDesc}>
                  Nenhum treino finalizado ainda. Suas sessões e médias de carga
                  aparecerão aqui.
                </Text>
              </GlassCard>
            ) : (
              recentSessions.map((sess) => (
                <GlassCard
                  key={sess.id}
                  style={{ marginBottom: 10 }}
                  contentStyle={styles.sessionRow}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sessionTitle}>
                      {sess.workoutNameSnapshot}
                    </Text>
                    <Text style={styles.sessionDate}>
                      {formatDateTime(sess.finishedAt)}
                    </Text>
                  </View>
                  <View style={styles.sessionRight}>
                    <Text style={styles.sessionVol}>
                      {formatKg(sess.totalVolumeKg ?? 0)}
                    </Text>
                    <Text style={styles.sessionSets}>
                      {sess.totalSets ?? 0} séries
                    </Text>
                  </View>
                </GlassCard>
              ))
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  quickTimerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.emeraldSoft,
    borderWidth: 1,
    borderColor: 'rgba(0, 210, 133, 0.35)',
  },
  quickTimerText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.emerald,
  },
  section: {
    paddingHorizontal: SPACING.lg,
    marginBottom: 20,
  },
  cardEyebrow: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.emerald,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  heroNumber: {
    fontSize: 38,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 4,
    marginBottom: 14,
    letterSpacing: -0.8,
  },
  heroUnit: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  sectionLink: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.blue,
  },
  workoutCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  colorDot: {
    width: 10,
    height: 36,
    borderRadius: 5,
    marginRight: 12,
  },
  workoutName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  workoutMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  playPill: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.emerald,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  emptyDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  sessionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  sessionDate: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 3,
  },
  sessionRight: {
    alignItems: 'flex-end',
  },
  sessionVol: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.emerald,
  },
  sessionSets: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
