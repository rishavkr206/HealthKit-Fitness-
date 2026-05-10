/**
 * ChartView.tsx
 *
 * Wrapper around react-native-chart-kit's LineChart
 * with dark-themed defaults matching the dashboard aesthetic.
 */

import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';

interface ChartViewProps {
  /** Chart title displayed above the graph. */
  title: string;
  /** Ordered labels for the x-axis. */
  labels: string[];
  /** Data points – must match labels length. */
  dataPoints: number[];
  /** Line / dot color (default: #6C63FF). */
  color?: string;
  /** Y-axis suffix (e.g. " bpm", " steps"). */
  suffix?: string;
  /** Chart height in px (default: 220). */
  height?: number;
}

const screenWidth = Dimensions.get('window').width;

const ChartView: React.FC<ChartViewProps> = ({
  title,
  labels,
  dataPoints,
  color = '#6C63FF',
  suffix = '',
  height = 220,
}) => {
  if (dataPoints.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No data available</Text>
      </View>
    );
  }

  const chartConfig = {
    backgroundGradientFrom: '#0A0E1A',
    backgroundGradientTo: '#0A0E1A',
    decimalPlaces: 0,
    color: (_opacity = 1) => color,
    labelColor: () => 'rgba(255,255,255,0.5)',
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: color,
    },
    propsForBackgroundLines: {
      strokeDasharray: '',
      stroke: 'rgba(255,255,255,0.06)',
    },
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <LineChart
        data={{
          labels,
          datasets: [{ data: dataPoints }],
        }}
        width={screenWidth - 32}
        height={height}
        yAxisSuffix={suffix}
        chartConfig={chartConfig}
        bezier
        style={styles.chart}
      />
    </View>
  );
};

export default ChartView;

// ──────────────────────────────────────────────
// Styles
// ──────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  chart: {
    borderRadius: 16,
  },
  empty: {
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 14,
  },
});
