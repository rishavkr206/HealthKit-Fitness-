/**
 * HealthKitService.ts
 *
 * TypeScript wrapper around the native HealthKitBridge module.
 * Provides typed async methods and graceful error handling so
 * screens / hooks never touch NativeModules directly.
 */

import { NativeModules, Platform } from 'react-native';

const { HealthKitBridge } = NativeModules;

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export interface HeartRateSample {
  bpm: number;
  timestamp: string; // ISO-8601
}

export interface DailySteps {
  date: string; // ISO-8601
  steps: number;
}

export interface HealthSnapshot {
  steps: number;
  heartRateSamples: HeartRateSample[];
  activeEnergy: number;  // kcal
  distance: number;      // km
  mindfulMinutes: number;
}

// ──────────────────────────────────────────────
// Service
// ──────────────────────────────────────────────

class HealthKitService {
  /**
   * Returns false on Android or if HealthKit is unavailable.
   */
  async isAvailable(): Promise<boolean> {
    if (Platform.OS !== 'ios') return false;
    try {
      return await HealthKitBridge.isAvailable();
    } catch {
      return false;
    }
  }

  /**
   * Request HealthKit read/write authorization.
   */
  async requestAuthorization(): Promise<boolean> {
    if (Platform.OS !== 'ios') return false;
    return HealthKitBridge.requestAuthorization();
  }

  /**
   * Fetch today's cumulative step count.
   */
  async getTodayStepCount(): Promise<number> {
    return HealthKitBridge.getTodayStepCount();
  }

  /**
   * Fetch the last 7 days of step data (one entry per day).
   */
  async getWeeklySteps(): Promise<DailySteps[]> {
    return HealthKitBridge.getWeeklySteps();
  }

  /**
   * Fetch recent heart-rate samples.
   * @param limit – max number of samples (default 20).
   */
  async getHeartRateSamples(limit = 20): Promise<HeartRateSample[]> {
    return HealthKitBridge.getHeartRateSamples(limit);
  }

  /**
   * Fetch today's active energy burned (kcal).
   */
  async getTodayActiveEnergy(): Promise<number> {
    return HealthKitBridge.getTodayActiveEnergy();
  }

  /**
   * Fetch today's walking + running distance (km).
   */
  async getTodayDistance(): Promise<number> {
    return HealthKitBridge.getTodayDistance();
  }

  /**
   * Fetch today's total mindful minutes.
   */
  async getTodayMindfulMinutes(): Promise<number> {
    return HealthKitBridge.getTodayMindfulMinutes();
  }

  /**
   * Save a mindfulness session.
   * @param startMs – start timestamp in milliseconds.
   * @param endMs   – end timestamp in milliseconds.
   */
  async saveMindfulSession(startMs: number, endMs: number): Promise<boolean> {
    return HealthKitBridge.saveMindfulSession(startMs, endMs);
  }

  /**
   * Convenience: fetch everything the dashboard needs in parallel.
   */
  async getSnapshot(): Promise<HealthSnapshot> {
    const [steps, heartRateSamples, activeEnergy, distance, mindfulMinutes] =
      await Promise.all([
        this.getTodayStepCount(),
        this.getHeartRateSamples(),
        this.getTodayActiveEnergy(),
        this.getTodayDistance(),
        this.getTodayMindfulMinutes(),
      ]);

    return { steps, heartRateSamples, activeEnergy, distance, mindfulMinutes };
  }
}

export default new HealthKitService();
