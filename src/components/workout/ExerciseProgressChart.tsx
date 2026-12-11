import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import type { ExerciseSessionSummary } from '../../types/models';
import { COLORS } from '../../theme/tokens';
import { formatDateShort } from '../../utils/stats';

interface ExerciseProgressChartProps {
  sessions: ExerciseSessionSummary[];
}

export function ExerciseProgressChart({ sessions }: ExerciseProgressChartProps) {
  // Show chronological order (oldest -> newest), max last 10 sessions
  const points = [...sessions].slice(0, 10).reverse();

  if (points.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>
          Registre séries deste exercício para visualizar sua evolução de carga.
        </Text>
      </View>
    );
  }

  const width = 310;
  const height = 132;
  const padX = 18;
  const padY = 18;

  const weights = points.map((p) => p.avgWeightKg);
  const minW = Math.min(...weights);
  const maxW = Math.max(...weights);
  const range = Math.max(1, maxW - minW);

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (idx / (points.length - 1)) * (width - padX * 2);
    const normalized = (p.avgWeightKg - minW) / range;
    const y = height - padY - normalized * (height - padY * 2);
    return { x, y, value: p.avgWeightKg, date: p.date };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(height - padY).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`
      : '';

  return (
    <View style={styles.container}>
      <View style={styles.chartHeader}>
        <Text style={styles.chartTitle}>Evolução da média (kg)</Text>
        <Text style={styles.chartRange}>
          {minW.toFixed(1)} – {maxW.toFixed(1)} kg
        </Text>
      </View>

      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <LinearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={COLORS.emerald} stopOpacity="0.34" />
            <Stop offset="100%" stopColor={COLORS.emerald} stopOpacity="0.0" />
          </LinearGradient>
        </Defs>

        {areaPath ? <Path d={areaPath} fill="url(#areaGrad)" /> : null}
        {coords.length > 1 ? (
          <Path
            d={linePath}
            fill="none"
            stroke={COLORS.emerald}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}

        {coords.map((c, idx) => (
          <Circle
            key={`${c.date}-${idx}`}
            cx={c.x}
            cy={c.y}
            r={4.5}
            fill={COLORS.bgBase}
            stroke={COLORS.emerald}
            strokeWidth={2.5}
          />
        ))}
      </Svg>

      <View style={styles.xAxis}>
        <Text style={styles.axisLabel}>{formatDateShort(points[0].date)}</Text>
        {points.length > 1 ? (
          <Text style={styles.axisLabel}>
            {formatDateShort(points[points.length - 1].date)}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 4,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  chartRange: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.emerald,
  },
  xAxis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  axisLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  empty: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
});
