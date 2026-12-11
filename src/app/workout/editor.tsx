import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GlassBackground } from '@/components/ui/GlassBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { listExercises } from '@/db/repositories/exerciseRepo';
import {
  createWorkout,
  getWorkoutWithExercises,
  updateWorkout,
} from '@/db/repositories/workoutRepo';
import { COLORS, RADIUS, SPACING, WORKOUT_ACCENTS } from '@/theme/tokens';
import type { Exercise } from '@/types/models';

interface DraftWorkoutExercise {
  key: string;
  exerciseId: number;
  exerciseName: string;
  muscleGroup: string;
  targetSets: string;
  targetReps: string;
  restSeconds: string;
}

export default function WorkoutEditorScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editingId = id ? Number(id) : null;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [accentColor, setAccentColor] = useState<string>(WORKOUT_ACCENTS[0]);
  const [items, setItems] = useState<DraftWorkoutExercise[]>([]);

  const [pickerVisible, setPickerVisible] = useState(false);
  const [allExercises, setAllExercises] = useState<Exercise[]>([]);
  const [pickerSearch, setPickerSearch] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const library = await listExercises();
      setAllExercises(library);

      if (editingId && Number.isFinite(editingId)) {
        const existing = await getWorkoutWithExercises(editingId);
        if (existing) {
          setName(existing.name);
          setDescription(existing.description);
          setAccentColor(existing.accentColor || WORKOUT_ACCENTS[0]);
          setItems(
            existing.exercises.map((ex, idx) => ({
              key: `${ex.exerciseId}-${idx}`,
              exerciseId: ex.exerciseId,
              exerciseName: ex.exerciseName,
              muscleGroup: ex.muscleGroup,
              targetSets: String(ex.targetSets),
              targetReps: String(ex.targetReps),
              restSeconds: String(ex.restSeconds),
            }))
          );
        }
      }
    })();
  }, [editingId]);

  const addExerciseToWorkout = (ex: Exercise) => {
    setItems((prev) => {
      if (prev.some((item) => item.exerciseId === ex.id)) {
        return prev;
      }
      return [
        ...prev,
        {
          key: `${ex.id}-${Date.now()}-${Math.random()}`,
          exerciseId: ex.id,
          exerciseName: ex.name,
          muscleGroup: ex.muscleGroup,
          targetSets: '3',
          targetReps: '12',
          restSeconds: '60',
        },
      ];
    });
    setPickerVisible(false);
    setPickerSearch('');
  };

  const updateItemField = (
    key: string,
    field: 'targetSets' | 'targetReps' | 'restSeconds',
    value: string
  ) => {
    const digitsOnly = value.replace(/[^0-9]/g, '');
    setItems((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, [field]: digitsOnly } : item
      )
    );
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    const copy = [...items];
    const [removed] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, removed);
    setItems(copy);
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Nome obrigatório', 'Dê um nome ao seu treino.');
      return;
    }
    if (items.length === 0) {
      Alert.alert(
        'Adicione exercícios',
        'Inclua pelo menos um exercício neste treino.'
      );
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name,
        description,
        accentColor,
        exercises: items.map((item) => ({
          exerciseId: item.exerciseId,
          targetSets: Math.max(1, Number(item.targetSets) || 3),
          targetReps: Math.max(1, Number(item.targetReps) || 10),
          restSeconds: Math.max(10, Number(item.restSeconds) || 60),
        })),
      };

      if (editingId && Number.isFinite(editingId)) {
        await updateWorkout(editingId, payload);
      } else {
        await createWorkout(payload);
      }
      router.back();
    } finally {
      setSaving(false);
    }
  };

  const addedExerciseIds = new Set(items.map((item) => item.exerciseId));
  const filteredExercises = allExercises.filter((ex) => {
    if (addedExerciseIds.has(ex.id)) return false;
    const q = pickerSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      ex.name.toLowerCase().includes(q) ||
      ex.muscleGroup.toLowerCase().includes(q)
    );
  });

  return (
    <GlassBackground>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </Pressable>
          <Text style={styles.screenTitle}>
            {editingId ? 'Editar Treino' : 'Novo Treino'}
          </Text>
          <GlassButton
            label={saving ? 'Salvando...' : 'Salvar'}
            compact
            disabled={saving}
            onPress={handleSave}
          />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <GlassCard>
            <Text style={styles.label}>Nome do treino *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Ex.: Treino A — Peito e Tríceps"
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Descrição (opcional)</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Foco em hipertrofia, carga progressiva..."
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Cor de destaque</Text>
            <View style={styles.colorRow}>
              {WORKOUT_ACCENTS.map((color) => {
                const selected = accentColor === color;
                return (
                  <Pressable
                    key={color}
                    onPress={() => setAccentColor(color)}
                    style={[
                      styles.colorDot,
                      { backgroundColor: color },
                      selected && styles.colorDotSelected,
                    ]}
                  />
                );
              })}
            </View>
          </GlassCard>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Exercícios ({items.length})
            </Text>
            <GlassButton
              label="Adicionar"
              icon="add"
              variant="secondary"
              compact
              onPress={() => setPickerVisible(true)}
            />
          </View>

          {items.length === 0 ? (
            <GlassCard>
              <Text style={styles.emptyText}>
                Nenhum exercício adicionado ainda. Toque em "Adicionar" para
                escolher da sua biblioteca.
              </Text>
            </GlassCard>
          ) : (
            items.map((item, idx) => (
              <GlassCard key={item.key} style={styles.exerciseCard}>
                <View style={styles.exHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.exIndex}>#{idx + 1} · {item.muscleGroup}</Text>
                    <Text style={styles.exName}>{item.exerciseName}</Text>
                  </View>
                  <View style={styles.reorderRow}>
                    <Pressable
                      onPress={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      style={[styles.miniBtn, idx === 0 && { opacity: 0.35 }]}
                    >
                      <Ionicons
                        name="chevron-up"
                        size={16}
                        color={COLORS.textPrimary}
                      />
                    </Pressable>
                    <Pressable
                      onPress={() => moveItem(idx, 1)}
                      disabled={idx === items.length - 1}
                      style={[
                        styles.miniBtn,
                        idx === items.length - 1 && { opacity: 0.35 },
                      ]}
                    >
                      <Ionicons
                        name="chevron-down"
                        size={16}
                        color={COLORS.textPrimary}
                      />
                    </Pressable>
                    <Pressable
                      onPress={() => removeItem(item.key)}
                      style={styles.miniBtn}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={15}
                        color={COLORS.danger}
                      />
                    </Pressable>
                  </View>
                </View>

                <View style={styles.configRow}>
                  <View style={styles.configCol}>
                    <Text style={styles.configLabel}>Séries</Text>
                    <TextInput
                      value={item.targetSets}
                      onChangeText={(v) => updateItemField(item.key, 'targetSets', v)}
                      keyboardType="number-pad"
                      style={styles.configInput}
                    />
                  </View>
                  <View style={styles.configCol}>
                    <Text style={styles.configLabel}>Repetições</Text>
                    <TextInput
                      value={item.targetReps}
                      onChangeText={(v) => updateItemField(item.key, 'targetReps', v)}
                      keyboardType="number-pad"
                      style={styles.configInput}
                    />
                  </View>
                  <View style={styles.configCol}>
                    <Text style={styles.configLabel}>Descanso (s)</Text>
                    <TextInput
                      value={item.restSeconds}
                      onChangeText={(v) =>
                        updateItemField(item.key, 'restSeconds', v)
                      }
                      keyboardType="number-pad"
                      style={styles.configInput}
                    />
                  </View>
                </View>
              </GlassCard>
            ))
          )}
        </ScrollView>

        <Modal
          visible={pickerVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setPickerVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <GlassCard strong style={styles.pickerModal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Escolher Exercício</Text>
                <Pressable onPress={() => setPickerVisible(false)}>
                  <Ionicons name="close" size={22} color={COLORS.textSecondary} />
                </Pressable>
              </View>

              <TextInput
                value={pickerSearch}
                onChangeText={setPickerSearch}
                placeholder="Filtrar por nome ou grupo..."
                placeholderTextColor={COLORS.textMuted}
                style={[styles.input, { marginBottom: 12 }]}
              />

              <FlatList
                data={filteredExercises}
                keyExtractor={(item) => String(item.id)}
                ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>
                    {allExercises.length > 0 && addedExerciseIds.size >= allExercises.length
                      ? 'Todos os exercícios disponíveis já foram adicionados a este treino.'
                      : 'Nenhum exercício encontrado.'}
                  </Text>
                }
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => addExerciseToWorkout(item)}
                    style={styles.pickerItem}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.pickerName}>{item.name}</Text>
                      <Text style={styles.pickerMeta}>
                        {item.muscleGroup}
                        {item.equipment ? ` · ${item.equipment}` : ''}
                      </Text>
                    </View>
                    <Ionicons
                      name="add-circle"
                      size={24}
                      color={COLORS.emerald}
                    />
                  </Pressable>
                )}
              />
            </GlassCard>
          </View>
        </Modal>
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
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: 12,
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
  screenTitle: {
    flex: 1,
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  content: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 40,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: COLORS.glassInput,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderRadius: RADIUS.input,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: COLORS.textPrimary,
    fontSize: 15,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  colorDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorDotSelected: {
    borderColor: '#FFFFFF',
    transform: [{ scale: 1.12 }],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 22,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  exerciseCard: {
    marginBottom: 12,
  },
  exHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  exIndex: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.emerald,
    textTransform: 'uppercase',
  },
  exName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  reorderRow: {
    flexDirection: 'row',
    gap: 6,
  },
  miniBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.glassFillStrong,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  configRow: {
    flexDirection: 'row',
    gap: 10,
  },
  configCol: {
    flex: 1,
  },
  configLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  configInput: {
    backgroundColor: COLORS.glassInput,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 10,
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(3, 6, 12, 0.8)',
    justifyContent: 'flex-end',
    padding: 14,
  },
  pickerModal: {
    height: '78%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glassFill,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderRadius: RADIUS.cardSm,
    padding: 13,
  },
  pickerName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  pickerMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
