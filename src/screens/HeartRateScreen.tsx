/**
 * HeartRateScreen.tsx
 *
 * Shows recent heart-rate samples as a line chart
 * plus current / min / max stats.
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
import HealthKitService, { type HeartRateSample } from '../services/HealthKitService';

const HeartRateScreen: React.FC = () => {
  const [samples, setSamples] = useState<HeartRateSample[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await HealthKitService.getHeartRateSamples(30);
        setSamples(data.reverse()); // chronological order
      } catch (e) {
        console.warn('HeartRateScreen fetch error:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FF6B6B" />
      </View>
    );
  }

  const bpmValues = samples.map((s) => s.bpm);
  const labels = samples.map((s) => {
    const d = new Date(s.timestamp);
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  });

  // Show at most 8 labels to avoid crowding
  const step = Math.max(1, Math.floor(labels.length / 8));
  const sparseLabels = labels.map((l, i) => (i % step === 0 ? l : ''));

  const latest = bpmValues.length > 0 ? bpmValues[bpmValues.length - 1] : 0;
  const minBpm = bpmValues.length > 0 ? Math.min(...bpmValues) : 0;
  const maxBpm = bpmValues.length > 0 ? Math.max(...bpmValues) : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Hero */}
      <Text style={styles.heroEmoji}>❤️</Text>
      <Text style={styles.heroValue}>{Math.round(latest)}</Text>
      <Text style={styles.heroUnit}>bpm</Text>

      {/* Chart */}
      <ChartView
        title="Recent Readings"
        labels={sparseLabels}
        dataPoints={bpmValues}
        color="#FF6B6B"
        suffix=" bpm"
      />

      {/* Min / Max */}
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: '#51CF66' }]}>{Math.round(minBpm)}</Text>
          <Text style={styles.statLabel}>Min</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: '#FF6B6B' }]}>{Math.round(maxBpm)}</Text>
          <Text style={styles.statLabel}>Max</Text>
        </View>
      </View>
    </ScrollView>
  );
};

export default HeartRateScreen;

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
  heroEmoji: { fontSize: 48, textAlign: 'center', marginTop: 24 },
  heroValue: {
    fontSize: 64,
    fontWeight: '800',
    color: '#FF6B6B',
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
    justifyContent: 'space-evenly',
    paddingHorizontal: 16,
    marginTop: 20,
  },
  stat: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  statValue: { fontSize: 26, fontWeight: '700' },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 4,
    textTransform: 'uppercase',
  },
});
