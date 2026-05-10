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

### Prerequisites

- macOS with **Xcode 15+** installed
- Node.js ≥ 18
- CocoaPods (`gem install cocoapods`)
- Physical iPhone (recommended — HealthKit has limited data in Simulator)

### Setup

```bash
# 1. Clone the repo
git clone https://github.com/rishavkr206/HealthKit-Fitness-.git
cd HealthKit-Fitness-

# 2. Install JS dependencies
npm install

# 3. Generate the Xcode workspace (if not present)
#    If you don't see a .xcodeproj, initialise one:
#    npx react-native init HealthKitDashboard --template react-native-template-typescript
#    Then copy the src/, ios/HealthKitDashboard/NativeModules/, and config files into it.

# 4. Install CocoaPods
cd ios && pod install && cd ..

# 5. Run on device / simulator
npx react-native run-ios
```

> **Note:** HealthKit is only available on iOS. It is **not** available on Android.

### Xcode Configuration

1. Open `ios/HealthKitDashboard.xcworkspace` in Xcode.
2. Enable the **HealthKit** capability in *Signing & Capabilities*.
3. Verify the bridging header is set in *Build Settings → Swift Compiler → Objective-C Bridging Header*:
   ```
   HealthKitDashboard/NativeModules/HealthKitDashboard-Bridging-Header.h
   ```
4. Ensure `HealthKitDashboard.entitlements` is referenced in *Build Settings → Code Signing Entitlements*.

---

## Project Structure

```
HealthKitDashboard/
├── index.js                          # RN entry point
├── App.tsx                           # Root component
├── package.json
├── tsconfig.json                     # TypeScript config
├── babel.config.js                   # Metro Babel preset + Reanimated
├── metro.config.js                   # Metro bundler config
├── .gitignore
├── ios/
│   ├── Podfile
│   └── HealthKitDashboard/
│       ├── AppDelegate.swift
│       ├── Info.plist
│       ├── HealthKitDashboard.entitlements
│       └── NativeModules/
│           ├── HealthKitManager.swift          # Pure Swift HealthKit API
│           ├── HealthKitBridge.swift            # RN bridge (Swift side)
│           ├── HealthKitBridge.m                # RN bridge (ObjC registration)
│           └── HealthKitDashboard-Bridging-Header.h
├── src/
│   ├── services/
│   │   └── HealthKitService.ts       # Typed JS wrapper over native bridge
│   ├── hooks/
│   │   └── useHealthData.ts          # Auth + fetch + auto-refresh hook
│   ├── screens/
│   │   ├── DashboardScreen.tsx       # Main grid of health metrics
│   │   ├── StepsDetailScreen.tsx     # Weekly step chart + stats
│   │   ├── HeartRateScreen.tsx       # HR chart + min/max
│   │   └── MindfulnessScreen.tsx     # Timer + save to HealthKit
│   ├── components/
│   │   ├── StatCard.tsx              # Glassmorphic metric card
│   │   └── ChartView.tsx             # Themed line chart wrapper
│   └── navigation/
│       └── AppNavigator.tsx          # Native stack navigator
└── README.md
```

---

## License

MIT
