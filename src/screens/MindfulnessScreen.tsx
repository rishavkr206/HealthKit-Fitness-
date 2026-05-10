/**
 * MindfulnessScreen.tsx
 *
 * Displays today's mindful minutes and lets the user
 * start / stop a mindfulness timer that saves to HealthKit.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import HealthKitService from '../services/HealthKitService';

const MindfulnessScreen: React.FC = () => {
  const [mindfulMinutes, setMindfulMinutes] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0); // seconds
  const startTimeRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Fetch today's minutes on mount ──
  useEffect(() => {
    HealthKitService.getTodayMindfulMinutes()
      .then(setMindfulMinutes)
      .catch(() => {});
  }, []);

  // ── Timer tick ──
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  // ── Start / Stop ──
  const toggleTimer = useCallback(async () => {
    if (isRunning) {
      // Stop & save
      const endMs = Date.now();
      const startMs = startTimeRef.current ?? endMs;

      setIsRunning(false);
      setElapsed(0);
      startTimeRef.current = null;

      try {
        await HealthKitService.saveMindfulSession(startMs, endMs);
        const updated = await HealthKitService.getTodayMindfulMinutes();
        setMindfulMinutes(updated);
        Alert.alert('Session saved', 'Your mindful session has been recorded.');
      } catch (err: any) {
        Alert.alert('Error', err?.message ?? 'Failed to save session.');
      }
    } else {
      // Start
      startTimeRef.current = Date.now();
      setIsRunning(true);
    }
  }, [isRunning]);

  // ── Format mm:ss ──
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      {/* Today total */}
      <Text style={styles.todayLabel}>Today</Text>
      <Text style={styles.todayValue}>{Math.round(mindfulMinutes)}</Text>
      <Text style={styles.todayUnit}>mindful minutes</Text>

      {/* Timer ring */}
      <View style={styles.ring}>
        <Text style={styles.timerText}>{formatTime(elapsed)}</Text>
      </View>

      {/* Start / Stop button */}
      <TouchableOpacity
        style={[styles.button, isRunning && styles.buttonStop]}
        activeOpacity={0.8}
        onPress={toggleTimer}
      >
        <Text style={styles.buttonText}>{isRunning ? 'Stop & Save' : 'Start Session'}</Text>
      </TouchableOpacity>
    </View>
  );
};

export default MindfulnessScreen;

// ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E1A',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  todayLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  todayValue: {
    fontSize: 48,
    fontWeight: '800',
    color: '#51CF66',
  },
  todayUnit: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.35)',
    marginBottom: 40,
  },
  ring: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 4,
    borderColor: '#51CF66',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  timerText: {
    fontSize: 42,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  button: {
    backgroundColor: '#51CF66',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 30,
  },
  buttonStop: {
    backgroundColor: '#FF6B6B',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0A0E1A',
  },
});
