/**
 * DashboardScreen.tsx
 *
 * Main landing screen showing a grid of health metric cards.
 * Tapping a card navigates to the detail screen for that metric.
 */

import React from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import StatCard from '../components/StatCard';
import ChartView from '../components/ChartView';
import useHealthData from '../hooks/useHealthData';

type Props = NativeStackScreenProps<any, 'Dashboard'>;

const DashboardScreen: React.FC<Props> = ({ navigation }) => {
  const { data, loading, error, refresh } = useHealthData();

  // ── Loading state ───────────────────────────
  if (loading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6C63FF" />
        <Text style={styles.loadingText}>Loading health data…</Text>
      </View>
    );
  }

  // ── Error state ─────────────────────────────
  if (error && !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorEmoji}>⚠️</Text>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  // ── Format helpers ──────────────────────────
  const formatNumber = (n: number) =>
    n >= 1000 ? `${(n / 1000).toFixed(1)}k` : Math.round(n).toString();

  const weekLabels =
    data?.weeklySteps.map((d) => {
      const date = new Date(d.date);
      return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()];
    }) ?? [];

  const weekData = data?.weeklySteps.map((d) => d.steps) ?? [];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={refresh}
          tintColor="#6C63FF"
        />
      }
    >
      {/* Header */}
      <Text style={styles.greeting}>Your Health</Text>
      <Text style={styles.date}>
        {new Date().toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
        })}
      </Text>

      {/* Stat Cards – 2-column grid */}
      <View style={styles.grid}>
        <StatCard
          icon="🚶"
          title="Steps"
          value={formatNumber(data?.steps ?? 0)}
          subtitle="today"
          accentColor="#6C63FF"
          onPress={() => navigation.navigate('StepsDetail')}
        />
        <StatCard
          icon="❤️"
          title="Heart Rate"
          value={`${Math.round(data?.heartRateSamples[0]?.bpm ?? 0)}`}
          subtitle="bpm latest"
          accentColor="#FF6B6B"
          onPress={() => navigation.navigate('HeartRate')}
        />
        <StatCard
          icon="🔥"
          title="Calories"
          value={formatNumber(data?.activeEnergy ?? 0)}
          subtitle="kcal burned"
          accentColor="#FFA94D"
        />
        <StatCard
          icon="🧘"
          title="Mindful"
          value={`${Math.round(data?.mindfulMinutes ?? 0)}`}
          subtitle="minutes"
          accentColor="#51CF66"
          onPress={() => navigation.navigate('Mindfulness')}
        />
      </View>

      {/* Weekly Steps Chart */}
      <ChartView
        title="Steps This Week"
        labels={weekLabels}
        dataPoints={weekData}
        color="#6C63FF"
      />

      {/* Distance card (full-width) */}
      <View style={styles.distanceCard}>
        <Text style={styles.distanceIcon}>📍</Text>
        <View>
          <Text style={styles.distanceLabel}>Distance Today</Text>
          <Text style={styles.distanceValue}>
            {(data?.distance ?? 0).toFixed(2)} km
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

export default DashboardScreen;

// ──────────────────────────────────────────────
// Styles
// ──────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E1A',
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    backgroundColor: '#0A0E1A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
  },
  errorEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  greeting: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 16,
  },
  date: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.45)',
    marginBottom: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  distanceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    padding: 20,
    marginTop: 12,
  },
  distanceIcon: {
    fontSize: 36,
    marginRight: 16,
  },
  distanceLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.55)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  distanceValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#38D9A9',
    marginTop: 2,
  },
});
