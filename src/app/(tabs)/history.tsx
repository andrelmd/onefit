import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GlassBackground } from '@/components/ui/GlassBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { OneUIHeader } from '@/components/ui/OneUIHeader';
import {
  deleteSession,
  getSessionDetail,
  listSessions,
} from '@/db/repositories/sessionRepo';
import { COLORS, RADIUS, SPACING } from '@/theme/tokens';
import type { SessionDetail, SetLog, WorkoutSession } from '@/types/models';
import { formatDateTime, formatKg } from '@/utils/stats';

export default function HistoryScreen() {
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [detailsMap, setDetailsMap] = useState<Record<number, SessionDetail>>({});

  const loadSessions = useCallback(async () => {
    const data = await listSessions(100);
    setSessions(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSessions();
    }, [loadSessions])
  );

  const toggleExpand = async (sessionId: number) => {
    if (expandedId === sessionId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(sessionId);
    if (!detailsMap[sessionId]) {
      const detail = await getSessionDetail(sessionId);
      if (detail) {
        setDetailsMap((prev) => ({ ...prev, [sessionId]: detail }));
      }
    }
  };

  const handleDelete = (session: WorkoutSession) => {
    Alert.alert(
      'Remover registro',
      `Deseja remover o treino "${session.workoutNameSnapshot}" do histórico?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            await deleteSession(session.id);
            if (expandedId === session.id) setExpandedId(null);
            await loadSessions();
          },
        },
      ]
    );
  };

  const groupSetsByExercise = (sets: SetLog[]) => {
    const map = new Map<
      number,
      { exerciseId: number; name: string; sets: SetLog[] }
    >();
    for (const s of sets) {
      let group = map.get(s.exerciseId);
      if (!group) {
        group = {
          exerciseId: s.exerciseId,
          name: s.exerciseName ?? `Exercício #${s.exerciseId}`,
          sets: [],
        };
        map.set(s.exerciseId, group);
      }
      group.sets.push(s);
    }
    return Array.from(map.values());
  };

  return (
    <GlassBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <OneUIHeader title="Histórico" subtitle="Evolução & Cargas" />

        <FlatList
          data={sessions}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListEmptyComponent={
            <GlassCard style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>Nenhum treino registrado</Text>
              <Text style={styles.emptyDesc}>
                Finalize um treino para acompanhar aqui todas as séries, kg e
                médias de progresso.
              </Text>
            </GlassCard>
          }
          renderItem={({ item }) => {
            const isExpanded = expandedId === item.id;
            const detail = detailsMap[item.id];
            const grouped = detail ? groupSetsByExercise(detail.sets) : [];

            return (
              <GlassCard>
                <Pressable
                  onPress={() => toggleExpand(item.id)}
                  style={styles.headerRow}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.workoutTitle}>
                      {item.workoutNameSnapshot}
                    </Text>
                    <Text style={styles.dateText}>
                      {formatDateTime(item.finishedAt)}
                    </Text>
                    <View style={styles.metaRow}>
                      <Text style={styles.metaPill}>
                        {item.exerciseCount ?? 0} exerc.
                      </Text>
                      <Text style={styles.metaPill}>
                        {item.totalSets ?? 0} séries
                      </Text>
                      <Text style={styles.metaPillEmerald}>
                        {formatKg(item.totalVolumeKg ?? 0)} vol.
                      </Text>
                    </View>
                  </View>

                  <View style={styles.rightActions}>
                    <Pressable
                      onPress={() => handleDelete(item)}
                      style={styles.iconBtn}
                      hitSlop={6}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={15}
                        color={COLORS.danger}
                      />
                    </Pressable>
                    <Ionicons
                      name={isExpanded ? 'chevron-up' : 'chevron-down'}
                      size={20}
                      color={COLORS.textSecondary}
                    />
                  </View>
                </Pressable>

                {isExpanded ? (
                  <View style={styles.expandedBody}>
                    {grouped.map((g) => {
                      const avgKg =
                        g.sets.reduce((acc, s) => acc + s.weightKg, 0) /
                        Math.max(1, g.sets.length);
                      return (
                        <View key={g.exerciseId} style={styles.exerciseBlock}>
                          <Pressable
                            onPress={() =>
                              router.push(`/exercise/${g.exerciseId}`)
                            }
                            style={styles.exerciseHeader}
                          >
                            <Text style={styles.exerciseName}>{g.name}</Text>
                            <Text style={styles.exerciseAvg}>
                              Média {formatKg(avgKg)} ›
                            </Text>
                          </Pressable>

                          <View style={styles.chipsWrap}>
                            {g.sets.map((s) => (
                              <View key={s.id} style={styles.setChip}>
                                <Text style={styles.setChipIdx}>
                                  S{s.setNumber}
                                </Text>
                                <Text style={styles.setChipVal}>
                                  {formatKg(s.weightKg)} × {s.reps}
                                </Text>
                              </View>
                            ))}
                          </View>
                        </View>
                      );
                    })}
                  </View>
                ) : null}
              </GlassCard>
            );
          }}
        />
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 110,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  workoutTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  dateText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 3,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  metaPill: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    backgroundColor: COLORS.glassFillStrong,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  metaPillEmerald: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.emerald,
    backgroundColor: COLORS.emeraldSoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.glassFill,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  expandedBody: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.glassBorder,
    gap: 12,
  },
  exerciseBlock: {
    gap: 8,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exerciseName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  exerciseAvg: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.blue,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  setChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.glassFillStrong,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  setChipIdx: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.emerald,
  },
  setChipVal: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  emptyCard: {
    marginTop: 24,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
});
