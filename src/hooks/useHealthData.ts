/**
 * useHealthData.ts
 *
 * Custom React hook that manages HealthKit authorization
 * and periodic data fetching for the dashboard.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import HealthKitService, {
  type DailySteps,
  type HeartRateSample,
  type HealthSnapshot,
} from '../services/HealthKitService';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export interface HealthData extends HealthSnapshot {
  weeklySteps: DailySteps[];
}

export interface UseHealthDataReturn {
  /** All fetched data – null until first successful load. */
  data: HealthData | null;
  /** True while a fetch is in progress. */
  loading: boolean;
  /** True once HK authorization has been granted. */
  authorized: boolean;
  /** Error message, if any. */
  error: string | null;
  /** Manually trigger a refresh. */
  refresh: () => Promise<void>;
}

// ──────────────────────────────────────────────
// Hook
// ──────────────────────────────────────────────

const REFRESH_INTERVAL_MS = 60_000; // 1 minute

export function useHealthData(): UseHealthDataReturn {
  const [data, setData] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Fetch all data ──────────────────────────
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [snapshot, weeklySteps] = await Promise.all([
        HealthKitService.getSnapshot(),
        HealthKitService.getWeeklySteps(),
      ]);

      setData({ ...snapshot, weeklySteps });
    } catch (err: any) {
      setError(err?.message ?? 'Failed to fetch health data');
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Auth + initial fetch ────────────────────
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const available = await HealthKitService.isAvailable();
        if (!available) {
          setError('HealthKit is not available on this device.');
          setLoading(false);
          return;
        }

        const granted = await HealthKitService.requestAuthorization();
        if (!cancelled) {
          setAuthorized(granted);
          if (granted) {
            await fetchData();
          } else {
            setError('HealthKit authorization was not granted.');
            setLoading(false);
          }
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err?.message ?? 'Authorization failed');
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [fetchData]);

  // ── Periodic refresh ────────────────────────
  useEffect(() => {
    if (!authorized) return;

    intervalRef.current = setInterval(fetchData, REFRESH_INTERVAL_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [authorized, fetchData]);

  return { data, loading, authorized, error, refresh: fetchData };
}

export default useHealthData;
