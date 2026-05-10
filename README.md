# HealthKit Dashboard

A React Native iOS app that surfaces Apple HealthKit data in a beautiful, dark-themed dashboard with real-time metrics, charts, and a mindfulness timer.

---

## Architecture

```
┌──────────────────────────────────────────────────────┐
│                    React Native                       │
│                                                       │
│  App.tsx                                              │
│    └─ AppNavigator (native-stack)                     │
│         ├─ DashboardScreen  ── StatCard × 4           │
│         │                   └─ ChartView (weekly)     │
│         ├─ StepsDetailScreen ─ ChartView + stats      │
│         ├─ HeartRateScreen   ─ ChartView + min/max    │
│         └─ MindfulnessScreen ─ Timer + save           │
│                                                       │
│  useHealthData (hook)                                 │
│    └─ HealthKitService (TS wrapper)                   │
│         └─ NativeModules.HealthKitBridge              │
└──────────────────────────┬───────────────────────────┘
                           │  React Native Bridge
┌──────────────────────────▼───────────────────────────┐
│                     iOS / Swift                       │
│                                                       │
│  HealthKitBridge.swift   (RCTBridgeModule)            │
│    └─ HealthKitManager.swift  (pure Swift API)        │
│         └─ HKHealthStore                              │
└──────────────────────────────────────────────────────┘
```

### Layer Responsibilities

| Layer | File(s) | Role |
|-------|---------|------|
| **Native** | `HealthKitManager.swift` | Pure Swift singleton wrapping `HKHealthStore` queries. Zero RN dependency → unit-testable in Xcode. |
| **Bridge** | `HealthKitBridge.swift` | `@objc` class exposed to JS via `NativeModules`. Converts Swift callbacks to RN Promises. |
| **Service** | `HealthKitService.ts` | Typed async wrapper. Screens never touch `NativeModules` directly. Provides `getSnapshot()` for parallel fetches. |
| **Hook** | `useHealthData.ts` | Manages authorization, initial load, 60 s auto-refresh, loading / error state. |
| **Screens** | `Dashboard`, `StepsDetail`, `HeartRate`, `Mindfulness` | UI layer. Consumes hook / service, renders cards + charts. |
| **Components** | `StatCard`, `ChartView` | Reusable, themed building blocks. |
| **Navigation** | `AppNavigator.tsx` | `@react-navigation/native-stack` with dark chrome. |

---

## Data Flow

1. **`useHealthData`** calls `HealthKitService.requestAuthorization()` on mount.
2. On success, it calls `getSnapshot()` + `getWeeklySteps()` in parallel.
3. Results flow into React state → screens re-render.
4. Every 60 s the hook re-fetches automatically.
5. Pull-to-refresh on the dashboard triggers an immediate `refresh()`.

---

## HealthKit Data Types

| Metric | HK Type | Read / Write |
|--------|---------|-------------|
| Steps | `HKQuantityType.stepCount` | Read |
| Heart Rate | `HKQuantityType.heartRate` | Read |
| Active Energy | `HKQuantityType.activeEnergyBurned` | Read |
| Distance | `HKQuantityType.distanceWalkingRunning` | Read |
| Mindfulness | `HKCategoryType.mindfulSession` | Read + Write |

---

## Getting Started

```bash
# 1. Install JS dependencies
npm install

# 2. Install CocoaPods
cd ios && pod install && cd ..

# 3. Run on iOS simulator / device
npx react-native run-ios
```

> **Note:** HealthKit is only available on physical iOS devices and the iOS Simulator (with limited data). It is **not** available on Android.

### Xcode Requirements

- Enable the **HealthKit** capability in the target's *Signing & Capabilities*.
- The bridging header must be set in *Build Settings → Swift Compiler → Objective-C Bridging Header* to:
  ```
  HealthKitDashboard/NativeModules/HealthKitDashboard-Bridging-Header.h
  ```

---

## Project Structure

```
HealthKitDashboard/
├── ios/
│   ├── Podfile
│   └── HealthKitDashboard/
│       ├── AppDelegate.swift
│       ├── Info.plist
│       └── NativeModules/
│           ├── HealthKitManager.swift
│           ├── HealthKitBridge.swift
│           └── HealthKitDashboard-Bridging-Header.h
├── src/
│   ├── services/
│   │   └── HealthKitService.ts
│   ├── hooks/
│   │   └── useHealthData.ts
│   ├── screens/
│   │   ├── DashboardScreen.tsx
│   │   ├── StepsDetailScreen.tsx
│   │   ├── HeartRateScreen.tsx
│   │   └── MindfulnessScreen.tsx
│   ├── components/
│   │   ├── StatCard.tsx
│   │   └── ChartView.tsx
│   └── navigation/
│       └── AppNavigator.tsx
├── App.tsx
├── package.json
└── README.md
```

---

## License

MIT
