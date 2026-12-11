import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GlassBackground } from '@/components/ui/GlassBackground';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { OneUIHeader } from '@/components/ui/OneUIHeader';
import {
  createExercise,
  deleteExercise,
  getExerciseAverageWeightMap,
  listExercises,
  updateExercise,
} from '@/db/repositories/exerciseRepo';
import { COLORS, RADIUS, SPACING } from '@/theme/tokens';
import { MUSCLE_GROUPS, type Exercise } from '@/types/models';
import { formatKg } from '@/utils/stats';

export default function ExercisesScreen() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [avgMap, setAvgMap] = useState<
    Record<number, { avgWeightKg: number; maxWeightKg: number; totalSets: number }>
  >({});
  const [search, setSearch] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<string>('Todos');

  // Creator / Editor Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);
  const [name, setName] = useState('');
  const [muscleGroup, setMuscleGroup] = useState<string>(MUSCLE_GROUPS[0]);
  const [equipment, setEquipment] = useState('');
  const [notes, setNotes] = useState('');

  const loadData = useCallback(async () => {
    const [list, averages] = await Promise.all([
      listExercises(search, selectedMuscle),
      getExerciseAverageWeightMap(),
    ]);
    setExercises(list);
    setAvgMap(averages);
  }, [search, selectedMuscle]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const openCreateModal = () => {
    setEditingExercise(null);
    setName('');
    setMuscleGroup(selectedMuscle === 'Todos' ? MUSCLE_GROUPS[0] : selectedMuscle);
    setEquipment('');
    setNotes('');
    setModalVisible(true);
  };

  const openEditModal = (ex: Exercise) => {
    setEditingExercise(ex);
    setName(ex.name);
    setMuscleGroup(ex.muscleGroup);
    setEquipment(ex.equipment);
    setNotes(ex.notes);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Nome obrigatório', 'Informe o nome do exercício.');
      return;
    }

    if (editingExercise) {
      await updateExercise(editingExercise.id, {
        name,
        muscleGroup,
        equipment,
        notes,
      });
    } else {
      await createExercise({
        name,
        muscleGroup,
        equipment,
        notes,
      });
    }

    setModalVisible(false);
    await loadData();
  };

  const handleDelete = (ex: Exercise) => {
    Alert.alert(
      'Excluir exercício',
      `Deseja excluir "${ex.name}"? O histórico vinculado também será removido.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            await deleteExercise(ex.id);
            await loadData();
          },
        },
      ]
    );
  };

  const filters = ['Todos', ...MUSCLE_GROUPS];

  return (
    <GlassBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <OneUIHeader
          title="Exercícios"
          subtitle="Biblioteca & Médias"
          rightSlot={
            <GlassButton
              label="Novo"
              icon="add"
              compact
              onPress={openCreateModal}
            />
          }
        />

        <View style={styles.searchWrap}>
          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color={COLORS.textMuted} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Buscar exercício ou equipamento..."
              placeholderTextColor={COLORS.textMuted}
              style={styles.searchInput}
            />
            {search.length > 0 ? (
              <Pressable onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={styles.filterWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterContent}
          >
            {filters.map((group) => {
              const active = selectedMuscle === group;
              return (
                <Pressable
                  key={group}
                  onPress={() => setSelectedMuscle(group)}
                  style={[styles.filterPill, active && styles.filterPillActive]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      active && styles.filterTextActive,
                    ]}
                  >
                    {group}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <FlatList
          data={exercises}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListEmptyComponent={
            <GlassCard style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>Nenhum exercício encontrado</Text>
              <Text style={styles.emptyDesc}>
                Toque em "Novo" para cadastrar exercícios personalizados.
              </Text>
            </GlassCard>
          }
          renderItem={({ item }) => {
            const stat = avgMap[item.id];
            return (
              <Pressable
                onPress={() => router.push(`/exercise/${item.id}`)}
                onLongPress={() => openEditModal(item)}
              >
                <GlassCard contentStyle={styles.cardRow}>
                  <View style={styles.cardMain}>
                    <View style={styles.titleRow}>
                      <Text style={styles.exName} numberOfLines={1}>
                        {item.name}
                      </Text>
                    </View>
                    <View style={styles.metaRow}>
                      <View style={styles.muscleBadge}>
                        <Text style={styles.muscleBadgeText}>
                          {item.muscleGroup}
                        </Text>
                      </View>
                      {item.equipment ? (
                        <Text style={styles.equipmentText}>{item.equipment}</Text>
                      ) : null}
                    </View>
                    {stat ? (
                      <View style={styles.avgRow}>
                        <Ionicons
                          name="stats-chart"
                          size={13}
                          color={COLORS.emerald}
                        />
                        <Text style={styles.avgText}>
                          Média: {formatKg(stat.avgWeightKg)} · PR:{' '}
                          {formatKg(stat.maxWeightKg)} ({stat.totalSets} séries)
                        </Text>
                      </View>
                    ) : (
                      <Text style={styles.noHistoryText}>
                        Sem séries registradas ainda
                      </Text>
                    )}
                  </View>

                  <View style={styles.cardActions}>
                    <Pressable
                      onPress={() => openEditModal(item)}
                      style={styles.smallActionBtn}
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
                      style={styles.smallActionBtn}
                      hitSlop={6}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={16}
                        color={COLORS.danger}
                      />
                    </Pressable>
                  </View>
                </GlassCard>
              </Pressable>
            );
          }}
        />

        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setModalVisible(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.modalBackdrop}
          >
            <GlassCard strong style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingExercise ? 'Editar Exercício' : 'Novo Exercício'}
                </Text>
                <Pressable onPress={() => setModalVisible(false)}>
                  <Ionicons name="close" size={22} color={COLORS.textSecondary} />
                </Pressable>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.fieldLabel}>Nome do exercício *</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Ex.: Supino Reto"
                  placeholderTextColor={COLORS.textMuted}
                  style={styles.input}
                />

                <Text style={styles.fieldLabel}>Grupo muscular</Text>
                <View style={styles.muscleGrid}>
                  {MUSCLE_GROUPS.map((group) => {
                    const active = muscleGroup === group;
                    return (
                      <Pressable
                        key={group}
                        onPress={() => setMuscleGroup(group)}
                        style={[
                          styles.muscleChip,
                          active && styles.muscleChipActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.muscleChipText,
                            active && styles.muscleChipTextActive,
                          ]}
                        >
                          {group}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={styles.fieldLabel}>Equipamento (opcional)</Text>
                <TextInput
                  value={equipment}
                  onChangeText={setEquipment}
                  placeholder="Ex.: Barra, Halteres, Polia, Máquina"
                  placeholderTextColor={COLORS.textMuted}
                  style={styles.input}
                />

                <Text style={styles.fieldLabel}>Observações (opcional)</Text>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Dicas de execução ou ajuste de banco"
                  placeholderTextColor={COLORS.textMuted}
                  style={[styles.input, styles.textArea]}
                  multiline
                />

                <View style={styles.modalActions}>
                  <GlassButton
                    label="Cancelar"
                    variant="secondary"
                    onPress={() => setModalVisible(false)}
                    style={{ flex: 1 }}
                  />
                  <GlassButton
                    label="Salvar"
                    onPress={handleSave}
                    style={{ flex: 1 }}
                  />
                </View>
              </ScrollView>
            </GlassCard>
          </KeyboardAvoidingView>
        </Modal>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  searchWrap: {
    paddingHorizontal: SPACING.lg,
    marginBottom: 10,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glassInput,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 15,
  },
  filterWrap: {
    marginBottom: 12,
  },
  filterContent: {
    paddingHorizontal: SPACING.lg,
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.glassFill,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  filterPillActive: {
    backgroundColor: COLORS.emeraldSoft,
    borderColor: COLORS.emerald,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterTextActive: {
    color: COLORS.emerald,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 110,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },
  cardMain: {
    flex: 1,
    paddingRight: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exName: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  muscleBadge: {
    backgroundColor: COLORS.blueSoft,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  muscleBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.blue,
  },
  equipmentText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  avgRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
  },
  avgText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.emerald,
  },
  noHistoryText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 8,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 6,
  },
  smallActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.glassFill,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  emptyCard: {
    marginTop: 18,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(3, 6, 12, 0.78)',
    justifyContent: 'flex-end',
    padding: 14,
  },
  modalCard: {
    maxHeight: '86%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  fieldLabel: {
    fontSize: 13,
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
    paddingVertical: 12,
    color: COLORS.textPrimary,
    fontSize: 15,
  },
  textArea: {
    minHeight: 74,
    textAlignVertical: 'top',
  },
  muscleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  muscleChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.glassFill,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  muscleChipActive: {
    backgroundColor: COLORS.emeraldSoft,
    borderColor: COLORS.emerald,
  },
  muscleChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  muscleChipTextActive: {
    color: COLORS.emerald,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
    marginBottom: 6,
  },
});
