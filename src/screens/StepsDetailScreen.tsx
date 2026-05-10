/**
 * StepsDetailScreen.tsx
 *
 * Detailed view of step data with daily chart and stats breakdown.
 */

import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import ChartView from '../components/ChartView';
import HealthKitService, { type DailySteps } from '../services/HealthKitService';

const StepsDetailScreen: React.FC = () => {
  const [todaySteps, setTodaySteps] = useState(0);
  const [weeklySteps, setWeeklySteps] = useState<DailySteps[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [steps, weekly] = await Promise.all([
          HealthKitService.getTodayStepCount(),
          HealthKitService.getWeeklySteps(),
        ]);
        setTodaySteps(steps);
        setWeeklySteps(weekly);
      } catch (e) {
        console.warn('StepsDetailScreen fetch error:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  const labels = weeklySteps.map((d) => {
    const date = new Date(d.date);
    return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()];
  });
  const dataPoints = weeklySteps.map((d) => d.steps);
  const weekTotal = dataPoints.reduce((a, b) => a + b, 0);
  const avgDaily = weeklySteps.length > 0 ? Math.round(weekTotal / weeklySteps.length) : 0;
  const bestDay = Math.max(...dataPoints, 0);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Hero number */}
      <Text style={styles.heroLabel}>Today</Text>
      <Text style={styles.heroValue}>{todaySteps.toLocaleString()}</Text>
      <Text style={styles.heroUnit}>steps</Text>

      {/* Chart */}
      <ChartView
        title="This Week"
        labels={labels}
        dataPoints={dataPoints}
        color="#6C63FF"
      />

      {/* Stats row */}
      <View style={styles.statsRow}>
        <StatPill label="Week Total" value={weekTotal.toLocaleString()} />
        <StatPill label="Daily Avg" value={avgDaily.toLocaleString()} />
        <StatPill label="Best Day" value={bestDay.toLocaleString()} />
      </View>
    </ScrollView>
  );
};

// ── Small helper component ──
const StatPill: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.pill}>
    <Text style={styles.pillValue}>{value}</Text>
    <Text style={styles.pillLabel}>{label}</Text>
  </View>
);

export default StepsDetailScreen;

// ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  content: { paddingBottom: 40 },
  center: {
    flex: 1,
    backgroundColor: '#0A0E1A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    marginTop: 24,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroValue: {
    fontSize: 56,
    fontWeight: '800',
    color: '#6C63FF',
    textAlign: 'center',
  },
  heroUnit: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.35)',
    textAlign: 'center',
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    marginTop: 16,
  },
  pill: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
    minWidth: 100,
  },
  pillValue: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
  pillLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 4,
    textTransform: 'uppercase',
  },
});
