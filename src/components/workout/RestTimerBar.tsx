import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from '../ui/GlassCard';
import { useRestTimer } from '../../hooks/useRestTimer';
import { COLORS, RADIUS } from '../../theme/tokens';
import { formatDuration } from '../../utils/stats';

const RING_SIZE = 54;
const STROKE_WIDTH = 5;
const RING_RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function RestTimerBar() {
  const {
    isActive,
    isPaused,
    isFinishedBanner,
    remainingSeconds,
    progress,
    exerciseName,
    pauseTimer,
    resumeTimer,
    adjustTimer,
    stopTimer,
  } = useRestTimer();

  if (!isActive && !isFinishedBanner) {
    return null;
  }

  if (isFinishedBanner && !isActive) {
    return (
      <View style={styles.container}>
        <GlassCard strong accentColor={COLORS.emerald} contentStyle={styles.finishedRow}>
          <View style={styles.finishedIcon}>
            <Ionicons name="notifications" size={20} color={COLORS.emerald} />
          </View>
          <View style={styles.infoBlock}>
            <Text style={styles.finishedTitle}>Descanso finalizado!</Text>
            <Text style={styles.subtitle} numberOfLines={1}>
              {exerciseName ? `Próxima série: ${exerciseName}` : 'Hora da próxima série'}
            </Text>
          </View>
          <Pressable onPress={stopTimer} style={styles.iconBtn}>
            <Ionicons name="close" size={18} color={COLORS.textPrimary} />
          </Pressable>
        </GlassCard>
      </View>
    );
  }

  const dashOffset = CIRCUMFERENCE * (1 - progress);

  return (
    <View style={styles.container}>
      <GlassCard strong accentColor={COLORS.blue} contentStyle={styles.cardContent}>
        <View style={styles.topRow}>
          <View style={styles.ringWrap}>
            <Svg width={RING_SIZE} height={RING_SIZE}>
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                stroke="rgba(255,255,255,0.14)"
                strokeWidth={STROKE_WIDTH}
                fill="none"
              />
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                stroke={isPaused ? COLORS.orange : COLORS.emerald}
                strokeWidth={STROKE_WIDTH}
                fill="none"
                strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                rotation="-90"
                origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}
              />
            </Svg>
            <Text style={styles.ringText}>{formatDuration(remainingSeconds)}</Text>
          </View>

          <View style={styles.infoBlock}>
            <Text style={styles.title}>
              {isPaused ? 'Descanso pausado' : 'Descansando...'}
            </Text>
            <Text style={styles.subtitle} numberOfLines={1}>
              {exerciseName ?? 'Notificação agendada ao zerar'}
            </Text>
          </View>

          <View style={styles.controls}>
            <Pressable
              onPress={() => adjustTimer(-15)}
              style={styles.pillBtn}
              hitSlop={6}
            >
              <Text style={styles.pillBtnText}>-15s</Text>
            </Pressable>
            <Pressable
              onPress={() => adjustTimer(15)}
              style={styles.pillBtn}
              hitSlop={6}
            >
              <Text style={styles.pillBtnText}>+15s</Text>
            </Pressable>
            <Pressable
              onPress={isPaused ? resumeTimer : pauseTimer}
              style={[styles.iconBtn, styles.pauseBtn]}
              hitSlop={6}
            >
              <Ionicons
                name={isPaused ? 'play' : 'pause'}
                size={16}
                color={COLORS.textPrimary}
              />
            </Pressable>
            <Pressable onPress={stopTimer} style={styles.iconBtn} hitSlop={6}>
              <Ionicons name="close" size={16} color={COLORS.textSecondary} />
            </Pressable>
          </View>
        </View>
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  cardContent: {
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ringWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringText: {
    position: 'absolute',
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  infoBlock: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  finishedTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.emerald,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pillBtn: {
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.glassFillStrong,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  pillBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.glassFillStrong,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  pauseBtn: {
    backgroundColor: COLORS.blueSoft,
    borderColor: 'rgba(62, 145, 255, 0.45)',
  },
  finishedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  finishedIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.emeraldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
