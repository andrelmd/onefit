import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { GlassBackground } from '@/components/ui/GlassBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { RestTimerBar } from '@/components/workout/RestTimerBar';
import { getLastSessionSetsForExercise } from '@/db/repositories/exerciseRepo';
import { getWorkoutWithExercises } from '@/db/repositories/workoutRepo';
import { saveCompletedSession } from '@/db/repositories/sessionRepo';
import { useRestTimer } from '@/hooks/useRestTimer';
import { COLORS, RADIUS, SPACING } from '@/theme/tokens';
import type { WorkoutWithExercises } from '@/types/models';
import {
  buildInitialActiveSets,
  type ActiveSetDraft,
} from '@/utils/stats';

interface ActiveExerciseBlock {
  workoutExerciseId: number;
  exerciseId: number;
  exerciseName: string;
  muscleGroup: string;
  restSeconds: number;
  sets: ActiveSetDraft[];
}

function parseWeight(raw: string): number {
  const normalized = raw.replace(',', '.').trim();
  const num = Number(normalized);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

export default function ActiveWorkoutScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const workoutId = Number(id);

  const [workout, setWorkout] = useState<WorkoutWithExercises | null>(null);
  const [blocks, setBlocks] = useState<ActiveExerciseBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const startedAtRef = useRef<string>(new Date().toISOString());
  const { startTimer, stopTimer } = useRestTimer();

  useEffect(() => {
    let mounted = true;

    (async () => {
      if (!Number.isFinite(workoutId)) return;
      const loaded = await getWorkoutWithExercises(workoutId);
      if (!loaded || !mounted) {
        setLoading(false);
        return;
      }

      // Fetch the last completed session sets for each exercise to pre-fill sets, kg & reps
      const builtBlocks: ActiveExerciseBlock[] = await Promise.all(
        loaded.exercises.map(async (ex) => {
          const lastSets = await getLastSessionSetsForExercise(ex.exerciseId);
          return {
            workoutExerciseId: ex.id,
            exerciseId: ex.exerciseId,
            exerciseName: ex.exerciseName,
            muscleGroup: ex.muscleGroup,
            restSeconds: ex.restSeconds || 60,
            sets: buildInitialActiveSets(
              ex.exerciseId,
              ex.targetSets,
              ex.targetReps,
              lastSets
            ),
          };
        })
      );

      if (mounted) {
        setWorkout(loaded);
        setBlocks(builtBlocks);
        setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [workoutId]);

  const updateSetField = (
    exerciseIdx: number,
    setId: string,
    field: 'weightKg' | 'reps',
    value: string
  ) => {
    const cleaned =
      field === 'weightKg'
        ? value.replace(/[^0-9.,]/g, '')
        : value.replace(/[^0-9]/g, '');

    setBlocks((prev) =>
      prev.map((block, idx) =>
        idx !== exerciseIdx
          ? block
          : {
              ...block,
              sets: block.sets.map((s) =>
                s.id === setId ? { ...s, [field]: cleaned } : s
              ),
            }
      )
    );
  };

  const toggleSetCompleted = (exerciseIdx: number, setId: string) => {
    const targetBlock = blocks[exerciseIdx];
    const targetSet = targetBlock?.sets.find((s) => s.id === setId);
    if (!targetBlock || !targetSet) return;

    const nextCompleted = !targetSet.completed;

    setBlocks((prev) =>
      prev.map((block, idx) =>
        idx !== exerciseIdx
          ? block
          : {
              ...block,
              sets: block.sets.map((s) =>
                s.id === setId ? { ...s, completed: nextCompleted } : s
              ),
            }
      )
    );

    if (nextCompleted) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      // Start rest timer (default 60s) and schedule local notification
      startTimer(targetBlock.restSeconds || 60, targetBlock.exerciseName);
    }
  };

  const addSet = (exerciseIdx: number) => {
    setBlocks((prev) =>
      prev.map((block, idx) => {
        if (idx !== exerciseIdx) return block;
        const last = block.sets[block.sets.length - 1];
        const nextNum = block.sets.length + 1;
        return {
          ...block,
          sets: [
            ...block.sets,
            {
              id: `${block.exerciseId}-${Date.now()}-${nextNum}`,
              setNumber: nextNum,
              weightKg: last?.weightKg ?? '',
              reps: last?.reps ?? '10',
              previousLabel: '—',
              completed: false,
            },
          ],
        };
      })
    );
  };

  const removeLastSet = (exerciseIdx: number) => {
    setBlocks((prev) =>
      prev.map((block, idx) => {
        if (idx !== exerciseIdx || block.sets.length <= 1) return block;
        return {
          ...block,
          sets: block.sets.slice(0, -1),
        };
      })
    );
  };

  const totalCompletedSets = blocks.reduce(
    (sum, b) => sum + b.sets.filter((s) => s.completed).length,
    0
  );

  const handleFinishWorkout = () => {
    if (!workout) return;

    if (totalCompletedSets === 0) {
      Alert.alert(
        'Nenhuma série marcada',
        'Marque pelo menos uma série concluída (✓) antes de finalizar o treino.'
      );
      return;
    }

    Alert.alert(
      'Finalizar treino',
      `Salvar ${totalCompletedSets} séries concluídas no seu histórico?`,
      [
        { text: 'Continuar treinando', style: 'cancel' },
        {
          text: 'Finalizar e Salvar',
          onPress: async () => {
            setSaving(true);
            try {
              const completedSetsPayload: Array<{
                exerciseId: number;
                setNumber: number;
                weightKg: number;
                reps: number;
              }> = [];

              for (const block of blocks) {
                let setCounter = 1;
                for (const s of block.sets) {
                  if (!s.completed) continue;
                  completedSetsPayload.push({
                    exerciseId: block.exerciseId,
                    setNumber: setCounter++,
                    weightKg: parseWeight(s.weightKg),
                    reps: Math.max(0, Number(s.reps) || 0),
                  });
                }
              }

              await saveCompletedSession({
                workoutId: workout.id,
                workoutNameSnapshot: workout.name,
                startedAt: startedAtRef.current,
                sets: completedSetsPayload,
              });

              stopTimer();
              Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Success
              ).catch(() => {});
              router.replace('/(tabs)/history');
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  };

  const handleExit = () => {
    if (totalCompletedSets > 0) {
      Alert.alert(
        'Sair do treino?',
        'As séries marcadas ainda não foram salvas. Deseja descartar?',
        [
          { text: 'Voltar ao treino', style: 'cancel' },
          {
            text: 'Descartar',
            style: 'destructive',
            onPress: () => {
              stopTimer();
              router.back();
            },
          },
        ]
      );
    } else {
      stopTimer();
      router.back();
    }
  };

  return (
    <GlassBackground>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <Pressable onPress={handleExit} style={styles.backBtn}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </Pressable>
          <View style={styles.titleBlock}>
            <Text style={styles.subtitle}>Treino em andamento</Text>
            <Text style={styles.title} numberOfLines={1}>
              {workout?.name ?? 'Carregando...'}
            </Text>
          </View>
          <Pressable
            onPress={() => startTimer(60, 'Descanso manual')}
            style={styles.timerQuickBtn}
          >
            <Ionicons name="timer-outline" size={18} color={COLORS.emerald} />
            <Text style={styles.timerQuickText}>1:00</Text>
          </Pressable>
        </View>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {loading ? (
              <GlassCard>
                <Text style={styles.loadingText}>
                  Carregando treino e últimas cargas...
                </Text>
              </GlassCard>
            ) : (
              blocks.map((block, exIdx) => (
                <GlassCard key={block.workoutExerciseId} style={styles.exCard}>
                  <View style={styles.exHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.exMuscle}>
                        {block.muscleGroup} · Descanso {block.restSeconds}s
                      </Text>
                      <Pressable
                        onPress={() => router.push(`/exercise/${block.exerciseId}`)}
                      >
                        <Text style={styles.exName}>{block.exerciseName}</Text>
                      </Pressable>
                    </View>
                    <Pressable
                      onPress={() => router.push(`/exercise/${block.exerciseId}`)}
                      style={styles.statsLinkBtn}
                    >
                      <Ionicons
                        name="stats-chart"
                        size={15}
                        color={COLORS.blue}
                      />
                    </Pressable>
                  </View>

                  <View style={styles.tableHeader}>
                    <Text style={[styles.colHeader, styles.colSet]}>Série</Text>
                    <Text style={[styles.colHeader, styles.colPrev]}>Anterior</Text>
                    <Text style={[styles.colHeader, styles.colInput]}>kg</Text>
                    <Text style={[styles.colHeader, styles.colInput]}>Reps</Text>
                    <Text style={[styles.colHeader, styles.colCheck]}>✓</Text>
                  </View>

                  {block.sets.map((s) => (
                    <View
                      key={s.id}
                      style={[
                        styles.setRow,
                        s.completed && styles.setRowCompleted,
                      ]}
                    >
                      <View style={styles.colSet}>
                        <View
                          style={[
                            styles.setBadge,
                            s.completed && styles.setBadgeDone,
                          ]}
                        >
                          <Text
                            style={[
                              styles.setBadgeText,
                              s.completed && styles.setBadgeTextDone,
                            ]}
                          >
                            {s.setNumber}
                          </Text>
                        </View>
                      </View>

                      <Text style={[styles.prevText, styles.colPrev]} numberOfLines={1}>
                        {s.previousLabel}
                      </Text>

                      <View style={styles.colInput}>
                        <TextInput
                          value={s.weightKg}
                          onChangeText={(v) =>
                            updateSetField(exIdx, s.id, 'weightKg', v)
                          }
                          placeholder="0"
                          placeholderTextColor={COLORS.textMuted}
                          keyboardType="decimal-pad"
                          style={styles.cellInput}
                        />
                      </View>

                      <View style={styles.colInput}>
                        <TextInput
                          value={s.reps}
                          onChangeText={(v) =>
                            updateSetField(exIdx, s.id, 'reps', v)
                          }
                          placeholder="0"
                          placeholderTextColor={COLORS.textMuted}
                          keyboardType="number-pad"
                          style={styles.cellInput}
                        />
                      </View>

                      <View style={styles.colCheck}>
                        <Pressable
                          onPress={() => toggleSetCompleted(exIdx, s.id)}
                          style={[
                            styles.checkBtn,
                            s.completed && styles.checkBtnDone,
                          ]}
                        >
                          <Ionicons
                            name="checkmark"
                            size={18}
                            color={s.completed ? '#041A11' : COLORS.textMuted}
                          />
                        </Pressable>
                      </View>
                    </View>
                  ))}

                  <View style={styles.setFooterActions}>
                    <Pressable
                      onPress={() => addSet(exIdx)}
                      style={styles.setActionPill}
                    >
                      <Ionicons name="add" size={15} color={COLORS.emerald} />
                      <Text style={styles.setActionText}>Adicionar série</Text>
                    </Pressable>
                    {block.sets.length > 1 ? (
                      <Pressable
                        onPress={() => removeLastSet(exIdx)}
                        style={styles.setActionPill}
                      >
                        <Ionicons
                          name="remove"
                          size={15}
                          color={COLORS.textSecondary}
                        />
                        <Text style={styles.setActionMuted}>Remover</Text>
                      </Pressable>
                    ) : null}
                  </View>
                </GlassCard>
              ))
            )}
          </ScrollView>

          <RestTimerBar />

          <View style={styles.bottomBar}>
            <GlassButton
              label={
                saving
                  ? 'Salvando...'
                  : `Finalizar Treino (${totalCompletedSets} séries)`
              }
              icon="checkmark-circle"
              disabled={saving}
              onPress={handleFinishWorkout}
            />
          </View>
        </KeyboardAvoidingView>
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
    paddingTop: 8,
    paddingBottom: 12,
    gap: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.glassFillStrong,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  titleBlock: {
    flex: 1,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.emerald,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  timerQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.emeraldSoft,
    borderWidth: 1,
    borderColor: 'rgba(0, 210, 133, 0.35)',
  },
  timerQuickText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.emerald,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 24,
  },
  loadingText: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingVertical: 14,
  },
  exCard: {
    marginBottom: 14,
  },
  exHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  exMuscle: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.blue,
    textTransform: 'uppercase',
  },
  exName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  statsLinkBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.blueSoft,
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 6,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.glassBorder,
  },
  colHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  colSet: {
    width: 38,
    alignItems: 'center',
  },
  colPrev: {
    flex: 1.2,
    textAlign: 'center',
  },
  colInput: {
    width: 68,
    paddingHorizontal: 4,
  },
  colCheck: {
    width: 44,
    alignItems: 'center',
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: 14,
    marginBottom: 6,
  },
  setRowCompleted: {
    backgroundColor: 'rgba(0, 210, 133, 0.12)',
  },
  setBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.glassFillStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setBadgeDone: {
    backgroundColor: COLORS.emerald,
  },
  setBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
  setBadgeTextDone: {
    color: '#041A11',
  },
  prevText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  cellInput: {
    backgroundColor: COLORS.glassInput,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 6,
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  checkBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: COLORS.glassFillStrong,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBtnDone: {
    backgroundColor: COLORS.emerald,
    borderColor: COLORS.emerald,
  },
  setFooterActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  setActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.glassFill,
  },
  setActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.emerald,
  },
  setActionMuted: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  bottomBar: {
    paddingHorizontal: SPACING.lg,
    paddingTop: 6,
    paddingBottom: 10,
  },
});
