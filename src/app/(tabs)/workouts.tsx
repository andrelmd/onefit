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
import { GlassButton } from '@/components/ui/GlassButton';
import { OneUIHeader } from '@/components/ui/OneUIHeader';
import { deleteWorkout, listWorkouts } from '@/db/repositories/workoutRepo';
import { COLORS, RADIUS, SPACING } from '@/theme/tokens';
import type { Workout } from '@/types/models';

export default function WorkoutsScreen() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);

  const loadWorkouts = useCallback(async () => {
    const data = await listWorkouts();
    setWorkouts(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadWorkouts();
    }, [loadWorkouts])
  );

  const handleDelete = (workout: Workout) => {
    Alert.alert(
      'Excluir treino',
      `Deseja excluir "${workout.name}"? Seu histórico de sessões anteriores será mantido.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            await deleteWorkout(workout.id);
            await loadWorkouts();
          },
        },
      ]
    );
  };

  return (
    <GlassBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <OneUIHeader
          title="Treinos"
          subtitle="Suas Fichas"
          rightSlot={
            <GlassButton
              label="Novo"
              icon="add"
              compact
              onPress={() => router.push('/workout/editor')}
            />
          }
        />

        <FlatList
          data={workouts}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
          ListEmptyComponent={
            <GlassCard style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Ionicons name="barbell-outline" size={32} color={COLORS.emerald} />
              </View>
              <Text style={styles.emptyTitle}>Nenhum treino criado</Text>
              <Text style={styles.emptyDesc}>
                Monte sua ficha definindo exercícios, séries, repetições e tempo
                de descanso.
              </Text>
              <GlassButton
                label="Criar primeiro treino"
                icon="add-circle-outline"
                onPress={() => router.push('/workout/editor')}
                style={{ marginTop: 16 }}
              />
            </GlassCard>
          }
          renderItem={({ item }) => (
            <GlassCard accentColor={item.accentColor}>
              <View style={styles.cardTop}>
                <View
                  style={[
                    styles.accentBar,
                    { backgroundColor: item.accentColor || COLORS.emerald },
                  ]}
                />
                <View style={styles.cardInfo}>
                  <Text style={styles.workoutName}>{item.name}</Text>
                  {item.description ? (
                    <Text style={styles.workoutDesc} numberOfLines={2}>
                      {item.description}
                    </Text>
                  ) : null}
                  <View style={styles.badgesRow}>
                    <View style={styles.badge}>
                      <Ionicons
                        name="fitness-outline"
                        size={13}
                        color={COLORS.textSecondary}
                      />
                      <Text style={styles.badgeText}>
                        {item.exerciseCount ?? 0} exercícios
                      </Text>
                    </View>
                    <View style={styles.badge}>
                      <Ionicons
                        name="layers-outline"
                        size={13}
                        color={COLORS.textSecondary}
                      />
                      <Text style={styles.badgeText}>
                        {item.totalSets ?? 0} séries
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.topActions}>
                  <Pressable
                    onPress={() =>
                      router.push({
                        pathname: '/workout/editor',
                        params: { id: String(item.id) },
                      })
                    }
                    style={styles.iconBtn}
                    hitSlop={6}
                  >
                    <Ionicons
                      name="pencil"
                      size={16}
                      color={COLORS.textSecondary}
                    />
                  </Pressable>
                  <Pressable
                    onPress={() => handleDelete(item)}
                    style={styles.iconBtn}
                    hitSlop={6}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={16}
                      color={COLORS.danger}
                    />
                  </Pressable>
                </View>
              </View>

              <View style={styles.cardFooter}>
                <GlassButton
                  label="Iniciar Treino"
                  icon="play"
                  onPress={() => router.push(`/workout/${item.id}`)}
                  style={{ flex: 1 }}
                />
              </View>
            </GlassCard>
          )}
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
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  accentBar: {
    width: 5,
    height: 48,
    borderRadius: 4,
    marginRight: 12,
    marginTop: 2,
  },
  cardInfo: {
    flex: 1,
    paddingRight: 8,
  },
  workoutName: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  workoutDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.glassFillStrong,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  topActions: {
    flexDirection: 'row',
    gap: 6,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.glassFill,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  cardFooter: {
    marginTop: 16,
    flexDirection: 'row',
  },
  emptyCard: {
    marginTop: 24,
    alignItems: 'center',
  },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.emeraldSoft,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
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
